import { describe, expect, it } from 'vitest';
import { ts6Backend } from '../../src/parser/ts6/index.js';
import { ts7Backend, wantsTs7 } from '../../src/parser/ts7/index.js';
import { selectTypescriptBackend } from '../../src/parser/typescript.js';

describe('wantsTs7', () => {
  it('accepts the string form of EXPERIMENTAL_backend', () => {
    expect(wantsTs7({ projectService: { EXPERIMENTAL_backend: 'tsgo' } })).toBe(true);
  });

  it('accepts the object form of EXPERIMENTAL_backend', () => {
    expect(
      wantsTs7({
        projectService: { EXPERIMENTAL_backend: { type: 'tsgo', runExternalCode: true } },
      })
    ).toBe(true);
  });

  it('ignores other backends and a missing project service', () => {
    expect(wantsTs7({ projectService: { EXPERIMENTAL_backend: 'classic' } })).toBe(false);
    expect(wantsTs7({ projectService: { EXPERIMENTAL_backend: { type: 'classic' } } })).toBe(false);
    expect(wantsTs7({ projectService: true })).toBe(false);
    expect(wantsTs7({})).toBe(false);
  });
});

describe('selectTypescriptBackend', () => {
  const ts7 = { projectService: { EXPERIMENTAL_backend: { type: 'tsgo', runExternalCode: true } } };

  it('uses TS 7.1 for every file when the TS 7.1 backend is on', () => {
    for (const filePath of ['/p/a.gts', '/p/a.gjs', '/p/a.ts', '/p/a.js']) {
      expect(selectTypescriptBackend({ ...ts7, filePath })).toBe(ts7Backend);
    }
  });

  it('uses TS 6 otherwise', () => {
    for (const filePath of ['/p/a.gts', '/p/a.ts']) {
      expect(selectTypescriptBackend({ projectService: true, filePath })).toBe(ts6Backend);
    }
  });
});
