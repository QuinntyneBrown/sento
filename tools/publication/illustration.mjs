import { createHash } from 'node:crypto';

const present = value => typeof value === 'string' && value.trim().length > 0;
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// The publisher supplies the trusted grant separately from the candidate.
// Each entry covers one channel, one transformation and one exact SVG.
export function checkRendition(grant, { id, channel, edit, sha256 }) {
  const block = reason => ({ approved: false, id, reason });
  if (!grant || grant.id !== id ||
      ![id, grant.creator, grant.source, grant.notice, grant.license, grant.title].every(present) ||
      !Array.isArray(grant.renditions)) return block('Evidence missing');
  if (grant.placement !== 'figcaption') return block('Unsupported credit placement');
  const distribution = grant.renditions.filter(item => present(channel) && item?.channel === channel);
  if (!distribution.length) return block('Distribution outside approval');
  const versions = distribution.filter(item => present(edit) && item.edit === edit);
  if (!versions.length) return block('Adaptation outside approval');
  const match = versions.find(item => item.sha256 === sha256);
  if (!match) return block('File outside approval');
  if (!present(match.credit) || !present(match.description) || match.credit !== grant.credit) {
    return block('Credit mismatch');
  }
  return { approved: true, id, match };
}

export function reviewIllustration(grant, candidate, { imagePath, lesson } = {}) {
  const bytes = Buffer.from(candidate.svg);
  const digest = createHash('sha256').update(bytes).digest('hex');
  const result = checkRendition(grant, { ...candidate, sha256: digest });
  if (!result.approved) return result;
  const { id, match } = result;
  const [title, creator, license, credit, notice] =
    [grant.title, grant.creator, grant.license, match.credit, grant.notice].map(escape);
  const source = imagePath ?? 'data:image/svg+xml;base64,' + bytes.toString('base64');
  return {
    approved: true, id, digest,
    figure: `<figure class="lesson-art">
      <img class="art" alt="${title}" src="${escape(source)}">
      <figcaption>${credit} <a href="/credits">Media credits</a></figcaption>
    </figure>`,
    credits: `<h1>Media credits</h1><article class="panel stack">
      ${lesson ? `<h2>${escape(lesson)}</h2>` : ''}
      <dl><dt>Illustration</dt><dd>${title} · ${creator}</dd>
      <dt>Permission</dt><dd>${license} · ${escape(match.description)}</dd></dl>
      <details><summary>${license} license</summary>${notice.trim().split(/\n{2,}/).map(text => `<p>${text}</p>`).join('\n')}</details>
      <a href="/lesson/body-cues">Back to article</a>
    </article>`
  };
}
