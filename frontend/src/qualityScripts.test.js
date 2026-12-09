import { scripts } from '../package.json';

/** Run 6f6690fd73bf48b6a55bfad98f84b62c, TASK-004, AC-004: checks script availability. */
test.each([
  'dev',
  'build',
  'preview',
  'lint',
  'test',
  'coverage',
  'accessibility',
  'audit',
  'sbom',
])('defines a nonempty npm script for %s', (scriptName) => {
  expect(scripts[scriptName]).toEqual(expect.stringMatching(/\S/));
});
