import { ts6Backend } from './ts6/index.js';
import { assertContentMappersRun, ts7Backend, wantsTs7 } from './ts7/index.js';

export { typescriptParser } from './typescript-parser.js';

/**
 * Picks how type information is produced for one file.
 *
 * @param {object} options the parser options ESLint passed in
 * @returns {{ name: string, parse: Function, finish: Function }}
 * @throws if the TS 7.1 backend is on, but its config cannot read the file
 */
export function selectTypescriptBackend(options) {
  if (!wantsTs7(options)) return ts6Backend;

  assertContentMappersRun(options);
  return ts7Backend;
}
