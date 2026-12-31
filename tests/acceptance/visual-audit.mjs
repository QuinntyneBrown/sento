// Acceptance Test — Rendered control audit
// Traces to: L2-019.1, L2-019.2, L2-019.4
// Description: Inspect accessible active surfaces, composited text, fields and focus.
import axe from 'axe-core';

export async function scan(page) {
  if (!await page.evaluate(() => !!window.axe)) await page.evaluate(axe.source);
  return page.evaluate(async () => {
    const { violations, incomplete } = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
    });
    const summarize = rows => rows.map(({ id, nodes }) => [id, nodes.map(node => node.target)]);
    return { violations: summarize(violations), review: summarize(incomplete) };
  });
}

export function measure() {
  const scope = document.querySelector('dialog[open]') || document.body;
  const small = [], contrast = [];
  const channels = value => value.match(/[\d.]+/g).map(Number);
  function over([r, g, b, alpha = 1], base) {
    return [r, g, b].map((channel, i) => channel * alpha + base[i] * (1 - alpha));
  }
  function background(el) {
    if (!el) return [255, 255, 255];
    const rgba = channels(getComputedStyle(el).backgroundColor);
    return rgba.length === 3 ? rgba : over(rgba, background(el.parentElement));
  }
  function luminance(rgb) {
    return rgb.reduce((sum, channel, i) => {
      const s = channel / 255;
      return sum + [0.2126, 0.7152, 0.0722][i] * (s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4);
    }, .05);
  }
  for (const el of scope.querySelectorAll('*')) {
    if (!el.checkVisibility() || el.matches('.skip:not(:focus)') || el.closest('[inert], svg')) continue;
    const style = getComputedStyle(el);
    const label = el.localName + '.' + el.className;
    const box = el.getBoundingClientRect();
    if (el.matches('input, textarea, button, summary, a[href]:not(figcaption a, p a)') &&
        (box.width < 24 || box.height < 24)) small.push([label, box.width, box.height]);
    function check(part, color, base, minimum) {
      const ratio = luminance(over(channels(color), base)) / luminance(base);
      if (Math.max(ratio, 1 / ratio) < minimum)
        contrast.push([label, part, color, base, Math.max(ratio, 1 / ratio).toFixed(2)]);
    }
    if (el.matches(':disabled')) continue;
    if (Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())) {
      const size = parseFloat(style.fontSize);
      check('text', style.color, background(el), size >= 24 || size >= 18.67 && style.fontWeight >= 700 ? 3 : 4.5);
    }
    if (el.matches('textarea, input[type=search]')) {
      check('placeholder', getComputedStyle(el, '::placeholder').color, background(el), 4.5);
      check('field', style.borderTopColor, background(el.parentElement), 3);
    }
    if (el.matches('input[type=checkbox]:not(:focus-visible)')) {
      check('box', style.outlineColor, background(el.parentElement), 3);
    }
    if (el.matches('button.outline')) {
      check('border', style.borderTopColor, background(el), 3);
    }
    if (el.matches(':focus-visible')) check('focus', style.outlineColor, background(el.parentElement), 3);
  }
  return { small, contrast };
}
