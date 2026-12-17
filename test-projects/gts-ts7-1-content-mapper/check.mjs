/**
 * Lints this project twice and checks that both runs agree:
 *
 * - on typescript-eslint's TS 7.1 backend, as eslint.config.mjs sets it up,
 *   which reads .gts files through the tsconfig's contentMappers
 *   (ember-content-mapper);
 * - on TS 6, with `projectService: true`.
 *
 * The messages, their ranges, and the autofix output must be equal.
 * When they are, TS 7.1 maps content-mapped files back to the source ESLint
 * sees.
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { ESLint } from 'eslint';

const here = import.meta.dirname;

function relative(filePath) {
  return path.relative(here, filePath);
}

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
  },
};

async function lint({ ts7, fix }) {
  const parserOptions = ts7 ? {} : { projectService: true };
  const eslint = new ESLint({
    cwd: here,
    fix,
    overrideConfig: [
      {
        files: ['**/*.{ts,gts}'],
        plugins: { probe: backendProbe },
        rules: { 'probe/backend': 'warn' },
        languageOptions: { parserOptions },
      },
    ],
  });
  const results = await eslint.lintFiles(['src', 'src-fixable', 'src-edge']);
  const backends = new Set();
  const messages = [];
  const outputs = {};
  for (const result of results) {
    const name = relative(result.filePath);
    for (const m of result.messages) {
      if (m.ruleId === 'probe/backend') {
        backends.add(m.message);
        continue;
      }
      const range = `${m.line}:${m.column}-${m.endLine}:${m.endColumn}`;
      messages.push(`${name}:${range} ${m.ruleId ?? m.message.split('\n')[0]}`);
    }
    if (result.output) outputs[name] = result.output;
  }
  return { backends: [...backends], messages: messages.sort(), outputs };
}

const ts6 = await lint({ ts7: false, fix: false });
const ts7 = await lint({ ts7: true, fix: false });
assert.deepEqual(ts6.backends, ['ts6'], 'projectService: true did not use TS 6');
assert.deepEqual(ts7.backends, ['ts7'], 'eslint.config.mjs did not use TS 7.1');
assert.ok(ts6.messages.length > 0, 'the TS 6 run reported nothing');

const failures = [];
try {
  assert.deepEqual(ts7.messages, ts6.messages);
} catch (error) {
  failures.push(`messages differ:\n${error.message}`);
}

const ts6Fixed = await lint({ ts7: false, fix: true });
const ts7Fixed = await lint({ ts7: true, fix: true });
assert.ok(Object.keys(ts6Fixed.outputs).length > 0, 'the TS 6 run fixed nothing');
for (const [name, expected] of Object.entries(ts6Fixed.outputs)) {
  const actual = ts7Fixed.outputs[name];
  if (actual !== expected) {
    failures.push(`${name}: autofix output differs\n--- TS 6\n${expected}\n--- TS 7.1\n${actual}`);
  }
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

if (failures.length > 0) {
  console.error(failures.join('\n\n'));
  process.exit(1);
}

console.log(`ok: TS 7.1 and TS 6 agree on ${ts6.messages.length} messages`);
