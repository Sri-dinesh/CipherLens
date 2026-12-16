// Exact BigInt Number Theory Helpers for Unit 3 and Unit 4 algorithms

export function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export interface ExtEuclidRow {
  step: number;
  q: bigint;
  r1: bigint;
  r2: bigint;
  r: bigint;
  s1: bigint;
  s2: bigint;
  s: bigint;
  t1: bigint;
  t2: bigint;
  t: bigint;
}

export function extendedEuclidTrace(a: bigint, b: bigint): {
  gcd: bigint;
  s: bigint;
  t: bigint;
  rows: ExtEuclidRow[];
} {
  let r1 = a;
  let r2 = b;
  let s1 = 1n;
  let s2 = 0n;
  let t1 = 0n;
  let t2 = 1n;
  const rows: ExtEuclidRow[] = [];
  let step = 1;

  while (r2 !== 0n) {
    const q = r1 / r2;
    const r = r1 % r2;
    const s = s1 - q * s2;
    const t = t1 - q * t2;
    rows.push({ step, q, r1, r2, r, s1, s2, s, t1, t2, t });
    r1 = r2;
    r2 = r;
    s1 = s2;
    s2 = s;
    t1 = t2;
    t2 = t;
    step++;
  }

  return { gcd: r1, s: s1, t: t1, rows };
}

export function modBig(a: bigint, m: bigint): bigint {
  return ((a % m) + m) % m;
}

export function modInverseBig(a: bigint, m: bigint): bigint | null {
  if (m <= 1n) return null;
  const { gcd, s } = extendedEuclidTrace(modBig(a, m), m);
  if (gcd !== 1n) return null;
  return modBig(s, m);
}

export interface ModPowStep {
  bitIndex: number;
  bit: string;
  baseBefore: bigint;
  resultBefore: bigint;
  resultAfter: bigint;
  baseAfter: bigint;
  multiplied: boolean;
}

export function modPowTrace(base: bigint, exp: bigint, modVal: bigint): {
  result: bigint;
  steps: ModPowStep[];
} {
  let result = 1n;
  let b = modBig(base, modVal);
  let e = exp;
  const steps: ModPowStep[] = [];
  let bitIndex = 0;

  if (e === 0n) {
    return { result: 1n % modVal, steps };
  }

  while (e > 0n) {
    const bit = (e & 1n) === 1n ? '1' : '0';
    const resultBefore = result;
    const baseBefore = b;
    let multiplied = false;
    if (bit === '1') {
      result = (result * b) % modVal;
      multiplied = true;
    }
    const resultAfter = result;
    e >>= 1n;
    const nextB = e > 0n ? (b * b) % modVal : b;
    steps.push({
      bitIndex,
      bit,
      baseBefore,
      resultBefore,
      resultAfter,
      baseAfter: nextB,
      multiplied,
    });
    b = nextB;
    bitIndex++;
  }

  return { result, steps };
}

export function isPrimeDeterministic(n: bigint): boolean {
  if (n < 2n) return false;
  if (n === 2n || n === 3n) return true;
  if (n % 2n === 0n || n % 3n === 0n) return false;
  for (let i = 5n; i * i <= n; i += 6n) {
    if (n % i === 0n || n % (i + 2n) === 0n) return false;
  }
  return true;
}

export function primeFactorize(n: bigint): { prime: bigint; power: number }[] {
  let rem = n;
  const factors: { prime: bigint; power: number }[] = [];
  for (let d = 2n; d * d <= rem; d += d === 2n ? 1n : 2n) {
    if (rem % d === 0n) {
      let count = 0;
      while (rem % d === 0n) {
        rem /= d;
        count++;
      }
      factors.push({ prime: d, power: count });
    }
  }
  if (rem > 1n) {
    factors.push({ prime: rem, power: 1 });
  }
  return factors;
}

export function eulerPhi(n: bigint): { phi: bigint; factors: { prime: bigint; power: number }[] } {
  const factors = primeFactorize(n);
  let phi = n;
  for (const f of factors) {
    phi = (phi / f.prime) * (f.prime - 1n);
  }
  return { phi, factors };
}
