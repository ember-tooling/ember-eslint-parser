/**
 * Lints a test project and keeps one text file next to each linted file:
 *
 *   src/menu.gts → src/menu.gts.snapshot.txt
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
 * - `--name` is for a second run on the same files, and gives `src/menu.gts.<name>.snapshot.txt`
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const SUFFIX = '.snapshot.txt';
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

/**
 * Dirent#isDirectory is false for a link, so this does not follow the links in node_modules back into the repo.
 */
function snapshotsIn(folder, found) {
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);

    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules') snapshotsIn(full, found);
    } else if (entry.isFile() && entry.name.endsWith(SUFFIX)) {
      found.push(full);
    }
  }
}

/**
 * The text files that this run owns in the linted folders.
 *
 * A run with a name owns `<file>.<name>.snapshot.txt`.
 * A run with no name owns `<file>.snapshot.txt`, and leaves the files of the runs that have a name.
 */
function existingSnapshots(cwd, paths, name) {
  const all = [];

  for (const linted of paths) {
    const folder = path.resolve(cwd, linted);
    if (fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory()) snapshotsIn(folder, all);
  }

  return all.filter((snapshot) => {
    const source = snapshot.slice(0, -SUFFIX.length);
    if (name) return source.endsWith(`.${name}`);

    const ofNamedRun =
      !fs.existsSync(source) && fs.existsSync(source.slice(0, source.lastIndexOf('.')));
    return !ofNamedRun;
  });
}

/**
 * @param {object[]} results what `ESLint#lintFiles` returns
 * @param {object} options
 * @param {string} options.cwd the test project
 * @param {string[]} [options.paths] the linted folders, where a text file with no linted file is wrong
 * @param {string} [options.name] the name of a second run on the same files
 * @param {boolean} [options.update] write the text files, and delete the ones no linted file has
 * @returns {string[]} one entry for each text file that is wrong; empty after an update
 */
export function checkSnapshots(results, { cwd, paths = ['.'], name = '', update = false }) {
  const suffix = name ? `.${name}${SUFFIX}` : SUFFIX;
  const failures = [];
  const expected = new Set();

  for (const result of results) {
    const relative = path.relative(cwd, result.filePath);
    const snapshot = `${result.filePath}${suffix}`;
    const actual = formatResult(result, cwd);
    expected.add(snapshot);

    if (update) {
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

  for (const snapshot of existingSnapshots(cwd, paths, name)) {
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
  const failures = checkSnapshots(results, { cwd, paths, name, update });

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
