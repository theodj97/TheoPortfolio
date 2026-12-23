/**
 * Excerpts from Theo's own repositories and opencode configuration, in their own words.
 * Some are shortened to fit; nothing is reworded.
 * They stay in English in every locale because that is how the files are written.
 */

/** CleanWebApiTemplate/AGENTS.md, the lead sentence of each non-negotiable. */
export const rules = [
  'Layers point inward.',
  'Native AOT is a gate.',
  'Explicit registration.',
  'Business outcomes are Result<T> with a typed Error.',
  'SQL is parameterised and identifier-allow-listed.',
  'The owner comes from the token, never from the body.',
  'Every secret comes from OpenBao in every mode.',
  'Every change ships the right tests.',
  'Every endpoint ships a local Swagger example.',
  'A change is done when the gates are green.',
];

/** CleanWebApiTemplate/AGENTS.md, "Where code goes". */
export const layers = [
  { path: 'Domain/{Feature}/', holds: 'entity, enum, constraints' },
  { path: 'Application/{Feature}/', holds: 'port, DTO, filter, projection, sort catalog' },
  { path: 'Application/{Feature}/{Verb}/', holds: 'input, validator, handler' },
  { path: 'Infrastructure/{Feature}/', holds: 'repository, table, sort-column map' },
  { path: 'Api/{Feature}/', holds: 'module, routes, endpoints, requests, responses' },
];

/** ~/.config/opencode/opencode.json, permissions. */
export const denied = ['git add *', 'git commit *', 'git push *'];

/** CleanWebApiTemplate/.opencode/agents/reviewer.md */
export const reviewer = [
  'mode: subagent',
  'permissions:',
  '  - action: edit',
  '    effect: deny',
  '  - action: shell',
  '    effect: deny',
  '',
  'Report findings in severity order:',
  'blockers, major, minor. Each finding cites',
  'file:line, the rule it breaks and a one-line fix.',
];

/** CleanWebApiTemplate/.opencode/commands/verify.md */
export const gates = ['build', 'AOT publish', 'test', 'verify', 'coverage'];

/** CleanWebApiSkill/evals/evals.json: prompt 1 (first sentence) and expectations per prompt. */
export const evalPrompt = 'Add a Project feature with create, get by id and filter.';
export const expectations = [16, 9, 10, 8, 8, 9];
