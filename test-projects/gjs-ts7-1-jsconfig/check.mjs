/**
 * Lints .gjs and .js files on typescript-eslint's TS 7.1 backend, as eslint.config.mjs sets it up.
 *
 * The project has a jsconfig.json and no tsconfig.json, as a JS app that only wants editor help has.
 * TS 7.1 reports no type errors for the JS files, but lint rules still get their types.
 * src/panel.gjs has a JSDoc type that a lint rule reads.
 *
 * The .snapshot.txt file next to each file has its lint result.
 * For src-fixable/, that is the result of a --fix run, with the fixed source.
 * UPDATE_SNAPSHOTS=true writes those files.
 *
 * There is no TS 6 run to compare with.
 * The TS 6 backend does not resolve an import that ends in `.gjs`.
 */
import assert from 'node:assert/strict';
import { ESLint } from 'eslint';
import { checkSnapshots } from '../../scripts/lint-snapshot.mjs';

const here = import.meta.dirname;
const update = process.env.UPDATE_SNAPSHOTS === 'true';

// The TS 6 program has getFilesByNameMap; the TS 7.1 program does not.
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

const failures = [];
for (const run of [{ paths: ['src'] }, { paths: ['src-fixable'], fix: true }]) {
  const eslint = new ESLint({
    cwd: here,
    fix: run.fix ?? false,
    overrideConfig: [
      {
        files: ['**/*.{js,gjs}'],
        plugins: { probe: backendProbe },
        rules: { 'probe/backend': 'warn' },
      },
    ],
  });
  const results = await eslint.lintFiles(run.paths);
  for (const failure of checkSnapshots(results, { cwd: here, paths: run.paths, update })) {
    failures.push(failure);
  }
}

assert.deepEqual(Array.from(backends), ['ts7'], 'a file was not linted on TS 7.1');

if (failures.length > 0) {
  console.error(failures.join('\n\n'));
  process.exit(1);
}

console.log('ok: TS 7.1 gives the lint results in the .snapshot.txt files');
