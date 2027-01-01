// Store a picture so a browser shows its exact colours at the size the clip is built for.
//
// Eight-bit 4:2:0 video can't hold every colour in the drawing, and it halves the
// colour detail. So the clip stores each sharp pixel as a two by two block, which
// keeps its own colour. Shown at a quarter of the stored size, each screen pixel is
// the average of four sharp pixels. Their stored values are chosen to average to the
// drawn colour.

// Chromium's full-range BT.709 conversion.
const clamp = n => n < 0 ? 0 : n > 255 ? 255 : n;
function decode(y, u, v, out, at) {
  const light = (y * 257 * 16320) >> 16;
  u -= 128; v -= 128;
  out[at] = clamp((light + 101 * v + 32) >> 6);
  out[at + 1] = clamp((light - 12 * u - 30 * v + 32) >> 6);
  out[at + 2] = clamp((light + 119 * u + 32) >> 6);
}

// Chromium rounds a half up.
const averages = (sum, drawn, at) => sum.every((n, c) => (n + 2) >> 2 === drawn[at + c]);

const orders = [0, 1, 2, 3].flatMap(a => [0, 1, 2, 3].flatMap(b => [0, 1, 2, 3].filter(c =>
  new Set([a, b, c]).size === 3).map(c => [a, b, c, 6 - a - b - c])));

// List sets of four stored colours near the sharp ones, best first. A good set averages
// to the drawn colour, and no stored colour is more than one level from its sharp one.
// A moving picture takes the first set, because its errors pass in a frame.
function solve(drawn, sharp, moving) {
  const want = Float64Array.from(sharp);
  for (let pass = 0; pass < 60; pass++) for (let c = 0; c < 3; c++) {
    const shift = drawn[c] - (want[c] + want[3 + c] + want[6 + c] + want[9 + c]) / 4;
    if (Math.abs(shift) < 1e-6) continue;
    for (let j = 0; j < 4; j++) want[j * 3 + c] = clamp(want[j * 3 + c] + shift);
  }
  const found = new Map();
  const rgb = [0, 0, 0];
  for (const weight of moving ? [4] : [1, 2, 4, 9, 20]) for (const limit of moving ? [1.01] : [1.01, 9]) for (const order of moving ? orders.slice(0, 1) : orders) {
    const stored = new Uint8Array(12), error = [0, 0, 0];
    let cost = 0, far = 0;
    for (const j of order) {
      const r = want[j * 3], g = want[j * 3 + 1], b = want[j * 3 + 2];
      const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const base = [light, (b - light) / 1.8556 + 128, (r - light) / 1.5748 + 128].map(Math.round);
      let pick = Infinity, chosen, left;
      for (let dy = -2; dy < 3; dy++) for (let du = -2; du < 3; du++) for (let dv = -2; dv < 3; dv++) {
        const y = clamp(base[0] + dy), u = clamp(base[1] + du), v = clamp(base[2] + dv);
        decode(y, u, v, rgb, 0);
        const off = [rgb[0] - r, rgb[1] - g, rgb[2] - b];
        let score = 0;
        for (let c = 0; c < 3; c++) {
          score += weight * (off[c] + error[c]) ** 2 + off[c] ** 2;
          if (Math.abs(off[c]) > limit) score += 1000 * weight;
        }
        if (score < pick) { pick = score; chosen = [y, u, v]; left = off; }
      }
      stored.set(chosen, j * 3);
      for (let c = 0; c < 3; c++) {
        error[c] += left[c]; cost += left[c] ** 2;
        far = Math.max(far, Math.abs(left[c]));
      }
    }
    const miss = Math.max(...error.map(Math.abs));
    found.set(stored.join(), [1000 * (miss > 1.01) * miss + 100 * (far > 1.01) + 20 * miss + cost, stored]);
  }
  const best = [...found.values()].sort((a, b) => a[0] - b[0]).map(([, stored]) => stored);
  if (moving) return best;
  // Small changes that keep the average give settle more to choose from.
  const near = [];
  for (const stored of best.slice(0, 4)) for (let k = 0; k < 24; k++) {
    const changed = stored.slice();
    changed[k >> 1] = clamp(changed[k >> 1] + (k & 1 ? 1 : -1));
    const sum = [0, 0, 0];
    for (let j = 0; j < 12; j += 3) {
      decode(changed[j], changed[j + 1], changed[j + 2], rgb, 0);
      for (let c = 0; c < 3; c++) sum[c] += rgb[c];
    }
    if (!found.has(changed.join()) && averages(sum, drawn, 0)) near.push(changed);
  }
  return [...best, ...near];
}

