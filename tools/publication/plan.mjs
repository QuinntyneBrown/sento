import { readFileSync } from 'node:fs';

const read = file => readFileSync(file, 'utf8');

export function readPlan() {
  const rows = [];
  for (const line of read('docs/issues/implementation-plan.md').split('\n')) {
    if (!line.includes('`docs/issues/')) continue;
    const [, order, link, , , dependencies] = line.split('|').map(cell => cell.trim());
    const file = link.slice(1, -1);
    const [, id] = file.match(/^docs\/issues\/(\d{3})-[\w-]+\.md$/);
    const deps = dependencies === 'None' ? [] : dependencies.split(', ');
    if (+order !== rows.length + 1 || rows.some(row => row.id === id) ||
        deps.some(dep => !rows.some(row => row.id === dep))) throw Error('Invalid order or dependency at ' + id);
    const issue = read(file);
    const criteria = issue.split(/^### (?=L2-)/m).slice(1).map(section => {
      const code = section.split('\n')[0].trim();
      const command = section.match(/npx playwright test (tests\/acceptance\/[\w-]+\.spec\.mjs) -g '(L2-\d{3}\.\d+)'/);
      if (command?.[2] !== code) throw Error('Check acceptance mapping in ' + file);
      return { code, file: command[1] };
    });
    if (!criteria.length) throw Error('Missing criteria in ' + file);
    rows.push({ id, file, deps, criteria, browser: !/^Non-browser scope/m.test(issue),
      scope: issue.match(/^Non-browser scope — (.+)/m)?.[1],
      checked: /^- \[x\] 7\./m.test(issue) });
  }
  if (rows.length !== 41) throw Error('Expected 41 planned slices');
  return rows;
}
