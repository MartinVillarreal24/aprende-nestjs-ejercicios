import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkSolutions, type ExerciseResult } from './check-solutions.ts';

const projectDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const fixture = (name: string) =>
  join(projectDir, 'tools', 'fixtures', name);

const run = (name: string) =>
  checkSolutions({ projectDir, exercisesDir: fixture(name) });
const byId = (results: ExerciseResult[], id: string) =>
  results.find((r) => r.id === id)!;

describe('checkSolutions', () => {
  it('accepts an exercise whose solution passes and whose starter fails', async () => {
    const results = await run('good');
    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({
      id: 'suma',
      section: '01-primeros-pasos',
      ok: true,
      problems: [],
    });
  });

  it('checks only the sections it is given, by folder name or number', async () => {
    const all = await run('mixed');
    const sections = [...new Set(all.map((r) => r.section))];
    expect(sections.length).toBeGreaterThan(1);
    const [first] = sections;
    const byName = await checkSolutions({ projectDir, exercisesDir: fixture('mixed'), sections: [first!] });
    expect(byName.length).toBeGreaterThan(0);
    expect(byName.every((r) => r.section === first)).toBe(true);
    const byNumber = await checkSolutions({ projectDir, exercisesDir: fixture('mixed'), sections: [first!.slice(0, 2)] });
    expect(byNumber.map((r) => r.id)).toEqual(byName.map((r) => r.id));
  });

  it('reports an exercise whose solution does not pass its tests', async () => {
    const [result] = await run('solution-fails');
    expect(result!.ok).toBe(false);
    expect(result!.problems.join('\n')).toMatch(/solution.*fail/i);
  });

  it('reports an exercise whose starter already passes', async () => {
    const [result] = await run('starter-passes');
    expect(result!.ok).toBe(false);
    expect(result!.problems.join('\n')).toMatch(/starter.*pass/i);
  });

  it('reports a solution file that has no starter counterpart', async () => {
    const [result] = await run('extra-solution-file');
    expect(result!.ok).toBe(false);
    expect(result!.problems.join('\n')).toContain('nuevo.ts');
  });

  it('accepts a tests-only exercise (sections 07-21): spec and data files, the whole code in solution/', async () => {
    const [result] = await run('tests-only-good');
    expect(result).toMatchObject({ id: 'suma', ok: true, problems: [] });
  });

  it('reports starter code in a tests-only exercise', async () => {
    const [result] = await run('tests-only-with-starter');
    expect(result!.ok).toBe(false);
    expect(result!.problems.join('\n')).toMatch(/add\.ts.*tests only/i);
  });

  it('reports an exercise without a solution folder', async () => {
    const [result] = await run('no-solution');
    expect(result!.ok).toBe(false);
    expect(result!.problems.join('\n')).toMatch(/solution\//);
  });

  it('reports exercise ids repeated across sections', async () => {
    const results = await run('duplicate-id');
    expect(results).toHaveLength(2);
    for (const r of results) {
      expect(r.ok).toBe(false);
      expect(r.problems.join('\n')).toMatch(/duplicate/i);
    }
  });

  it('reports a section folder that is not in the course syllabus', async () => {
    const [result] = await run('unknown-section');
    expect(result!.ok).toBe(false);
    expect(result!.problems.join('\n')).toMatch(/section/i);
  });

  it('names the broken exercise and leaves the good one alone', async () => {
    const results = await run('mixed');
    expect(byId(results, 'ok').ok).toBe(true);
    expect(byId(results, 'roto').ok).toBe(false);
  });

  it('does not modify the exercises folder', async () => {
    const { readdirSync, readFileSync } = await import('node:fs');
    const file = join(
      fixture('good'),
      '01-primeros-pasos',
      'suma',
      'add.ts',
    );
    const before = readFileSync(file, 'utf8');
    await run('good');
    expect(readFileSync(file, 'utf8')).toBe(before);
    expect(readdirSync(join(fixture('good'), '01-primeros-pasos', 'suma')).sort()).toEqual(
      ['add.spec.ts', 'add.ts', 'solution'],
    );
  });
});

describe('checkSolutions with section dependencies', () => {
  it('resolves a dependency installed only inside the section folder', async () => {
    const { cpSync, mkdirSync, mkdtempSync, writeFileSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const dir = mkdtempSync(join(tmpdir(), 'section-dep-'));
    cpSync(fixture('good'), dir, { recursive: true });
    const section = join(dir, '01-primeros-pasos');
    const pkg = join(section, 'node_modules', 'section-only');
    mkdirSync(pkg, { recursive: true });
    writeFileSync(join(pkg, 'package.json'), '{"name":"section-only","type":"module","main":"index.js"}');
    writeFileSync(join(pkg, 'index.js'), 'export const bonus = 0;\n');
    writeFileSync(
      join(section, 'package.json'),
      '{"name":"@aprende-nestjs/01-primeros-pasos","private":true,"type":"module","dependencies":{"section-only":"1.0.0"}}',
    );
    const exercise = join(section, 'suma');
    writeFileSync(
      join(exercise, 'solution', 'add.ts'),
      "import { bonus } from 'section-only';\nexport function add(a: number, b: number): number {\n  return a + b + bonus;\n}\n",
    );
    const results = await checkSolutions({ projectDir, exercisesDir: dir });
    expect(results[0]).toMatchObject({ ok: true, problems: [] });
  });
});
