import { scriptPolicy } from './operator-page.mjs';

// This static enhancement is all the native forms need.
const refreshScript = `
const content = document.querySelector('[data-operator-content]');
const loading = document.querySelector('[data-operator-loading]');
document.querySelector('[data-operator-refresh]').addEventListener('submit', () => {
  content.hidden = true;
  loading.hidden = false;
});
addEventListener('pageshow', () => {
  loading.hidden = true;
  content.hidden = false;
});
`;

export const operatorLoadingPolicy = scriptPolicy(refreshScript);

export function operatorLoading(label, layout, placeholders) {
  return `<div class="stack" role="status" data-operator-loading hidden>${label}
    <div class="${layout}" aria-hidden="true">${'<div class="skeleton"></div>'.repeat(placeholders)}</div>
  </div><script>${refreshScript}</script>`;
}
