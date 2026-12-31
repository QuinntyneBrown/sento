import { createHash } from 'node:crypto';

// The operator documents allow only this static enhancement to their native forms.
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

const digest = createHash('sha256').update(refreshScript).digest('base64');
export const operatorLoadingPolicy = "script-src 'sha256-" + digest + "'";

export function operatorLoading(label, layout, placeholders) {
  return `<div class="stack" role="status" data-operator-loading hidden>${label}
    <div class="${layout}" aria-hidden="true">${'<div class="skeleton"></div>'.repeat(placeholders)}</div>
  </div><script>${refreshScript}</script>`;
}
