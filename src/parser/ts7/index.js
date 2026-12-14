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
 * Used for every file when the TS 7.1 backend is on, .gts/.gjs included.
 *
 * TS 7.1's AST for a content-mapped file is positioned in the transformed text,
 * and typescript-eslint does not map it back through the file's `spanMap` yet.
 * Until it does, positions and autofixes in .gts/.gjs files are wrong;
 * test-projects/gts-ts7-1-content-mapper shows the difference from TS 6.
 */
export const ts7Backend = {
  name: 'ts7',

  /**
   * @param {string} placeholderJS the file with each `<template>` replaced by a same-length placeholder
   * @param {object} options the parser options ESLint passed in
   * @returns {{ code: string, options: object }} what to hand to `@typescript-eslint/parser`
   */
  prepare(placeholderJS, options) {
    return { code: placeholderJS, options };
  },

  finish() {},
};
