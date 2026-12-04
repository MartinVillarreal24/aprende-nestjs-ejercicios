import { spawn } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { SECTIONS, tierOf } from './sections.ts';

export interface ExerciseResult {
  id: string;
  section: string;
  ok: boolean;
  problems: string[];
}

export interface CheckOptions {
  /** Directory with package.json, tsconfig.json, vitest.config.ts and node_modules. */
  projectDir: string;
  /** Directory holding the `<NN>-<section>/<id>/` folders to check. */
  exercisesDir: string;
  /**
   * Only run and report these sections, given by folder name (`08-datos`) or
   * number (`08`). Ids are still checked for duplicates across every section.
   */
  sections?: string[];
}

interface Outcome {
  files: number;
  failedFiles: number;
  firstFailure: string;
}

type Variant = 'starter' | 'solution';

const subdirs = (dir: string): string[] =>
  readdirSync(dir)
    .filter((name) => !name.startsWith('.') && name !== 'node_modules')
    .filter((name) => statSync(join(dir, name)).isDirectory())
    .sort();

const filesUnder = (dir: string, base = dir): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? filesUnder(join(dir, entry.name), base)
      : [relative(base, join(dir, entry.name))],
  );

/**
 * Checks every exercise without touching the working tree: for each variant
 * (starter, solution) it builds a throwaway copy of all exercises in the OS
 * temp directory, runs Vitest there and reads the JSON report.
 *
 * - starter copy: the exercise folder without `solution/`
 * - solution copy: the same folder with the files of `solution/` laid over it
 */
export async function checkSolutions(
  options: CheckOptions,
): Promise<ExerciseResult[]> {
  const { projectDir, exercisesDir } = options;
  const results: ExerciseResult[] = [];
  const runnable: ExerciseResult[] = [];
  const seen = new Map<string, ExerciseResult[]>();

  for (const section of subdirs(exercisesDir).filter((n) => /^\d{2}-/.test(n))) {
    for (const id of subdirs(join(exercisesDir, section))) {
      const result: ExerciseResult = { id, section, ok: true, problems: [] };
      results.push(result);
      seen.set(id, [...(seen.get(id) ?? []), result]);
      validateStructure(join(exercisesDir, section, id), section, result);
      if (!SECTIONS.includes(section)) {
        result.problems.push(
          `Unknown section folder "${section}": use one of the 21 course sections (see tools/sections.ts).`,
        );
      }
      if (result.problems.length === 0) runnable.push(result);
    }
  }

  for (const [id, group] of seen) {
    if (group.length > 1) {
      for (const result of group) {
        result.problems.push(
          `Duplicate exercise id "${id}" (also in ${group
            .filter((r) => r !== result)
            .map((r) => r.section)
            .join(', ')}): ids are unique across the course.`,
        );
      }
    }
  }

  const wanted = options.sections;
  const selected = (r: ExerciseResult) =>
    !wanted || wanted.some((s) => r.section === s || r.section.startsWith(`${s}-`));
  const toRun = runnable.filter((r) => r.problems.length === 0 && selected(r));
  if (toRun.length > 0) {
    const starters = await runVariant('starter', toRun, options);
    const solutions = await runVariant('solution', toRun, options);
    for (const result of toRun) {
      const key = `${result.section}/${result.id}`;
      const starter = starters.get(key);
      const solution = solutions.get(key);
      if (!solution || solution.files === 0) {
        result.problems.push('No test results with the solution applied.');
      } else if (solution.failedFiles > 0) {
        result.problems.push(
          `The solution fails its tests: ${solution.firstFailure}`,
        );
      }
      if (!starter || starter.files === 0) {
        result.problems.push('No test results with the starter files.');
      } else if (starter.failedFiles === 0) {
        result.problems.push(
          'The starter passes its tests; it must fail.',
        );
      }
    }
  }

  for (const result of results) result.ok = result.problems.length === 0;
  return results.filter(selected);
}

