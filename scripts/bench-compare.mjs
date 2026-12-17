/* eslint-disable n/no-process-exit */
/**
 * Benchmark comparison script using mitata.
 *
 * Copies the base branch's source to a temp directory, installs its
 * dependencies, then runs the mitata bench script with --control-dir so that
 * both control (base) and experiment (current) parsers are benchmarked in the
 * same process — giving mitata a fair, head-to-head comparison with built-in
 * summary tables and boxplots.
 *
 * With `--env <dir>`, both parsers are installed in a copy of that folder's package.json,
 * so both run on the TypeScript and typescript-eslint versions that the folder pins.
 *
 * Usage:
 *   node scripts/bench-compare.mjs [--base <branch>] [--bench <script>] [--env <dir>] [--backend <name>]
 *
 * Options:
 *   --base <branch>   Branch to compare against (default: main)
 *   --bench <script>  Bench script to run (default: tests/parser.bench.mjs)
 *   --env <dir>       Folder with the package.json to install both parsers in, such as bench/type-aware
 *   --backend <name>  Passed to the bench script: ts6 (default) or ts7
 */

import { execSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// ---------------------------------------------------------------------------
// CLI args
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const baseIdx = args.indexOf('--base');
const BASE_BRANCH = baseIdx !== -1 ? args[baseIdx + 1] : 'main';
const benchIdx = args.indexOf('--bench');
const BENCH_SCRIPT = benchIdx !== -1 ? args[benchIdx + 1] : 'tests/parser.bench.mjs';
const envIdx = args.indexOf('--env');
const ENV = envIdx !== -1 ? args[envIdx + 1] : null;
const backendIdx = args.indexOf('--backend');
const BACKEND = backendIdx !== -1 ? args[backendIdx + 1] : null;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function run(cmd, opts = {}) {
  return execSync(cmd, { stdio: 'inherit', ...opts });
}

/**
 * Resolve a branch name to a commit SHA. Tries `origin/<branch>` first (for CI
 * where only the PR branch is checked out locally), then falls back to `<branch>`.
 */
function resolveRef(branch) {
  for (const candidate of [`origin/${branch}`, branch]) {
    const result = spawnSync('git', ['rev-parse', '--verify', candidate], {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    if (result.status === 0) return result.stdout.trim();
  }
  throw new Error(`Could not resolve ref for branch "${branch}". Is it fetched?`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const ROOT = process.cwd();
const CONTROL_DIR = join(tmpdir(), `bench-control-${BASE_BRANCH}-${Date.now()}`);

console.error(`\n🔧  Setting up control (${BASE_BRANCH}) in ${CONTROL_DIR}\n`);

const BASE_REF = resolveRef(BASE_BRANCH);
console.error(`   Resolved ${BASE_BRANCH} → ${BASE_REF.slice(0, 10)}\n`);

// Clean up temp dir on exit
function cleanup() {
  if (existsSync(CONTROL_DIR)) {
    try {
      rmSync(CONTROL_DIR, { recursive: true, force: true });
    } catch {
      // best-effort cleanup
    }
  }
}
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));

try {
  // ── 1. Export base branch source to temp dir ─────────────────────────────
  mkdirSync(CONTROL_DIR, { recursive: true });

  // Copy package manifests and source (use resolved SHA for reliability)
  run(
    `git archive ${BASE_REF} -- package.json pnpm-lock.yaml pnpm-workspace.yaml src/ | tar -x -C "${CONTROL_DIR}"`
  );

  // ── 2. Install dependencies in control dir ───────────────────────────────
  console.error(`\n📦  Installing dependencies for control (${BASE_BRANCH})…\n`);
  const envArgs = [];
  if (ENV) {
    const experimentEnv = join(ROOT, ENV);
    const controlEnv = join(CONTROL_DIR, ENV);
    mkdirSync(controlEnv, { recursive: true });
    /** The base branch gets the same package.json, so both parsers have the same dependencies. */
    copyFileSync(join(experimentEnv, 'package.json'), join(controlEnv, 'package.json'));
    for (const cwd of [experimentEnv, controlEnv]) {
      /** pnpm copies the parser into node_modules, so an old install has old parser code. */
      rmSync(join(cwd, 'node_modules'), { recursive: true, force: true });
      run('pnpm install --ignore-workspace --no-frozen-lockfile', {
        cwd,
        stdio: ['inherit', 'pipe', 'inherit'],
      });
    }
    envArgs.push('--env', experimentEnv, '--control-env', controlEnv);
  } else {
    run('pnpm install --frozen-lockfile', {
      cwd: CONTROL_DIR,
      stdio: ['inherit', 'pipe', 'inherit'],
    });
  }
  if (BACKEND) envArgs.push('--backend', BACKEND);

  // ── 3. Run mitata bench with --control-dir ───────────────────────────────
  console.error(`\n🏎️  Running benchmarks (experiment vs control)…\n`);

  const benchScript = join(ROOT, BENCH_SCRIPT);
  const benchArgs = [
    '--expose-gc',
    '--max-old-space-size=4096',
    benchScript,
    '--control-dir',
    CONTROL_DIR,
    ...envArgs,
  ];

  // CPU pinning on Linux to reduce cross-core migration variance
  const IS_LINUX = process.platform === 'linux';
  const HAS_TASKSET = IS_LINUX && spawnSync('which', ['taskset'], { stdio: 'pipe' }).status === 0;
  /** TS 7.1 runs in its own process and uses many threads, so one core does not show its speed. */
  const PIN_CPU = HAS_TASKSET && BACKEND !== 'ts7';

  let cmd = 'node';
  let fullArgs = benchArgs;

  if (PIN_CPU) {
    cmd = 'taskset';
    fullArgs = ['-c', '0', 'node', ...benchArgs];
    console.error('📌  CPU pinning enabled (taskset -c 0)\n');
  }

  const result = spawnSync(cmd, fullArgs, {
    stdio: 'inherit',
    cwd: ROOT,
    env: { ...process.env },
  });

  if (result.status !== 0) {
    console.error('\n❌  Benchmark run failed.');
    process.exit(1);
  }

  console.error('\n✅  Benchmark comparison complete.\n');
} catch (e) {
  console.error('❌  Error:', e.message);
  process.exit(1);
}
