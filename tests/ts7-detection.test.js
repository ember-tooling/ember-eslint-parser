import { describe, expect, it } from 'vitest';
import { wantsTs7 } from '../src/parser/ts7/index.js';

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
