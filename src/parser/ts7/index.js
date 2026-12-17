/**
 * TypeScript 7.1: typescript-eslint's experimental TS 7.1 project service
 * (typescript-eslint/typescript-eslint#12803), opted into with
 * `projectService: { EXPERIMENTAL_backend: 'tsgo' }` or, from
 * typescript-eslint 8.76.0, `projectService: { EXPERIMENTAL_backend: { type: 'tsgo' } }`.
 *
 * TS 7.1 runs in its own process and reads .gts/.gjs through the tsconfig's
 * `contentMappers` (ember-content-mapper). None of the ts6 `ts.sys` shims reach
 * it, and it rejects `extraFileExtensions`.
 */
export function wantsTs7(options) {
  const backend = options.projectService?.EXPERIMENTAL_backend;
  return (typeof backend === 'string' ? backend : backend?.type) === 'tsgo';
}

/**
 * `SpanMapFeature.Hover` in `@typescript/native/ast`, which typescript-eslint does not re-export.
 * The mapper lets TS answer type queries where a segment has it.
 */
const HOVER = 1;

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
 */
function linkTsNodes(ast, visitorKeys, typed, spanMap) {
  const { esTreeNodeToTSNodeMap, tsNodeToESTreeNodeMap } = typed.services;
  const byTypeAndRange = new Map();
  walk(typed.visitorKeys, typed.ast, (node) => {
    const key = `${node.type}:${node.range[0]}:${node.range[1]}`;
    if (!byTypeAndRange.has(key)) byTypeAndRange.set(key, node);
  });

  const link = (node, tsNode) => {
    esTreeNodeToTSNodeMap.set(node, tsNode);
    tsNodeToESTreeNodeMap.set(tsNode, node);
  };
  link(ast, esTreeNodeToTSNodeMap.get(typed.ast));

  walk(visitorKeys, ast, (node) => {
    if (node === ast) return;
    for (const { range, fidelity } of spanMap.originalToVirtualSpans(
      { pos: node.range[0], end: node.range[1] },
      HOVER
    )) {
      if (spanMap.constructor.isNone(fidelity)) continue;
      const match = byTypeAndRange.get(`${node.type}:${range.pos}:${range.end}`);
      const tsNode = match && esTreeNodeToTSNodeMap.get(match);
      if (!tsNode) continue;
      link(node, tsNode);
      return;
    }
  });

  // A type annotation's range starts at its `:`, which TS keeps out of the type node.
  // typescript-estree maps it to the type node, so do the same.
  walk(visitorKeys, ast, (node) => {
    if (node.type !== 'TSTypeAnnotation' || esTreeNodeToTSNodeMap.has(node)) return;
    const tsNode = esTreeNodeToTSNodeMap.get(node.typeAnnotation);
    if (tsNode) esTreeNodeToTSNodeMap.set(node, tsNode);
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
    const typed = parser.parseForESLint(placeholderJS, options);
    if (!isContentMapped(options.filePath)) return typed;

    const syntaxOnly = parser.parseForESLint(placeholderJS, {
      ...options,
      project: undefined,
      projectService: undefined,
      programs: undefined,
    });
    const { spanMap } = typed.services.esTreeNodeToTSNodeMap.get(typed.ast);
    if (!spanMap?.segments.length) {
      throw new Error(
        `ember-eslint-parser: TS 7.1's content mapper turned ${options.filePath} into text ` +
          'with no mappings back to the file, so its nodes have no type information. ' +
          'ember-content-mapper does this when a .d.gts.ts or .gts.d.ts file sits next to the .gts file.'
      );
    }
    linkTsNodes(syntaxOnly.ast, syntaxOnly.visitorKeys, typed, spanMap);
    return { ...syntaxOnly, services: typed.services };
  },

  finish() {},
};
