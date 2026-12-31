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

export function readSummary(samples) {
  const failures = samples.filter(s => s.ok !== true).length;
  const p95 = rank(samples.map(s => s.ms), .95);
  return {
    attempts: samples.length, failures, p95,
    passed: samples.length === 30000 && failures < 300 && p95 < 500 &&
      samples.every(s => Number.isFinite(s.ms) && s.ms >= 0),
  };
}
