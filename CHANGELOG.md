# Changelog

## Release (2026-12-17)

* ember-eslint-parser 0.16.2 (patch)

#### :house: Internal
* `ember-eslint-parser`
  * [#283](https://github.com/ember-tooling/ember-eslint-parser/pull/283) Keep the lint result of each test project file as a snapshot ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
  * [#274](https://github.com/ember-tooling/ember-eslint-parser/pull/274) Lint valid code through Babel 8 in the gjs-babel-v8 test project ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-10-23)

* ember-eslint-parser 0.16.1 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#269](https://github.com/ember-tooling/ember-eslint-parser/pull/269) Resolve ember-source from the linted file ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-10-22)

* ember-eslint-parser 0.16.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#267](https://github.com/ember-tooling/ember-eslint-parser/pull/267) Add an `emberSourceVersion` parser option ([@davidtaylorhq](https://github.com/davidtaylorhq))

#### Committers: 1
- David Taylor ([@davidtaylorhq](https://github.com/davidtaylorhq))

## Release (2026-10-21)

* ember-eslint-parser 0.15.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#266](https://github.com/ember-tooling/ember-eslint-parser/pull/266) Update ember-estree to 0.9 ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
  * [#262](https://github.com/ember-tooling/ember-eslint-parser/pull/262) Widen @glimmer/syntax range to >= 0.95.0 ([@johanrd](https://github.com/johanrd))

#### :house: Internal
* `ember-eslint-parser`
  * [#264](https://github.com/ember-tooling/ember-eslint-parser/pull/264) Make the node-range snapshot independent of the Program start ([@johanrd](https://github.com/johanrd))

#### Committers: 2
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
- Johan Røed ([@johanrd](https://github.com/johanrd))

## Release (2026-10-09)

* ember-eslint-parser 0.14.9 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#261](https://github.com/ember-tooling/ember-eslint-parser/pull/261) Give each template a function scope ([@aklkv](https://github.com/aklkv))
  * [#258](https://github.com/ember-tooling/ember-eslint-parser/pull/258) Point a write of a template at the template, not its placeholder ([@aklkv](https://github.com/aklkv))

#### Committers: 1
- Alexey Kulakov ([@aklkv](https://github.com/aklkv))

## Release (2026-10-09)

* ember-eslint-parser 0.14.8 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#256](https://github.com/ember-tooling/ember-eslint-parser/pull/256) Stop typescript-eslint's no-use-before-define reporting references in a template assigned to a const ([@aklkv](https://github.com/aklkv))

#### Committers: 1
- Alexey Kulakov ([@aklkv](https://github.com/aklkv))

## Release (2026-10-07)

* ember-eslint-parser 0.14.7 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#253](https://github.com/ember-tooling/ember-eslint-parser/pull/253) Mark template references as value references ([@aklkv](https://github.com/aklkv))

#### Committers: 1
- Alexey Kulakov ([@aklkv](https://github.com/aklkv))

## Release (2026-08-19)

* ember-eslint-parser 0.14.6 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#250](https://github.com/ember-tooling/ember-eslint-parser/pull/250) Patch ts.sys when the parser module loads ([@wagenet](https://github.com/wagenet))

#### Committers: 1
- Peter Wagenet ([@wagenet](https://github.com/wagenet))

## Release (2026-08-17)

* ember-eslint-parser 0.14.5 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#248](https://github.com/ember-tooling/ember-eslint-parser/pull/248) Keep the virtual twin's script kind when mirroring a .gts/.gjs ([@wagenet](https://github.com/wagenet))

#### Committers: 1
- Peter Wagenet ([@wagenet](https://github.com/wagenet))

## Release (2026-07-08)

* ember-eslint-parser 0.14.4 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#241](https://github.com/ember-tooling/ember-eslint-parser/pull/241) Don't crash type-aware linting when the project's tsbuildinfo doesn't exist yet ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :house: Internal
* `ember-eslint-parser`
  * [#239](https://github.com/ember-tooling/ember-eslint-parser/pull/239) Post the benchmark PR comment (both benchmarks) for fork PRs too ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
  * [#238](https://github.com/ember-tooling/ember-eslint-parser/pull/238) Upgrade default @typescript-eslint deps to v8 so CI benches projectService ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
  * [#236](https://github.com/ember-tooling/ember-eslint-parser/pull/236) Add project-mode benchmark and run it in the benchmark comparison workflow ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 2
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-07-03)

* ember-eslint-parser 0.14.3 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#233](https://github.com/ember-tooling/ember-eslint-parser/pull/233) Match transformForLint masking to ember-estree's toPlaceholderJS (fixes per-file program rebuilds) ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-07-03)

* ember-eslint-parser 0.14.2 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#231](https://github.com/ember-tooling/ember-eslint-parser/pull/231) Upgrade ember-estree to ^0.6.10 ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-07-02)

* ember-eslint-parser 0.14.1 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#227](https://github.com/ember-tooling/ember-eslint-parser/pull/227) Fix issue with GTS transform with backtick comments ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### :house: Internal
* `ember-eslint-parser`
  * [#228](https://github.com/ember-tooling/ember-eslint-parser/pull/228) Drop testing for TypeScript RC (7, ts-go) and expand TS matrix to 5.8 / 5.9 / 6 ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### Committers: 1
- Copilot [Bot] ([@copilot-swe-agent](https://github.com/apps/copilot-swe-agent))

## Release (2026-06-23)

* ember-eslint-parser 0.14.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#215](https://github.com/ember-tooling/ember-eslint-parser/pull/215) feat: support `@babel/eslint-parser` v8 ([@davidtaylorhq](https://github.com/davidtaylorhq))

#### :house: Internal
* `ember-eslint-parser`
  * [#222](https://github.com/ember-tooling/ember-eslint-parser/pull/222) fix package lint ([@aklkv](https://github.com/aklkv))

#### Committers: 2
- Alexey Kulakov ([@aklkv](https://github.com/aklkv))
- David Taylor ([@davidtaylorhq](https://github.com/davidtaylorhq))

## Release (2026-05-29)

* ember-eslint-parser 0.13.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#216](https://github.com/ember-tooling/ember-eslint-parser/pull/216) Fixed performance issue ([@ijlee2](https://github.com/ijlee2))

#### Committers: 1
- Isaac Lee ([@ijlee2](https://github.com/ijlee2))

## Release (2026-05-28)

* ember-eslint-parser 0.12.1 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#218](https://github.com/ember-tooling/ember-eslint-parser/pull/218) Fix .gts extension rewrite in re-exports (export ... from './foo.gts') ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-05-15)

* ember-eslint-parser 0.12.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#211](https://github.com/ember-tooling/ember-eslint-parser/pull/211) feat: skip Ember 7.1 built-in template keywords in scope registration ([@aklkv](https://github.com/aklkv))

#### Committers: 1
- Alexey Kulakov ([@aklkv](https://github.com/aklkv))

## Release (2026-04-28)

* ember-eslint-parser 0.11.3 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#206](https://github.com/ember-tooling/ember-eslint-parser/pull/206) Update ember-estree ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-04-27)

* ember-eslint-parser 0.11.2 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#205](https://github.com/ember-tooling/ember-eslint-parser/pull/205) fix: route JS path through @babel/eslint-parser so decorators parse ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-04-25)

* ember-eslint-parser 0.11.1 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#199](https://github.com/ember-tooling/ember-eslint-parser/pull/199) fix: JS path uses espree so ESLint sees loc, range, tokens ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-04-24)

* ember-eslint-parser 0.11.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#196](https://github.com/ember-tooling/ember-eslint-parser/pull/196) Upgrade ember-estree to 0.6.0 ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### :house: Internal
* `ember-eslint-parser`
  * [#198](https://github.com/ember-tooling/ember-eslint-parser/pull/198) fix: add test for failing regression and fix program.comments not sorted by range ([@johanrd](https://github.com/johanrd))
  * [#194](https://github.com/ember-tooling/ember-eslint-parser/pull/194) test: regression coverage for {{! eslint-disable-* }} directives in templates ([@johanrd](https://github.com/johanrd))

#### Committers: 2
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
- [@johanrd](https://github.com/johanrd)

## Release (2026-04-19)

* ember-eslint-parser 0.10.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#189](https://github.com/ember-tooling/ember-eslint-parser/pull/189) hbs-parser: register block-param scope for `as |x|` ([@johanrd](https://github.com/johanrd))

#### :house: Internal
* `ember-eslint-parser`
  * [#191](https://github.com/ember-tooling/ember-eslint-parser/pull/191) pnpm dlx create-release-plan-setup@latest --update ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#190](https://github.com/ember-tooling/ember-eslint-parser/pull/190) Revert "Prepare Release v0.10.0" ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#188](https://github.com/ember-tooling/ember-eslint-parser/pull/188) Prepare Release v0.10.0 ([@github-actions[bot]](https://github.com/apps/github-actions))
  * [#187](https://github.com/ember-tooling/ember-eslint-parser/pull/187) Increase benchmark sampling 5x for CI stability ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 4
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
- GitHub Actions [Bot] ([@github-actions](https://github.com/apps/github-actions))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
- [@johanrd](https://github.com/johanrd)

## Release (2026-03-20)

* ember-eslint-parser 0.9.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#185](https://github.com/ember-tooling/ember-eslint-parser/pull/185) Update dependencies ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#181](https://github.com/ember-tooling/ember-eslint-parser/pull/181) Extract to ember-estree ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
  * [#176](https://github.com/ember-tooling/ember-eslint-parser/pull/176) Convert library to ESM ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### :house: Internal
* `ember-eslint-parser`
  * [#186](https://github.com/ember-tooling/ember-eslint-parser/pull/186) Improve benchmark output indicators ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#183](https://github.com/ember-tooling/ember-eslint-parser/pull/183) Print benchmark comment body to stdout on fork PRs ([@Copilot](https://github.com/apps/copilot-swe-agent))
  * [#182](https://github.com/ember-tooling/ember-eslint-parser/pull/182) Fix bench-compare workflow for fork PRs ([@Copilot](https://github.com/apps/copilot-swe-agent))
  * [#177](https://github.com/ember-tooling/ember-eslint-parser/pull/177) Make it easier to get a summary of the bench results locally ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#179](https://github.com/ember-tooling/ember-eslint-parser/pull/179) Fix trailing whitespace lint error in parser.bench.mjs ([@Copilot](https://github.com/apps/copilot-swe-agent))
  * [#172](https://github.com/ember-tooling/ember-eslint-parser/pull/172) Switch to mitata for benchmark comparison with built-in boxplots and summaries ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### Committers: 3
- Copilot [Bot] ([@copilot-swe-agent](https://github.com/apps/copilot-swe-agent))
- NullVoxPopuli's reduced-access account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-03-14)

* ember-eslint-parser 0.8.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#173](https://github.com/ember-tooling/ember-eslint-parser/pull/173) Replace custom buffer management with content-tag v4 UTF-16 codepoint indices ([@Copilot](https://github.com/apps/copilot-swe-agent))
  * [#162](https://github.com/ember-tooling/ember-eslint-parser/pull/162) perf: optimize ember-eslint-parser hot paths for faster `pnpm bench` results ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#164](https://github.com/ember-tooling/ember-eslint-parser/pull/164) Add failing tests for #163: non-ASCII chars corrupt .gts imports ([@gitKrystan](https://github.com/gitKrystan))
  * [#159](https://github.com/ember-tooling/ember-eslint-parser/pull/159) Fix dynamic imports of .gts components triggering `@typescript-eslint/no-unsafe-assignment` ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### :house: Internal
* `ember-eslint-parser`
  * [#165](https://github.com/ember-tooling/ember-eslint-parser/pull/165) CI bench ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#171](https://github.com/ember-tooling/ember-eslint-parser/pull/171) bench-compare: skip PR comment on fork PRs, write results to job summary ([@Copilot](https://github.com/apps/copilot-swe-agent))
  * [#169](https://github.com/ember-tooling/ember-eslint-parser/pull/169) bench compare: separate summary tables by file type with file size and Δ symbol ([@Copilot](https://github.com/apps/copilot-swe-agent))
  * [#168](https://github.com/ember-tooling/ember-eslint-parser/pull/168) Extract bench comment formatting into scripts/format-bench-comment.mjs ([@Copilot](https://github.com/apps/copilot-swe-agent))
  * [#167](https://github.com/ember-tooling/ember-eslint-parser/pull/167) Fix bench-compare workflow: runner context unavailable at job-level env ([@Copilot](https://github.com/apps/copilot-swe-agent))
  * [#166](https://github.com/ember-tooling/ember-eslint-parser/pull/166) CI bench: compact PR comment with delta-only view and expandable full results ([@Copilot](https://github.com/apps/copilot-swe-agent))
  * [#161](https://github.com/ember-tooling/ember-eslint-parser/pull/161) Add vitest bench for parser performance measurement ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### Committers: 3
- Copilot [Bot] ([@copilot-swe-agent](https://github.com/apps/copilot-swe-agent))
- Krystan HuffMenne ([@gitKrystan](https://github.com/gitKrystan))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-03-04)

* ember-eslint-parser 0.7.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#153](https://github.com/ember-tooling/ember-eslint-parser/pull/153) Update dependencies ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#154](https://github.com/ember-tooling/ember-eslint-parser/pull/154) Fix API compatibility with content-tag v4, html-tags v5, and mathml-tag-names v4 ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### :house: Internal
* `ember-eslint-parser`
  * [#155](https://github.com/ember-tooling/ember-eslint-parser/pull/155) Add CI job to run tests on minimum supported Node.js version (v20) ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### Committers: 2
- Copilot [Bot] ([@copilot-swe-agent](https://github.com/apps/copilot-swe-agent))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-03-02)

* ember-eslint-parser 0.6.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#149](https://github.com/ember-tooling/ember-eslint-parser/pull/149) Create hbs parser integration ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### :house: Internal
* `ember-eslint-parser`
  * [#152](https://github.com/ember-tooling/ember-eslint-parser/pull/152) Update release-plan ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#150](https://github.com/ember-tooling/ember-eslint-parser/pull/150) Refactor transforms.js ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Copilot [Bot] ([@copilot-swe-agent](https://github.com/apps/copilot-swe-agent))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2025-11-12)

* ember-eslint-parser 0.5.13 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#137](https://github.com/ember-tooling/ember-eslint-parser/pull/137) Fix ESM babel configs ([@ef4](https://github.com/ef4))

#### :house: Internal
* `ember-eslint-parser`
  * [#147](https://github.com/ember-tooling/ember-eslint-parser/pull/147) Add test projects for the experimental worker ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#138](https://github.com/ember-tooling/ember-eslint-parser/pull/138) Upgrade pnpm, re-roll lockfile ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Edward Faulkner ([@ef4](https://github.com/ef4))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2025-11-12)

* ember-eslint-parser 0.5.12 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#144](https://github.com/ember-tooling/ember-eslint-parser/pull/144) Fix eslint for imports with .gts extension, Cleanup parserOptions for typescript-eslint canary ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :house: Internal
* `ember-eslint-parser`
  * [#144](https://github.com/ember-tooling/ember-eslint-parser/pull/144) Fix eslint for imports with .gts extension, Cleanup parserOptions for typescript-eslint canary ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2025-08-05)

* ember-eslint-parser 0.5.11 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#131](https://github.com/ember-tooling/ember-eslint-parser/pull/131) Preserve types from gjs files ([@wagenet](https://github.com/wagenet))

#### :house: Internal
* `ember-eslint-parser`
  * [#133](https://github.com/ember-tooling/ember-eslint-parser/pull/133) Update release-plan ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Peter Wagenet ([@wagenet](https://github.com/wagenet))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2025-07-23)

ember-eslint-parser 0.5.10 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#130](https://github.com/ember-tooling/ember-eslint-parser/pull/130) Widen @glimmer/syntax range ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :house: Internal
* `ember-eslint-parser`
  * [#127](https://github.com/ember-tooling/ember-eslint-parser/pull/127) test eslint fix && with different ts eslint plugin versions ([@patricklx](https://github.com/patricklx))

#### Committers: 2
- Patrick Pircher ([@patricklx](https://github.com/patricklx))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2025-01-28)

ember-eslint-parser 0.5.9 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#126](https://github.com/ember-tooling/ember-eslint-parser/pull/126) Fix lint-fixing with typescript-eslint 8 ([@bendemboski](https://github.com/bendemboski))

#### :house: Internal
* `ember-eslint-parser`
  * [#125](https://github.com/ember-tooling/ember-eslint-parser/pull/125) Add --fix checking ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#124](https://github.com/ember-tooling/ember-eslint-parser/pull/124) Upgrade to pnpm 10 ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#121](https://github.com/ember-tooling/ember-eslint-parser/pull/121) Test against TS 5.5, 5.6, 5.7 ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Ben Demboski ([@bendemboski](https://github.com/bendemboski))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2025-01-15)

ember-eslint-parser 0.5.8 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#118](https://github.com/ember-tooling/ember-eslint-parser/pull/118) Fix resolving of peer deps ([@simonihmig](https://github.com/simonihmig))

#### :house: Internal
* `ember-eslint-parser`
  * [#116](https://github.com/ember-tooling/ember-eslint-parser/pull/116) Tests for TS flat-config ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Simon Ihmig ([@simonihmig](https://github.com/simonihmig))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2024-12-01)

ember-eslint-parser 0.5.7 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#114](https://github.com/ember-tooling/ember-eslint-parser/pull/114) Define `preprocess` as `undefined` ([@MrChocolatine](https://github.com/MrChocolatine))

#### Committers: 1
- [@MrChocolatine](https://github.com/MrChocolatine)

## Release (2024-11-22)

ember-eslint-parser 0.5.6 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#110](https://github.com/ember-tooling/ember-eslint-parser/pull/110) Add mathml tag check ([@evoactivity](https://github.com/evoactivity))

#### Committers: 1
- Liam Potter ([@evoactivity](https://github.com/evoactivity))

## Release (2024-11-22)

ember-eslint-parser 0.5.5 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#109](https://github.com/ember-tooling/ember-eslint-parser/pull/109) Don't error on custom-elements ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#106](https://github.com/ember-tooling/ember-eslint-parser/pull/106) Check for svg tags like we do for html tags ([@evoactivity](https://github.com/evoactivity))

#### :house: Internal
* `ember-eslint-parser`
  * [#107](https://github.com/ember-tooling/ember-eslint-parser/pull/107) Update release-plan ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Liam Potter ([@evoactivity](https://github.com/evoactivity))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2024-11-21)

ember-eslint-parser 0.5.4 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#104](https://github.com/ember-tooling/ember-eslint-parser/pull/104) throw useful error message for eslint ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))

## Release (2024-10-22)

ember-eslint-parser 0.5.3 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#101](https://github.com/ember-tooling/ember-eslint-parser/pull/101) fix: Typo in error message ([@HeroicEric](https://github.com/HeroicEric))

#### Committers: 1
- Eric Kelly ([@HeroicEric](https://github.com/HeroicEric))

## Release (2024-09-25)

ember-eslint-parser 0.5.2 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#99](https://github.com/ember-tooling/ember-eslint-parser/pull/99) note about multiple versions ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))

## Release (2024-09-16)

ember-eslint-parser 0.5.1 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#95](https://github.com/ember-tooling/ember-eslint-parser/pull/95) chore: dont pin eslint-parser, allow eslint 9 ([@Techn1x](https://github.com/Techn1x))
  * [#93](https://github.com/ember-tooling/ember-eslint-parser/pull/93) Add missing parser metadata ([@yannbertrand](https://github.com/yannbertrand))

#### Committers: 2
- Brad Overton ([@Techn1x](https://github.com/Techn1x))
- Yann Bertrand ([@yannbertrand](https://github.com/yannbertrand))

## Release (2024-07-05)

ember-eslint-parser 0.5.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#91](https://github.com/ember-tooling/ember-eslint-parser/pull/91) Bump content tag ([@SergeAstapov](https://github.com/SergeAstapov))

#### :house: Internal
* `ember-eslint-parser`
  * [#90](https://github.com/ember-tooling/ember-eslint-parser/pull/90) Update repository url in package.json ([@SergeAstapov](https://github.com/SergeAstapov))

#### Committers: 1
- Sergey Astapov ([@SergeAstapov](https://github.com/SergeAstapov))

## Release (2024-05-21)

ember-eslint-parser 0.4.3 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#88](https://github.com/ember-tooling/ember-eslint-parser/pull/88) add virtual js nodes to support more eslint rules ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))

## Release (2024-04-10)

ember-eslint-parser 0.4.2 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#84](https://github.com/ember-tooling/ember-eslint-parser/pull/84) add vars to scope manager declaredVariables ([@patricklx](https://github.com/patricklx))
  * [#74](https://github.com/ember-tooling/ember-eslint-parser/pull/74) update glimmer ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))

## Release (2024-03-26)

ember-eslint-parser 0.4.1 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#82](https://github.com/ember-tooling/ember-eslint-parser/pull/82) fix ts peer deps ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))

## Release (2024-03-15)

ember-eslint-parser 0.4.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#66](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/66) bump ts deps ([@patricklx](https://github.com/patricklx))

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#81](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/81) remove unnecessary code ([@patricklx](https://github.com/patricklx))
  * [#76](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/76) fix parsing issue ([@patricklx](https://github.com/patricklx))

#### :house: Internal
* `ember-eslint-parser`
  * [#80](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/80) Do not allow warnings in our tests ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#79](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/79) Add TS compatibility matrix ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#72](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/72) Update peter-evans/create-pull-request action to v6 ([@renovate[bot]](https://github.com/apps/renovate))
  * [#71](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/71) Update devDependencies ([@renovate[bot]](https://github.com/apps/renovate))
  * [#69](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/69) Update devDependencies ([@renovate[bot]](https://github.com/apps/renovate))

#### Committers: 2
- Patrick Pircher ([@patricklx](https://github.com/patricklx))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2024-02-21)

ember-eslint-parser 0.3.8 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#63](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/63) TypeScript: Support imports without extensions ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :house: Internal
* `ember-eslint-parser`
  * [#62](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/62) Add test situation to verify if imports from gts no longer accidentally are cast to `any` ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2024-02-15)

ember-eslint-parser 0.3.7 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#60](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/60) use typescript parser by default ([@patricklx](https://github.com/patricklx))
  * [#59](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/59) add extraFileExtensions by default ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))

## Release (2024-02-14)

ember-eslint-parser 0.3.6 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#55](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/55) fix location info ([@patricklx](https://github.com/patricklx))

#### :house: Internal
* `ember-eslint-parser`
  * [#53](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/53) add visitor keys test ([@patricklx](https://github.com/patricklx))
  * [#52](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/52) Update eslint-plugin-ember script ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Patrick Pircher ([@patricklx](https://github.com/patricklx))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2024-02-14)

ember-eslint-parser 0.3.5 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#50](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/50) do not add extra keys to the VisitorKeys map ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))

## Release (2024-02-13)

ember-eslint-parser 0.3.4 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#49](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/49) fix typed linting ([@patricklx](https://github.com/patricklx))

#### :house: Internal
* `ember-eslint-parser`
  * [#41](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/41) GJS: Add tests to ensure flat-configs work with the parser ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Patrick Pircher ([@patricklx](https://github.com/patricklx))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
## Release (2024-02-01)

ember-eslint-parser 0.3.3 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#46](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/46) fix bad byteToCharIndex ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))
## Release (2024-01-31)

ember-eslint-parser 0.3.2 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#43](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/43) fix bad removal of text nodes ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))
## Release (2024-01-30)

ember-eslint-parser 0.3.1 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#40](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/40) fix missing ranges ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))
## Release (2024-01-29)

ember-eslint-parser 0.3.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#37](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/37) update glimmer ([@patricklx](https://github.com/patricklx))

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#36](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/36) fix node ranges and remove empty nodes ([@patricklx](https://github.com/patricklx))

#### :house: Internal
* `ember-eslint-parser`
  * [#35](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/35) Failing parse / compatibility problem with lint rule padding-line-between-statements ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Patrick Pircher ([@patricklx](https://github.com/patricklx))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
## Release (2024-01-24)

ember-eslint-parser 0.2.6 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#33](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/33) fix parsing error when array destructure ([@Techn1x](https://github.com/Techn1x))

#### :house: Internal
* `ember-eslint-parser`
  * [#32](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/32) Add GJS test project ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Brad Overton ([@Techn1x](https://github.com/Techn1x))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
## Release (2024-01-01)

ember-eslint-parser 0.2.5 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#24](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/24) allow SVG child Elements without reference ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :house: Internal
* `ember-eslint-parser`
  * [#17](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/17) Use pnpm for eslint-plugin-ember testing ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#25](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/25) Prepare Release ([@github-actions[bot]](https://github.com/apps/github-actions))

#### Committers: 2
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
- [@github-actions[bot]](https://github.com/apps/github-actions)




## Release (2023-12-30)

ember-eslint-parser 0.2.4 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#20](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/20) fix rust utf8 ranges vs js utf16 ranges ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#22](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/22) `<@argument>` Parsing error: Cannot read properties of null (reading 'index') ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#21](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/21) Fix Incorrectly missing scope ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
## Release (2023-12-29)

ember-eslint-parser 0.2.3 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#18](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/18) Fix: 'this' is undefined ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
## Release (2023-12-29)

ember-eslint-parser 0.2.2 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#15](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/15) fix named block ([@patricklx](https://github.com/patricklx))

#### Committers: 1
- Patrick Pircher ([@patricklx](https://github.com/patricklx))
## Release (2023-12-28)

ember-eslint-parser 0.2.1 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#14](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/14) Resolve "Parsing error: Cannot read properties of null" ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :memo: Documentation
* `ember-eslint-parser`
  * [#11](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/11) Add light README ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :house: Internal
* `ember-eslint-parser`
  * [#13](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/13) Run eslint-plugin-ember's tests with every change ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
## Release (2023-12-21)

ember-eslint-parser 0.2.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#10](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/10) Add the noop preprocessor-to-exports ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#6](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/6) always notify if not correctly setup ([@patricklx](https://github.com/patricklx))

#### Committers: 2
- Patrick Pircher ([@patricklx](https://github.com/patricklx))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
## Release (2023-12-20)

ember-eslint-parser 0.1.1 (patch)

#### :bug: Bug Fix
* `ember-eslint-parser`
  * [#7](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/7) Fix requires of the transforms module ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
## Release (2023-12-20)

ember-eslint-parser 0.1.0 (minor)

#### :rocket: Enhancement
* `ember-eslint-parser`
  * [#1](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/1) Move parser and add boilerplate ([@vstefanovic97](https://github.com/vstefanovic97))

#### :house: Internal
* `ember-eslint-parser`
  * [#4](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/4) add publint ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#3](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/3) Deps: Upgrade release-plan ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#2](https://github.com/NullVoxPopuli/ember-eslint-parser/pull/2) add --singlePackage for CI ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2
- Vuk ([@vstefanovic97](https://github.com/vstefanovic97))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
