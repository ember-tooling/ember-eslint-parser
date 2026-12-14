import { describe, expect, it } from 'vitest';
import { selectTs7Backend, ts7Backend, wantsTs7 } from '../../src/parser/ts7/index.js';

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

describe('selectTs7Backend', () => {
  it('keeps .gts and .gjs files on the ts6 fallback by default', () => {
    expect(selectTs7Backend({ filePath: '/p/a.gts' })).not.toBe(ts7Backend);
    expect(selectTs7Backend({ filePath: '/p/a.gjs' })).not.toBe(ts7Backend);
  });

  it('sends .gts and .gjs files to TS 7.1 with experimentalTs7TemplateTags', () => {
    const options = { experimentalTs7TemplateTags: true };
    expect(selectTs7Backend({ ...options, filePath: '/p/a.gts' })).toBe(ts7Backend);
    expect(selectTs7Backend({ ...options, filePath: '/p/a.gjs' })).toBe(ts7Backend);
  });

  it('sends .ts and .js files to TS 7.1', () => {
    expect(selectTs7Backend({ filePath: '/p/a.ts' })).toBe(ts7Backend);
    expect(selectTs7Backend({ filePath: '/p/a.js' })).toBe(ts7Backend);
  });
});
