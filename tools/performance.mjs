const budgets = {
  lcp: [30, .75, 2500],
  cls: [30, .75, .1],
  interaction: [100, .95, 300],
  bytes: [1, 1, 1024 ** 2],
  video: [1, 1, 0],
};

export function rank(values, fraction) {
  return values.toSorted((a, b) => a - b)[Math.ceil(values.length * fraction) - 1];
}

export function accepts(metric, samples) {
  const [size, fraction, limit] = budgets[metric];
  return samples.length === size &&
    samples.every(value => Number.isFinite(value) && value >= 0 && (metric !== 'lcp' || value > 0)) &&
    rank(samples, fraction) <= limit;
}
