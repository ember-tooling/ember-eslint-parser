import { createRequire } from 'node:module';

/**
 * TypeScript 7.1: typescript-eslint's experimental TS 7.1 project service
 * (typescript-eslint/typescript-eslint#12803), opted into with
 * `projectService: { EXPERIMENTAL_backend: 'tsgo' }` or, from
 * typescript-eslint 8.76.0, `projectService: { EXPERIMENTAL_backend: { type: 'tsgo' } }`.
 *
 * TS 7.1 runs in its own process and reads .gts/.gjs through the tsconfig's
 * `contentMappers` (ember-content-mapper). None of the ts6 `ts.sys` shims reach
 * it, and it rejects `extraFileExtensions`.
 *
 * It runs the content mappers only with `runExternalCode: true`, which the object form has.
 * So the string form can lint .ts files, but not .gts/.gjs files: see `assertContentMappersRun`.
 */
export function wantsTs7(options) {
  const backend = options.projectService?.EXPERIMENTAL_backend;
  return (typeof backend === 'string' ? backend : backend?.type) === 'tsgo';
}

/**
 * Without its content mappers, TS 7.1 has no project for a .gts/.gjs file.
 * typescript-eslint then fails with "no project found for opened file", which does not name the cause.
 *
 * @param {object} options parser options for which `wantsTs7` is true, with `filePath` set
 */
export function assertContentMappersRun(options) {
  if (!isContentMapped(options.filePath)) return;
  if (options.projectService.EXPERIMENTAL_backend.runExternalCode === true) return;

  const error = new Error(
    `ember-eslint-parser: TS 7.1 reads ${options.filePath} through the tsconfig's contentMappers, ` +
      'and it runs them only with runExternalCode. ' +
      "Set parserOptions.projectService to { EXPERIMENTAL_backend: { type: 'tsgo', runExternalCode: true } }."
  );
  error.lineNumber = 1;
  error.column = 1;
  throw error;
}

const require = createRequire(import.meta.url);

let nativeAst;

/**
 * typescript-eslint does not re-export `@typescript/native/ast`,
 * and only typescript-estree is sure to resolve it, as its peer.
 */
function loadNativeAst() {
  if (!nativeAst) {
    const parserRequire = createRequire(require.resolve('@typescript-eslint/parser'));
    const estreeRequire = createRequire(
      parserRequire.resolve('@typescript-eslint/typescript-estree')
    );
    nativeAst = estreeRequire('@typescript/native/ast');
  }
  return nativeAst;
}

/**
 * TS 7.1 has no project for a .gts/.gjs file that no tsconfig includes,
 * or whose tsconfig does not list ember-content-mapper in `contentMappers`.
 * typescript-eslint reports both as "no project found for opened file".
 */
function explainNoProject(error, filePath) {
  if (!error.message?.includes('no project found for opened file')) return error;

  const explained = new Error(
    `ember-eslint-parser: TS 7.1 found no project for ${filePath}. ` +
      'Make sure that a tsconfig includes the file, ' +
      'and that the tsconfig lists ember-content-mapper in contentMappers.',
    { cause: error }
  );
  explained.lineNumber = 1;
  explained.column = 1;
  return explained;
}

function isContentMapped(filePath) {
  return filePath.endsWith('.gts') || filePath.endsWith('.gjs');
}

function walk(visitorKeys, node, visit) {
  visit(node);
  for (const key of visitorKeys[node.type] ?? []) {
    const child = node[key];
    if (Array.isArray(child)) {
      for (const item of child) if (item?.type) walk(visitorKeys, item, visit);
    } else if (child?.type) {
      walk(visitorKeys, child, visit);
    }
  }
}

/**
 * Gives the nodes of `ast` the TS nodes their code became in the mapper's output.
 *
 * `typed` is typescript-eslint's parse of the mapper's output, positioned in that output.
 * Each node of `ast` is positioned in the linted file.
 * So its range goes through the span map to the output,
 * and the `typed` node of the same type at that range lends its TS node.
 * Nodes the mapper did not carry over get no TS node, so they get no types.
 * Nodes typescript-estree gives no TS node, such as `TSTypeAnnotation`, get none here either.
 */
