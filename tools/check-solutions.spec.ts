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