const solved = new Map();
function choices(drawn, sharp, width, x, y, moving) {
  const four = new Uint8Array(15);
  four.set(drawn.subarray((y * width + x) * 3, (y * width + x) * 3 + 3), 12);
  for (let j = 0; j < 4; j++) {
    const from = ((y * 2 + (j >> 1)) * width * 2 + x * 2 + (j & 1)) * 3;
    four.set(sharp.subarray(from, from + 3), j * 3);
  }
  const key = Buffer.from(four).toString('latin1');
  let list = solved.get(key);
  if (!list) {
    solved.set(key, list = solve(four.subarray(12), four.subarray(0, 12), moving));
    list.next = 0;
  }
  return list;
}

// drawn is width by height RGB. sharp is the same picture at twice the size.
// swaps maps a pixel of the resting picture to the choice it uses in place of its colour's
// usual one. A moving picture has none.
export function pack(drawn, sharp, width, height, swaps) {
  const wide = width * 4, picture = Buffer.alloc(wide * height * 6);
  const u = wide * height * 4, v = u + wide * height;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const list = choices(drawn, sharp, width, x, y, !swaps);
    const stored = list[(swaps?.get(y * width + x) ?? list.next) % list.length];
    for (let j = 0; j < 4; j++) {
      const row = y * 2 + (j >> 1), column = x * 2 + (j & 1);
      for (const line of [0, wide]) picture.fill(stored[j * 3], row * 2 * wide + line + column * 2, row * 2 * wide + line + column * 2 + 2);
      picture[u + row * wide / 2 + column] = stored[j * 3 + 1];
      picture[v + row * wide / 2 + column] = stored[j * 3 + 2];
    }
  }
  return picture;
}

// List the pixels whose average won't round to the drawn colour.
export function misses(decoded, drawn, width, height) {
  const wide = width * 4, u = wide * height * 4, v = u + wide * height, rgb = [0, 0, 0], found = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sum = [0, 0, 0];
    for (const dy of [1, 2]) for (const dx of [1, 2]) {
      const chroma = (y * 2 + (dy >> 1)) * wide / 2 + x * 2 + (dx >> 1);
      decode(decoded[(y * 4 + dy) * wide + x * 4 + dx], decoded[u + chroma], decoded[v + chroma], rgb, 0);
      for (let c = 0; c < 3; c++) sum[c] += rgb[c];
    }
    if (!averages(sum, drawn, (y * width + x) * 3)) found.push(y * width + x);
  }
  return found;
}

// Encoding moves a few stored values by one. Choose others until each pixel survives it.
// The last call to encode is the one that succeeded.
export function settle(encode, drawn, sharp, width, height) {
  const swaps = new Map();
  let fewest = Infinity;
  for (let round = 0; round < 120 && fewest; round++) {
    const wrong = misses(encode(pack(drawn, sharp, width, height, swaps)), drawn, width, height);
    fewest = wrong.length;
    const lists = new Map();
    for (const at of wrong) {
      const list = choices(drawn, sharp, width, at % width, Math.floor(at / width));
      lists.set(list, [...lists.get(list) ?? [], at]);
    }
    for (const [list, places] of lists) {
      // A large flat area changes as one, so its pattern stays even.
      if (places.length > 100 && list.next < list.length - 1) list.next++;
      else for (const at of places) {
        // The last few are freed by changing a neighbour in the same encoded block.
        const spot = wrong.length < 9 && round % 2 ? at + (round % 4 === 1 ? 1 : -1) : at;
        swaps.set(spot, (swaps.get(spot) ?? 0) + 1 + at % 3);
      }
    }
  }
  if (fewest) throw Error(fewest + ' pixels miss the drawn colour');
}