function linkTsNodes(ast, visitorKeys, typed, spanMap) {
  const { SpanMap, SpanMapFeature } = loadNativeAst();
  const { esTreeNodeToTSNodeMap, tsNodeToESTreeNodeMap } = typed.services;
  /**
   * Two nodes can have the same type and range, such as `local` and `exported` in `export { a }`.
   * Those are kept in walk order, and both walks have the same order,
   * so each node of `ast` takes the `typed` node at its own place.
   */
  const byTypeAndRange = new Map();
  walk(typed.visitorKeys, typed.ast, (node) => {
    const key = `${node.type}:${node.range[0]}:${node.range[1]}`;
    const first = byTypeAndRange.get(key);
    if (first === undefined) byTypeAndRange.set(key, node);
    else if (Array.isArray(first)) first.push(node);
    else byTypeAndRange.set(key, [first, node]);
  });
  const take = (key) => {
    const found = byTypeAndRange.get(key);
    return Array.isArray(found) ? found.shift() : found;
  };

  /**
   * Several nodes can share one TS node, such as a method and its function expression.
   * typescript-estree maps that TS node back to one of them, so only `match`'s twin takes its place.
   */
  const link = (node, tsNode, match) => {
    esTreeNodeToTSNodeMap.set(node, tsNode);
    if (tsNodeToESTreeNodeMap.get(tsNode) === match) tsNodeToESTreeNodeMap.set(tsNode, node);
  };
  link(ast, esTreeNodeToTSNodeMap.get(typed.ast), typed.ast);

  walk(visitorKeys, ast, (node) => {
    if (node === ast) return;
    /** The mapper lets TS answer type queries where a segment has the Hover feature. */
    for (const { range, fidelity } of spanMap.originalToVirtualSpans(
      { pos: node.range[0], end: node.range[1] },
      SpanMapFeature.Hover
    )) {
      if (SpanMap.isNone(fidelity)) continue;
      const match = take(`${node.type}:${range.pos}:${range.end}`);
      const tsNode = match && esTreeNodeToTSNodeMap.get(match);
      if (!tsNode) continue;
      link(node, tsNode, match);
      return;
    }
  });
}

/**
 * Used for every file when the TS 7.1 backend is on, .gts/.gjs included.
 *
 * For a .gts/.gjs file, TS 7.1's AST comes from ember-content-mapper's output,
 * which has code the file does not, and is positioned in that output.
 * So the syntax tree, tokens and comments ESLint sees come from parsing the placeholder JS here,
 * without type information.
 * TS 7.1 only answers type queries: see `linkTsNodes`.
 */
export const ts7Backend = {
  name: 'ts7',

  /**
   * @param {string} placeholderJS the file with each `<template>` replaced by a same-length placeholder
   * @param {object} options the parser options ESLint passed in, with `filePath` set
   * @param {object} parser `@typescript-eslint/parser`
   * @returns {object} the `parseForESLint` result for `placeholderJS`
   */
  parse(placeholderJS, options, parser) {
    if (!isContentMapped(options.filePath)) return parser.parseForESLint(placeholderJS, options);

    const syntaxOnly = parser.parseForESLint(placeholderJS, {
      ...options,
      project: undefined,
      projectService: undefined,
      programs: undefined,
    });
    let typed;
    try {
      typed = parser.parseForESLint(placeholderJS, options);
    } catch (error) {
      throw explainNoProject(error, options.filePath);
    }
    const { spanMap } = typed.services.esTreeNodeToTSNodeMap.get(typed.ast);
    if (!spanMap?.segments.length && syntaxOnly.ast.body.length > 0) {
      const error = new Error(
        `ember-eslint-parser: TS 7.1's content mapper turned ${options.filePath} into text ` +
          'with no mappings back to the file, so its nodes have no type information. ' +
          'ember-content-mapper does this when a .d.gts.ts or .gts.d.ts file sits next to the .gts file.'
      );
      /** The cause is the whole file, so ESLint reports it at the start. */
      error.lineNumber = 1;
      error.column = 1;
      throw error;
    }
    linkTsNodes(syntaxOnly.ast, syntaxOnly.visitorKeys, typed, spanMap);
    return { ...syntaxOnly, services: typed.services };
  },

  finish() {},
};
