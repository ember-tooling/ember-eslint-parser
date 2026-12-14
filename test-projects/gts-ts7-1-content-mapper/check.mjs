/**
 * Lints the .gts files in this project twice and checks that both runs agree:
 *
 * - on the ts6 fallback, which ember-eslint-parser uses for .gts/.gjs files
 *   by default when typescript-eslint's TS 7.1 backend is on;
 * - on TS 7.1 through the tsconfig's contentMappers (ember-content-mapper),
 *   with the `experimentalTs7TemplateTags` parser option.
 *
 * The messages, their ranges, and the autofix output must be equal.
 * When they are, TS 7.1 maps content-mapped files back to the source ESLint
 * sees, and the fallback in src/parser/ts7/index.js can go.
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
  const eslint = new ESLint({
    cwd: here,
    fix,
    overrideConfig: [
      {
        files: ['**/*.gts'],
        plugins: { probe: backendProbe },
        rules: { 'probe/backend': 'warn' },
        languageOptions: { parserOptions: { experimentalTs7TemplateTags: ts7 } },
      },
    ],
  });
  const results = await eslint.lintFiles(['src', 'src-fixable']);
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

const fallback = await lint({ ts7: false, fix: false });
const ts7 = await lint({ ts7: true, fix: false });
assert.deepEqual(fallback.backends, ['ts6'], 'the default run did not use the ts6 fallback');
assert.deepEqual(ts7.backends, ['ts7'], 'experimentalTs7TemplateTags did not use TS 7.1');
assert.ok(fallback.messages.length > 0, 'the fallback run reported nothing');

const failures = [];
try {
  assert.deepEqual(ts7.messages, fallback.messages);
} catch (error) {
  failures.push(`messages differ:\n${error.message}`);
}

const fallbackFixed = await lint({ ts7: false, fix: true });
const ts7Fixed = await lint({ ts7: true, fix: true });
assert.ok(Object.keys(fallbackFixed.outputs).length > 0, 'the fallback run fixed nothing');
for (const [name, expected] of Object.entries(fallbackFixed.outputs)) {
  const actual = ts7Fixed.outputs[name];
  if (actual !== expected) {
    failures.push(`${name}: autofix output differs\n--- ts6 fallback\n${expected}\n--- TS 7.1\n${actual}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n\n'));
  process.exit(1);
}

console.log(`ok: TS 7.1 and the ts6 fallback agree on ${fallback.messages.length} messages`);
