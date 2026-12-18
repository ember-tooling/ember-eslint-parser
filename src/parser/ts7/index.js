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

/**
 * Gives the nodes of `ast` the TS nodes their code became in the mapper's output.
 *
 * `ast` is the parse of the placeholder JS, and `typed.ast` is typescript-eslint's parse of the mapper's output.
 * The mapper copies the code outside each `<template>` as it is, so both trees have the same shape there.
 * The trees are walked together, and each node of `ast` takes the TS node of the node at its place.
 *
 * At a `<template>`, the trees differ: `ast` has the placeholder, and `typed.ast` has the code the mapper made.
 * The top node of the placeholder takes the TS node of that code, so the template has the type TS gave it.
 * The nodes below it get no TS node.
 * Nodes typescript-estree gives no TS node, such as `TSTypeAnnotation`, get none here either.
 */
function linkTsNodes(ast, visitorKeys, typed) {
  const { esTreeNodeToTSNodeMap, tsNodeToESTreeNodeMap } = typed.services;

  const pair = (node, match) => {
    const tsNode = esTreeNodeToTSNodeMap.get(match);
    if (tsNode) {
      esTreeNodeToTSNodeMap.set(node, tsNode);
      /**
       * Several nodes can share one TS node, such as a method and its function expression.
       * typescript-estree maps that TS node back to one of them, so only `match`'s twin takes its place.
       */
      if (tsNodeToESTreeNodeMap.get(tsNode) === match) tsNodeToESTreeNodeMap.set(tsNode, node);
    }
    /** A top-level `<template>` is an expression in the placeholder JS, and a default export in the mapper's output. */
    if (node.type === 'ExpressionStatement' && match.type === 'ExportDefaultDeclaration') {
      pair(node.expression, match.declaration);
      return;
    }
    if (node.type !== match.type) return;

    for (const key of visitorKeys[node.type] ?? []) {
      const child = node[key];
      const matchChild = match[key];
      if (Array.isArray(child)) {
        if (!Array.isArray(matchChild) || child.length !== matchChild.length) continue;
        for (let i = 0; i < child.length; i++) {
          if (child[i]?.type && matchChild[i]?.type) pair(child[i], matchChild[i]);
        }
      } else if (child?.type && matchChild?.type) {
        pair(child, matchChild);
      }
    }
  };

  pair(ast, typed.ast);
}

/**
 * Used for every file when the TS 7.1 backend is on, .gts/.gjs included.
 *
 * For a .gts/.gjs file, TS 7.1's AST comes from ember-content-mapper's output,
 * which has code the file does not, and is positioned in that output.
 * So the syntax tree, tokens and comments ESLint sees come from parsing the placeholder JS here,
 * without type information.
 * TS 7.1 only answers type queries: see `linkTsNodes`.
 *
 * TS 7.1 gets the text of the file, not the placeholder JS.
 * typescript-eslint makes TS 7.1 build its program again for each text that differs from the file on disk.
 */
export const ts7Backend = {
  name: 'ts7',

  /**
   * @param {string} placeholderJS the file with each `<template>` replaced by a same-length placeholder
   * @param {object} parserOptions the parser options ESLint passed in, with `filePath` set
   * @param {object} parser `@typescript-eslint/parser`
   * @param {string} source the text of the file
   * @returns {object} the `parseForESLint` result for `placeholderJS`
   */
  parse(placeholderJS, parserOptions, parser, source) {
    /** typescript-eslint rejects this option on TS 7.1, and eslint-plugin-ember's gts config sets it. */
    const options = { ...parserOptions, extraFileExtensions: undefined };
    if (!isContentMapped(options.filePath)) return parser.parseForESLint(placeholderJS, options);

    const syntaxOnly = parser.parseForESLint(placeholderJS, {
      ...options,
      project: undefined,
      projectService: undefined,
      programs: undefined,
    });
    let typed;
    try {
      typed = parser.parseForESLint(source, options);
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
    linkTsNodes(syntaxOnly.ast, syntaxOnly.visitorKeys, typed);
    return { ...syntaxOnly, services: typed.services };
  },

  finish() {},
};
