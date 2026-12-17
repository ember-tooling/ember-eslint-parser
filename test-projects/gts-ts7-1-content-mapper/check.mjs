/**
 * Lints this project twice and checks that both runs agree:
 *
 * - on typescript-eslint's TS 7.1 backend, as eslint.config.mjs sets it up,
 *   which reads .gts files through the tsconfig's contentMappers
 *   (ember-content-mapper);
 * - on TS 6, with `projectService: true`.
 *
 * The .snapshot.txt file next to each file has its lint result.
 * For src-fixable/, that is the result of a --fix run, with the fixed source.
 * Both runs must give that result.
 * When they do, TS 7.1 maps content-mapped files back to the source ESLint sees.
 *
 * UPDATE_SNAPSHOTS=true writes the .snapshot.txt files from the TS 6 run.
 */
import assert from 'node:assert/strict';
import { ESLint } from 'eslint';
import { checkSnapshots } from '../../scripts/lint-snapshot.mjs';

const here = import.meta.dirname;

// The TS 6 program has getFilesByNameMap; the TS 7.1 program does not.
const backendProbe = {
  rules: {
    backend: {
      create(context) {
        return {
          Program(node) {
            const { program } = context.sourceCode.parserServices;
            const backend = 'getFilesByNameMap' in program ? 'ts6' : 'ts7';
            context.report({ node, message: backend });
          },
        };
      },
    },
    /**
     * A rule that starts from a TS node reports at the node that the TS node maps back to.
     * This rule does that for the name in each export specifier.
     */
    'reverse-map': {
      create(context) {
        const { esTreeNodeToTSNodeMap, tsNodeToESTreeNodeMap } = context.sourceCode.parserServices;
        return {
          ExportSpecifier(node) {
            const back = tsNodeToESTreeNodeMap.get(esTreeNodeToTSNodeMap.get(node.exported));
            context.report({ loc: back.loc, message: `The TS node of '${node.exported.name}' maps back to here.` });
          },
        };
      },
    },
  },
};

/**
 * @param {object} run
 * @param {boolean} run.ts7 lint on TS 7.1, and on TS 6 otherwise
 * @param {string[]} run.paths what to lint
 * @param {boolean} [run.fix]
 * @param {boolean} [run.writes] with UPDATE_SNAPSHOTS=true, this run writes the .snapshot.txt files
 * @returns {Promise<string[]>} one entry for each file whose lint result is not the saved one
 */
/** By default only the TS 6 run writes, so that the TS 7.1 run is checked against it. */
async function lint({ ts7, paths, fix = false, writes = !ts7 }) {
  const parserOptions = ts7 ? {} : { projectService: true };
  const eslint = new ESLint({
    cwd: here,
    fix,
    overrideConfig: [
      {
        files: ['**/*.{ts,gts,gjs}'],
        plugins: { probe: backendProbe },
        rules: { 'probe/backend': 'warn', 'probe/reverse-map': 'warn' },
        languageOptions: { parserOptions },
      },
    ],
  });
  const results = await eslint.lintFiles(paths);
  const backends = new Set();
  for (const result of results) {
    result.messages = result.messages.filter((m) => {
      if (m.ruleId !== 'probe/backend') return true;
      backends.add(m.message);
      return false;
    });
  }

  const backend = ts7 ? 'ts7' : 'ts6';
  const used = Array.from(backends);
  assert.deepEqual(used, [backend], `the ${backend} run of ${paths} used ${used}`);

  const update = writes && process.env.UPDATE_SNAPSHOTS === 'true';
  return checkSnapshots(results, { cwd: here, paths, update }).map(
    (failure) => `[${backend}] ${failure}`
  );
}

const failures = [];
for (const run of [
  { paths: ['src', 'src-edge'] },
  { paths: ['src-fixable'], fix: true },
]) {
  for (const ts7 of [false, true]) {
    for (const failure of await lint({ ...run, ts7 })) failures.push(failure);
  }
}

/**
 * TS 7.1 has the type that the content mapper gives a template.
 * TS 6 has the type of the placeholder, which is `string`, so the two backends differ in src-ts7-only/.
 */
for (const failure of await lint({ paths: ['src-ts7-only'], ts7: true, writes: true })) {
  failures.push(failure);
}

// When a .d.gts.ts file sits next to a .gts file,
// ember-content-mapper gives TS 7.1 that file's text in place of the .gts file.
// So nothing in the .gts file maps to it.
// The parser must say so, not hand rules nodes without TS nodes.
/** ESLint reports the parse error, so the parser must not also log it. */
const logged = [];
const consoleError = console.error;
console.error = (...args) => logged.push(args.join(' '));
let stubbed;
try {
  [stubbed] = await new ESLint({ cwd: here }).lintFiles(['src-stubbed/stubbed.gts']);
} finally {
  console.error = consoleError;
}
const stubbedMessages = stubbed.messages.map((m) => `${m.line}:${m.column} ${m.message}`);
if (
  !(
    stubbed.messages.length === 1 &&
    stubbed.messages[0].fatal &&
    /^1:1 .*no mappings back to the file/.test(stubbedMessages[0])
  )
) {
  failures.push(
    `src-stubbed/stubbed.gts: expected one parse error at 1:1 about the mapping, got:\n${stubbedMessages.join('\n')}`
  );
}
if (logged.length > 0) {
  failures.push(`src-stubbed/stubbed.gts: the parser logged its parse error:\n${logged.join('\n')}`);
}

/** src-no-mapper/ has its own tsconfig, which lists no content mapper. */
const withoutMapper = await new ESLint({ cwd: here }).lintFiles(['src-no-mapper']);
for (const failure of checkSnapshots(withoutMapper, {
  cwd: here,
  paths: ['src-no-mapper'],
  update: process.env.UPDATE_SNAPSHOTS === 'true',
})) {
  failures.push(failure);
}

const withoutRunExternalCode = await new ESLint({
  cwd: here,
  overrideConfig: [
    {
      files: ['**/*.{ts,gts,gjs}'],
      languageOptions: { parserOptions: { projectService: { EXPERIMENTAL_backend: 'tsgo' } } },
    },
  ],
}).lintFiles(['src/component.gts']);
for (const failure of checkSnapshots(withoutRunExternalCode, {
  cwd: here,
  paths: ['src/component.gts'],
  name: 'without-run-external-code',
  update: process.env.UPDATE_SNAPSHOTS === 'true',
})) {
  failures.push(failure);
}

if (failures.length > 0) {
  console.error(failures.join('\n\n'));
  process.exit(1);
}

console.log('ok: TS 7.1 and TS 6 give the lint results in the .snapshot.txt files');
