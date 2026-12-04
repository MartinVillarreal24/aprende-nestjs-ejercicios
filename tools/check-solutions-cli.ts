import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSolutions } from './check-solutions.ts';

const projectDir = join(dirname(fileURLToPath(import.meta.url)), '..');
// Optional arguments limit the run to some sections: `npm run check:solutions -- 08 09-seguridad`.
const sections = process.argv.slice(2);
const results = await checkSolutions({
  projectDir,
  exercisesDir: projectDir,
  sections: sections.length > 0 ? sections : undefined,
});

for (const r of results) {
  console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.section}/${r.id}`);
  for (const problem of r.problems) console.log(`       - ${problem}`);
}
const broken = results.filter((r) => !r.ok);
console.log(
  `\n${results.length - broken.length}/${results.length} exercises verified` +
    (broken.length ? `; broken: ${broken.map((r) => r.id).join(', ')}` : ''),
);
if (results.length === 0) {
  console.error('No exercises found.');
  process.exit(1);
}
process.exit(broken.length > 0 ? 1 : 0);