function validateStructure(dir: string, section: string, result: ExerciseResult): void {
  const solutionDir = join(dir, 'solution');
  const entries = filesUnder(dir).filter(
    (f) => !f.split(sep).includes('solution'),
  );
  if (!entries.some((f) => f.endsWith('.spec.ts'))) {
    result.problems.push('No *.spec.ts file found.');
  }
  if (!existsSync(solutionDir) || filesUnder(solutionDir).length === 0) {
    result.problems.push('Missing solution/ folder (or it is empty).');
    return;
  }
  if (tierOf(section) !== 'scaffold') {
    for (const file of entries) {
      if (file.endsWith('.ts') && !file.endsWith('.spec.ts')) {
        result.problems.push(
          `${file} is starter code, but exercises in ${section} ship tests only: move it into solution/.`,
        );
      }
    }
    return;
  }
  for (const file of filesUnder(solutionDir)) {
    if (!existsSync(join(dir, file))) {
      result.problems.push(
        `solution/${file} has no starter counterpart: solution/ keeps only the files the learner edits, with the same relative names.`,
      );
    }
  }
}

async function runVariant(
  variant: Variant,
  exercises: ExerciseResult[],
  { projectDir, exercisesDir }: CheckOptions,
): Promise<Map<string, Outcome>> {
  const tmp = realpathSync(mkdtempSync(join(tmpdir(), `check-${variant}-`)));
  try {
    for (const file of ['package.json', 'tsconfig.json', 'vitest.config.ts']) {
      cpSync(join(projectDir, file), join(tmp, file));
    }
    symlinkSync(join(projectDir, 'node_modules'), join(tmp, 'node_modules'), 'dir');

    // Section packages: each section may declare extra dependencies in its own
    // package.json, and npm may install some of them in <section>/node_modules.
    for (const section of new Set(exercises.map((e) => e.section))) {
      mkdirSync(join(tmp, section), { recursive: true });
      const manifest = join(exercisesDir, section, 'package.json');
      if (existsSync(manifest)) cpSync(manifest, join(tmp, section, 'package.json'));
      const modules = join(exercisesDir, section, 'node_modules');
      if (existsSync(modules)) symlinkSync(modules, join(tmp, section, 'node_modules'), 'dir');
    }

    for (const { section, id } of exercises) {
      const from = join(exercisesDir, section, id);
      const to = join(tmp, section, id);
      mkdirSync(to, { recursive: true });
      cpSync(from, to, {
        recursive: true,
        filter: (src) => relative(from, src) !== 'solution',
      });
      if (variant === 'solution') {
        cpSync(join(from, 'solution'), to, { recursive: true });
      }
    }

    const report = join(tmp, 'report.json');
    await runVitest(projectDir, tmp, report);
    return parseReport(report, tmp);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function runVitest(projectDir: string, cwd: string, outputFile: string): Promise<void> {
  const bin = join(projectDir, 'node_modules', 'vitest', 'vitest.mjs');
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [bin, 'run', '--reporter=json', `--outputFile=${outputFile}`],
      { cwd, stdio: ['ignore', 'ignore', 'pipe'] },
    );
    let stderr = '';
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', reject);
    // Vitest exits non-zero when tests fail; only a missing report is an error.
    child.on('close', () => {
      if (existsSync(outputFile)) resolve();
      else reject(new Error(`Vitest produced no report.\n${stderr}`));
    });
  });
}

function parseReport(file: string, root: string): Map<string, Outcome> {
  const report = JSON.parse(readFileSync(file, 'utf8')) as {
    testResults: {
      name: string;
      status: string;
      message?: string;
      assertionResults: { status: string; failureMessages?: string[] }[];
    }[];
  };
  const outcomes = new Map<string, Outcome>();
  for (const file of report.testResults) {
    const [section, id] = relative(root, file.name).split(sep);
    if (!section || !id) continue;
    const key = `${section}/${id}`;
    const outcome = outcomes.get(key) ?? { files: 0, failedFiles: 0, firstFailure: '' };
    outcome.files += 1;
    if (file.status !== 'passed') {
      outcome.failedFiles += 1;
      if (!outcome.firstFailure) {
        const failed = file.assertionResults.find((a) => a.status === 'failed');
        const text = failed?.failureMessages?.[0] ?? file.message ?? 'unknown failure';
        outcome.firstFailure = text.split('\n')[0]!.trim();
      }
    }
    outcomes.set(key, outcome);
  }
  return outcomes;
}
