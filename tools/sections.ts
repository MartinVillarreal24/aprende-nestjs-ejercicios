// The 21 course sections, in order. An exercise lives in
// `<NN>-<slug>/<exercise-id>/`; the site relies on these exact folder names.
export const SECTIONS: readonly string[] = [
  '01-primeros-pasos',
  '02-controladores',
  '03-providers-y-modulos',
  '04-ciclo-de-una-peticion',
  '05-inyeccion-a-fondo',
  '06-testing',
  '07-configuracion-y-aplicacion',
  '08-datos',
  '09-seguridad',
  '10-http',
  '11-segundo-plano',
  '12-openapi',
  '13-graphql-basico',
  '14-graphql-avanzado',
  '15-websockets',
  '16-microservicios',
  '17-confiabilidad',
  '18-observabilidad',
  '19-ia-y-mcp',
  '20-arquitectura-y-herramientas',
  '21-produccion-y-proyectos',
];

/**
 * How much starter code an exercise ships, by section number. Keep in step with
 * `exerciseTier` in the site's src/lib/course/exercises.ts.
 * - scaffold (01-06): starter files with gaps plus the tests.
 * - tests-only (07-20): only the tests (and data files they read); the learner
 *   creates every file the tests import.
 * - from-scratch (21): like tests-only, and the tests check HTTP behavior only.
 */
export type ExerciseTier = 'scaffold' | 'tests-only' | 'from-scratch';

export function tierOf(section: string): ExerciseTier {
  const n = Number(section.slice(0, 2));
  if (n <= 6) return 'scaffold';
  return n <= 20 ? 'tests-only' : 'from-scratch';
}
