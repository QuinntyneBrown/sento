// Acceptance Test — design-tokens
// Traces to: L2-019.1
// Description: Check shared tokens and dark theme exports.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const read = path => readFileSync('docs/' + path, 'utf8');

test('Mocks consume the shared component kit and theme contract', () => {
  expect(read('mocks/assets/ui.css')).toContain('../../design-system/assets/components.css');
  expect(read('mocks/assets/tokens.css').trim()).toBe('@import "../../design-system/tokens/tokens.css";');
  const css = read('design-system/assets/components.css');
  for (const state of ['hover','focus','active']) expect(css).toContain('data-state="' + state + '"');
});

test('Export includes Sento colors and a dark override for ink', () => {
  const css = read('design-system/tokens/tokens.css');
  expect(css).toContain('--ink:');
  const tokens = JSON.parse(read('design-system/tokens/tokens.json'));
  expect(tokens.ink.$type).toBe('color');
  const meta = tokens.ink.$extensions['com.agent-toolkit'];
  expect(meta.resolved ?? tokens.ink.$value).toBe('#000000');
  expect(meta.themes.dark.resolved ?? meta.themes.dark.$value).toBe('#ffffff');
});
