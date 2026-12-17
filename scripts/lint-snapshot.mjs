/**
 * Lints a test project and keeps one text file for each linted file, under `lint-snapshots/`.
 *
 * The text file has the messages ESLint gave for the file, or "no errors or warnings".
 * With `--fix`, it also has the fixed source.
 *
 * Run it from the test project:
 *
 *   node ../../scripts/lint-snapshot.mjs [--fix] [--name <name>] [path...]
 *
 * - without `UPDATE_SNAPSHOTS=true`, it fails when a text file differs from the lint result
 * - with `UPDATE_SNAPSHOTS=true`, it writes the text files
 * - `--name` keeps the text files of one run apart from the other runs of the project
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const SNAPSHOT_FOLDER = 'lint-snapshots';
const CLEAN = 'no errors or warnings';
const FIXED_HEADING = '--- fixed source ---';

/**
 * @param {object} result one entry of what `ESLint#lintFiles` returns
 * @param {string} cwd the test project, which messages can name in a path
 * @returns {string} the text to keep for the linted file
 */
export function formatResult(result, cwd) {
  const messages = result.messages.slice().sort((a, b) => a.line - b.line || a.column - b.column);
  const lines = [];

  for (const message of messages) {
    const severity = message.severity === 2 ? 'error' : 'warning';
    const position = message.line === undefined ? '-' : `${message.line}:${message.column}`;

    lines.push(`${position} ${severity} ${message.ruleId ?? '(no rule)'}`);
    for (const line of message.message.split('\n')) {
      lines.push(`  ${line}`.trimEnd());
    }
  }

  if (lines.length === 0) lines.push(CLEAN);

  if (result.output !== undefined) {
    lines.push('', FIXED_HEADING, result.output.trimEnd());
  }

  return lines.join('\n').replaceAll(cwd, '<project>') + '\n';
}

function existingSnapshots(folder) {
  if (!fs.existsSync(folder)) return [];

  return fs
    .readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name));
}

/**
 * @param {object[]} results what `ESLint#lintFiles` returns
 * @param {object} options
 * @param {string} options.cwd the test project
 * @param {string} [options.name] a folder under `lint-snapshots/` for this run
 * @param {boolean} [options.update] write the text files, and delete the ones no linted file has
 * @returns {string[]} one entry for each text file that is wrong; empty after an update
 */
export function checkSnapshots(results, { cwd, name = '', update = false }) {
  const folder = path.join(cwd, SNAPSHOT_FOLDER, name);
  const failures = [];
  const expected = new Set();

  for (const result of results) {
    const relative = path.relative(cwd, result.filePath);
    const snapshot = path.join(folder, `${relative}.txt`);
    const actual = formatResult(result, cwd);
    expected.add(snapshot);

    if (update) {
      fs.mkdirSync(path.dirname(snapshot), { recursive: true });
      fs.writeFileSync(snapshot, actual);
      continue;
    }

    if (!fs.existsSync(snapshot)) {
      failures.push(`${relative}: no snapshot at ${path.relative(cwd, snapshot)}\n${actual}`);
      continue;
    }

    const saved = fs.readFileSync(snapshot, 'utf8');
    if (saved !== actual) {
      failures.push(`${relative}: the lint result differs\n--- saved\n${saved}--- now\n${actual}`);
    }
  }

  for (const snapshot of existingSnapshots(folder)) {
    if (expected.has(snapshot)) continue;

    if (update) {
      fs.rmSync(snapshot);
    } else {
      failures.push(`${path.relative(cwd, snapshot)}: no linted file has this snapshot`);
    }
  }

  return failures;
}

async function main(args) {
  const cwd = process.cwd();
  const paths = [];
  let fix = false;
  let name;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--fix') fix = true;
    else if (args[i] === '--name') name = args[++i];
    else paths.push(args[i]);
  }
  if (paths.length === 0) paths.push('.');

  /** The test project picks the ESLint version, so ESLint comes from there. */
  const { loadESLint } = createRequire(path.join(cwd, 'package.json'))('eslint');
  const ESLint = await loadESLint();
  const results = await new ESLint({ cwd, fix }).lintFiles(paths);

  const update = process.env.UPDATE_SNAPSHOTS === 'true';
  const failures = checkSnapshots(results, { cwd, name, update });

  if (failures.length > 0) {
    console.error(failures.join('\n\n'));
    console.error('\nIf the new results are correct, run this again with UPDATE_SNAPSHOTS=true.');
    process.exitCode = 1;
    return;
  }

  console.log(`ok: ${results.length} lint snapshots ${update ? 'written' : 'match'}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv.slice(2));
}
