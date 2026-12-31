import { mulberry32 } from "./util.js";

const Z_95 = 1.959963984540054;

/** Wilson score interval for a binomial proportion. */
export function wilson(successes: number, n: number, z = Z_95): [number, number] | null {
  if (n <= 0) return null;
  const p = successes / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denom;
  return [Math.max(0, center - half), Math.min(1, center + half)];
}

export interface DiffCI {
  diff: number;
  lower: number;
  upper: number;
}

/**
 * Newcombe (1998) method 10 hybrid score interval for the difference of two
 * paired proportions. Inputs are the paired 2x2 counts:
 *   a = both pass, b = with-skill only pass, c = without-skill only pass,
 *   d = both fail.
 */
export function pairedPassDiffCI(a: number, b: number, c: number, d: number): DiffCI | null {
  const n = a + b + c + d;
  if (n <= 0) return null;
  const withPass = a + b;
  const withoutPass = a + c;
  const p1 = withPass / n;
  const p2 = withoutPass / n;
  const i1 = wilson(withPass, n);
  const i2 = wilson(withoutPass, n);
  if (!i1 || !i2) return null;
  const [l1, u1] = i1;
  const [l2, u2] = i2;
  const denom = Math.sqrt((a + b) * (c + d) * (a + c) * (b + d));
  const r = denom === 0 ? 0 : (a * d - b * c) / denom;
  const diff = p1 - p2;
  const lowerTerm = (p1 - l1) ** 2 + (u2 - p2) ** 2 - 2 * r * (p1 - l1) * (u2 - p2);
  const upperTerm = (u1 - p1) ** 2 + (p2 - l2) ** 2 - 2 * r * (u1 - p1) * (p2 - l2);
  const lower = diff - Math.sqrt(Math.max(0, lowerTerm));
  const upper = diff + Math.sqrt(Math.max(0, upperTerm));
  return {
    diff,
    lower: Math.max(-1, lower),
    upper: Math.min(1, upper),
  };
}

/** Paired bootstrap CI for the mean of paired differences. */
export function pairedBootstrapCI(diffs: number[], seed = 42, samples = 2000): DiffCI | null {
  const xs = diffs.filter((v) => Number.isFinite(v));
  if (xs.length === 0) return null;
  const n = xs.length;
  const observed = xs.reduce((s, v) => s + v, 0) / n;
  if (n === 1) return { diff: observed, lower: observed, upper: observed };
  const rng = mulberry32(seed);
  const means: number[] = [];
  for (let s = 0; s < samples; s++) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      sum += xs[Math.floor(rng() * n)];
    }
    means.push(sum / n);
  }
  means.sort((x, y) => x - y);
  const q = (p: number) => {
    const idx = (means.length - 1) * p;
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    const frac = idx - lo;
    return means[lo] * (1 - frac) + means[hi] * frac;
  };
  return { diff: observed, lower: q(0.025), upper: q(0.975) };
}
