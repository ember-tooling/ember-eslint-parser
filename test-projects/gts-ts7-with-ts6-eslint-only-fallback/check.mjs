/**
 * TS 7.1 is installed next to TS 6, as `@typescript/native`, with
 * ember-content-mapper in the tsconfig for TS 7.1's own type checking.
 * typescript-eslint is not told to use its TS 7.1 backend, so linting runs on TS 6.
 *
 * The .snapshot.txt file next to each file has its lint result.
 * UPDATE_SNAPSHOTS=true writes those files.
 *
 * - src/floating-promise.ts: its only error needs the type of a function
 *   imported from a .gts file.
 * - src-fixable/ checks that autofix output still parses.
 * - TYPESCRIPT_ESLINT_EXPERIMENTAL_BACKEND=tsgo does not change the results:
 *   the files of ember-eslint-parser stay on TS 6.
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ESLint } from 'eslint';
import { checkSnapshots } from '../../scripts/lint-snapshot.mjs';

const here = import.meta.dirname;
const require = createRequire(import.meta.url);

function relative(filePath) {
  return path.relative(here, filePath);
}

function describe(results) {
  return results
    .flatMap((r) =>
      r.messages.map((m) => `${relative(r.filePath)}:${m.line}:${m.column} ${m.ruleId ?? m.message}`)
    )
    .sort();
}

// typescript-estree loads classic TypeScript as `typescript` and TS7 as
// `@typescript/native`. Both packages are named `typescript`, so a package
// manager can resolve one to the other.
// ember-eslint-parser loads @typescript-eslint/parser as a peer, and pnpm does
// not hoist it to this project, so resolve it the way ember-eslint-parser does.
const emberParserRequire = createRequire(require.resolve('ember-eslint-parser'));
const parserRequire = createRequire(emberParserRequire.resolve('@typescript-eslint/parser'));
const estreeRequire = createRequire(parserRequire.resolve('@typescript-eslint/typescript-estree'));
const classicVersion = estreeRequire('typescript/package.json').version;
const nativeVersion = estreeRequire('@typescript/native/package.json').version;
assert.match(classicVersion, /^6\./, `typescript-estree resolved typescript@${classicVersion}`);
assert.match(nativeVersion, /^7\./, `typescript-estree resolved @typescript/native@${nativeVersion}`);

const update = process.env.UPDATE_SNAPSHOTS === 'true';
const linted = await new ESLint({ cwd: here }).lintFiles(['src']);
const fixed = await new ESLint({ cwd: here, fix: true }).lintFiles(['src-fixable']);
const failures = checkSnapshots(linted, { cwd: here, paths: ['src'], update }).concat(
  checkSnapshots(fixed, { cwd: here, paths: ['src-fixable'], update })
);
assert.deepEqual(failures, [], failures.join('\n\n'));

process.env.TYPESCRIPT_ESLINT_EXPERIMENTAL_BACKEND = 'tsgo';
try {
  const backends = new Set();
  const backendProbe = {
    rules: {
      backend: {
        create(context) {
          return {
            Program() {
              const { program } = context.sourceCode.parserServices;
              backends.add('getFilesByNameMap' in program ? 'ts6' : 'ts7');
            },
          };
        },
      },
    },
  };
  const withEnvironment = await new ESLint({
    cwd: here,
    overrideConfig: [
      {
        files: ['**/*.{ts,gts}'],
        plugins: { probe: backendProbe },
        rules: { 'probe/backend': 'warn' },
      },
    ],
  }).lintFiles(['src']);
  const environmentFailures = checkSnapshots(withEnvironment, { cwd: here, paths: ['src'] });
  assert.deepEqual(Array.from(backends), ['ts6'], 'the environment variable moved a file off TS 6');
  assert.deepEqual(environmentFailures, [], environmentFailures.join('\n\n'));
} finally {
  delete process.env.TYPESCRIPT_ESLINT_EXPERIMENTAL_BACKEND;
}

const relinter = new ESLint({ cwd: here });
for (const result of fixed) {
  const name = relative(result.filePath);
  assert.ok(result.output, `${name}: expected a fix`);
  const relinted = await relinter.lintText(result.output, { filePath: result.filePath });
  assert.deepEqual(describe(relinted), [], `${name}: fixed output:\n${result.output}`);
}

console.log(`ok: typescript ${classicVersion}, @typescript/native ${nativeVersion}`);
