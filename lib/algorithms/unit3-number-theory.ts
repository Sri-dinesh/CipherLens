import {
  eulerPhi,
  extendedEuclidTrace,
  gcdBig,
  isPrimeDeterministic,
  modBig,
  modInverseBig,
  modPowTrace,
} from './number-helpers';
import { AlgorithmSpec, ExecutionStep } from './types';

const NT_LEGEND = [
  { colorClass: 'bg-sky-600 text-white', symbol: 'ACTIVE', label: 'Current step computation' },
  { colorClass: 'bg-amber-500 text-white', symbol: 'PRIVATE', label: 'Secret / private exponent or parameter' },
  { colorClass: 'bg-emerald-600 text-white', symbol: 'VERIFIED', label: 'Final result / verified identity' },
];

function parseBigIntField(raw: string | undefined): bigint | null {
  const s = (raw || '').trim();
  if (!/^-?\d+$/.test(s)) return null;
  try {
    return BigInt(s);
  } catch {
    return null;
  }
}

// 1. EUCLIDEAN ALGORITHM
export const euclideanAlgorithmSpec: AlgorithmSpec = {
  slug: 'euclidean-algorithm',
  name: 'Euclidean Algorithm',
  unitId: 'unit-3',
  unitTitle: 'Unit 3: Number Theory and Public-Key Cryptography',
  category: 'Number Theory',
  order: 1,
  purpose: 'Computes the Greatest Common Divisor gcd(a, b) via repeated integer division and remainders.',
  fields: [
    { key: 'a', label: 'Integer a (≥ 1)', type: 'text', placeholder: '252' },
    { key: 'b', label: 'Integer b (≥ 1)', type: 'text', placeholder: '105' },
  ],
  defaultInputs: { a: '48', b: '18' },
  presets: [
    { name: 'Simple gcd(48, 18) → 6', description: '3 clean division steps by hand', values: { a: '48', b: '18' } },
    { name: 'gcd(252, 105) → 21', description: 'Classic textbook example', values: { a: '252', b: '105' } },
    { name: 'Coprime Pair (31, 17)', description: 'Proves gcd = 1 (multiplicative inverse exists)', values: { a: '31', b: '17' } },
    { name: 'Large BigInt Pair', description: 'Exact 64-bit BigInt division', values: { a: '9876543210123', b: '123456789012' } },
  ],
  generateExample: () => ({ a: '1970', b: '1066' }),
  legend: NT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const a = parseBigIntField(inputs.a);
    const b = parseBigIntField(inputs.b);
    if (a === null || a <= 0n || a > 10n ** 30n) errors.a = 'Enter a positive integer up to 30 digits.';
    if (b === null || b <= 0n || b > 10n ** 30n) errors.b = 'Enter a positive integer up to 30 digits.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    let r1 = parseBigIntField(inputs.a)!;
    let r2 = parseBigIntField(inputs.b)!;
    if (r1 < r2) {
      const tmp = r1;
      r1 = r2;
      r2 = tmp;
    }
    const startA = r1;
    const startB = r2;
    const rows: { cells: string[]; active?: boolean; result?: boolean }[] = [];
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'Initialization',
      operation: 'Order (r₁, r₂)',
      title: `Initialize r₁ = ${r1.toString()}, r₂ = ${r2.toString()}`,
      explanation: `Order inputs so r₁ ≥ r₂. By Euclid's lemma, gcd(r₁, r₂) = gcd(r₂, r₁ mod r₂).`,
      pseudocodeLine: 1,
      stateBefore: { a: inputs.a || '', b: inputs.b || '' },
      stateAfter: { r1: r1.toString(), r2: r2.toString() },
      activeInputs: { r1: r1.toString(), r2: r2.toString() },
      derivedValues: {},
      changedElements: ['init'],
      relations: [],
      auxiliary: [{ label: 'Invariant', value: `gcd(${startA}, ${startB}) = gcd(r₁, r₂)`, highlight: true }],
      visual: {
        kind: 'number-theory',
        variant: 'euclid',
        headers: ['Step', 'Quotient q', 'r₁', 'r₂', 'Remainder r = r₁ mod r₂'],
        rows: [],
        equation: `gcd(${startA}, ${startB})`,
      },
    });

    let stepNum = 1;
    while (r2 !== 0n) {
      const q = r1 / r2;
      const r = r1 % r2;
      rows.push({ cells: [String(stepNum), q.toString(), r1.toString(), r2.toString(), r.toString()], active: true });
      const snapshotRows = rows.map((row, idx) => ({ ...row, active: idx === rows.length - 1, result: r === 0n && idx === rows.length - 1 }));

      steps.push({
        index: steps.length,
        phase: `Division Step ${stepNum}`,
        operation: `${r1} ÷ ${r2}`,
        title: `${r1} = ${q} × ${r2} + ${r}`,
        explanation:
          r === 0n
            ? `Remainder is 0! Therefore, the last non-zero divisor r₂ = ${r2} is gcd(${startA}, ${startB}).`
            : `Dividing ${r1} by ${r2} gives quotient q=${q} and remainder r=${r}. Shift (r₁, r₂) ← (${r2}, ${r}).`,
        pseudocodeLine: [2, 3, 4],
        stateBefore: { r1: r1.toString(), r2: r2.toString() },
        stateAfter: { nextR1: r2.toString(), nextR2: r.toString() },
        activeInputs: { r1: r1.toString(), r2: r2.toString() },
        derivedValues: { q: q.toString(), r: r.toString() },
        changedElements: [`row-${stepNum}`],
        relations: [],
        auxiliary: [
          { label: 'Division Equation', value: `${r1} = ${q}·${r2} + ${r}`, highlight: true },
          ...(r === 0n ? [{ label: 'GCD Found', value: r2.toString(), highlight: true }] : []),
        ],
        visual: {
          kind: 'number-theory',
          variant: 'euclid',
          headers: ['Step', 'Quotient q', 'r₁', 'r₂', 'Remainder r = r₁ mod r₂'],
          rows: snapshotRows,
          equation: `${r1} = ${q} × ${r2} + ${r}`,
          verdict: r === 0n ? { label: `gcd(${startA}, ${startB}) = ${r2}`, status: 'verified' } : undefined,
        },
      });

      r1 = r2;
      r2 = r;
      stepNum++;
    }

    return {
      steps,
      summary: {
        inputSummary: `gcd(${startA}, ${startB})`,
        outputSummary: r1.toString(),
        metrics: [
          { label: 'GCD', value: r1.toString() },
          { label: 'Coprime?', value: r1 === 1n ? 'Yes (gcd = 1)' : 'No' },
          { label: 'Division Steps', value: String(rows.length) },
        ],
      },
    };
  },
  supporting: {
    theory: 'Euclid’s algorithm relies on the identity gcd(a, b) = gcd(b, a mod b) and terminates when the remainder reaches zero.',
    terminology: [{ term: 'Coprime (Relatively Prime)', definition: 'Two integers with gcd(a, b) = 1.' }],
    pseudocode: [
      '1. Ensure r1 >= r2 > 0',
      '2. While r2 != 0:',
      '3.   r <- r1 mod r2',
      '4.   r1 <- r2; r2 <- r',
      '5. Return r1 as gcd',
    ],
    observations: ['Worst-case inputs are consecutive Fibonacci numbers (Lamé’s theorem).'],
    commonMistakes: ['Returning the final remainder 0 instead of the last non-zero divisor r₁.'],
    complexity: 'O(log min(a, b)) division operations.',
    securityStatus: 'Fundamental building block for RSA key generation and modular arithmetic.',
  },
};

// 2. EXTENDED EUCLIDEAN ALGORITHM
export const extendedEuclideanSpec: AlgorithmSpec = {
  slug: 'extended-euclidean-algorithm',
  name: 'Extended Euclidean Algorithm',
  unitId: 'unit-3',
  unitTitle: 'Unit 3: Number Theory and Public-Key Cryptography',
  category: 'Number Theory',
  order: 2,
  purpose: 'Finds gcd(a, b) together with Bézout coefficients (s, t) such that a·s + b·t = gcd(a, b), yielding modular inverses when gcd = 1.',
  fields: [
    { key: 'a', label: 'Integer a (modulus or first operand)', type: 'text', placeholder: '26' },
    { key: 'b', label: 'Integer b (element to invert mod a)', type: 'text', placeholder: '11' },
  ],
  defaultInputs: { a: '26', b: '11' },
  presets: [
    { name: 'Invert 11 mod 26', description: 'Classic Hill/Affine cipher inverse → 19', values: { a: '26', b: '11' } },
    { name: 'RSA Key Inverse (e=17, φ=3120)', description: 'Finds private exponent d = 2753', values: { a: '3120', b: '17' } },
    { name: 'Non-Invertible (26, 12)', description: 'Shows gcd = 2 ≠ 1 (no inverse exists)', values: { a: '26', b: '12' } },
  ],
  generateExample: () => ({ a: '161', b: '28' }),
  legend: NT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const a = parseBigIntField(inputs.a);
    const b = parseBigIntField(inputs.b);
    if (a === null || a <= 0n || a > 10n ** 25n) errors.a = 'Enter a positive integer.';
    if (b === null || b <= 0n || b > 10n ** 25n) errors.b = 'Enter a positive integer.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const a = parseBigIntField(inputs.a)!;
    const b = parseBigIntField(inputs.b)!;
    const trace = extendedEuclidTrace(a, b);
    const steps: ExecutionStep[] = [];
    const builtRows: { cells: string[]; active?: boolean; result?: boolean }[] = [];

    steps.push({
      index: 0,
      phase: 'Initialization',
      operation: 'Seed s and t vectors',
      title: `Initialize (r₁, r₂)=(${a}, ${b}), (s₁, s₂)=(1, 0), (t₁, t₂)=(0, 1)`,
      explanation: `At every row, Bézout's invariant holds: a·s₁ + b·t₁ = r₁ and a·s₂ + b·t₂ = r₂.`,
      pseudocodeLine: [1, 2],
      stateBefore: { a: a.toString(), b: b.toString() },
      stateAfter: { s1: '1', s2: '0', t1: '0', t2: '1' },
      activeInputs: { a: a.toString(), b: b.toString() },
      derivedValues: {},
      changedElements: ['init'],
      relations: [],
      auxiliary: [{ label: 'Bézout Invariant', value: `${a}·s + ${b}·t = r`, highlight: true }],
      visual: {
        kind: 'number-theory',
        variant: 'ext-euclid',
        headers: ['q', 'r₁', 'r₂', 'r', 's₁', 's₂', 's', 't₁', 't₂', 't'],
        rows: [],
        equation: `${a}·s + ${b}·t = gcd(${a}, ${b})`,
      },
    });

    trace.rows.forEach((row, idx) => {
      const isLast = idx === trace.rows.length - 1;
      builtRows.push({
        cells: [
          row.q.toString(),
          row.r1.toString(),
          row.r2.toString(),
          row.r.toString(),
          row.s1.toString(),
          row.s2.toString(),
          row.s.toString(),
          row.t1.toString(),
          row.t2.toString(),
          row.t.toString(),
        ],
      });
      const snapshot = builtRows.map((r, j) => ({
        ...r,
        active: j === builtRows.length - 1,
        result: isLast && j === builtRows.length - 1,
      }));

      steps.push({
        index: steps.length,
        phase: `Iteration ${row.step}`,
        operation: `q=${row.q}, r=${row.r}`,
        title: `Row ${row.step}: q=${row.q}, r=${row.r}, s=${row.s}, t=${row.t}`,
        explanation: `Compute q=${row.r1}÷${row.r2}=${row.q}, r=${row.r}. Update s=${row.s1}-(${row.q})(${row.s2})=${row.s} and t=${row.t1}-(${row.q})(${row.t2})=${row.t}.`,
        pseudocodeLine: [4, 5, 6],
        stateBefore: { r1: row.r1.toString(), r2: row.r2.toString(), s1: row.s1.toString(), t1: row.t1.toString() },
        stateAfter: { r: row.r.toString(), s: row.s.toString(), t: row.t.toString() },
        activeInputs: { q: row.q.toString() },
        derivedValues: { r: row.r.toString(), s: row.s.toString(), t: row.t.toString() },
        changedElements: [`row-${row.step}`],
        relations: [],
        auxiliary: [
          { label: 'Bézout Check', value: `${a}·(${row.s2}) + ${b}·(${row.t2}) = ${row.r2}`, highlight: true },
        ],
        visual: {
          kind: 'number-theory',
          variant: 'ext-euclid',
          headers: ['q', 'r₁', 'r₂', 'r', 's₁', 's₂', 's', 't₁', 't₂', 't'],
          rows: snapshot,
          equation: `${a}·(${trace.s}) + ${b}·(${trace.t}) = ${trace.gcd}`,
          verdict: isLast
            ? trace.gcd === 1n
              ? { label: `gcd = 1 → ${b}⁻¹ mod ${a} = ${modBig(trace.t, a)}`, status: 'verified' }
              : { label: `gcd = ${trace.gcd} ≠ 1 → No inverse mod ${a}`, status: 'composite' }
            : undefined,
        },
      });
    });

    const inv = trace.gcd === 1n ? modBig(trace.t, a).toString() : 'None (gcd ≠ 1)';
    return {
      steps,
      summary: {
        inputSummary: `a=${a}, b=${b}`,
        outputSummary: `gcd=${trace.gcd}, s=${trace.s}, t=${trace.t}`,
        metrics: [
          { label: 'GCD', value: trace.gcd.toString() },
          { label: 'Bézout (s, t)', value: `(${trace.s}, ${trace.t})` },
          { label: `${b}⁻¹ mod ${a}`, value: inv },
        ],
      },
    };
  },
  supporting: {
    theory: 'The Extended Euclidean Algorithm tracks linear combinations s and t at every division step so when r reaches 0, a·s₁ + b·t₁ = gcd(a, b).',
    terminology: [{ term: 'Modular Multiplicative Inverse', definition: 'Integer x where b·x ≡ 1 (mod a). Exists iff gcd(a, b) = 1.' }],
    pseudocode: [
      '1. r1=a, r2=b, s1=1, s2=0, t1=0, t2=1',
      '2. While r2 != 0:',
      '3.   q = floor(r1 / r2); r = r1 mod r2',
      '4.   s = s1 - q*s2; t = t1 - q*t2',
      '5.   shift (r1,r2), (s1,s2), (t1,t2)',
      '6. Return (r1, s1, t1); if r1==1, inverse of b mod a is (t1 mod a)',
    ],
    observations: ['If t₁ is negative, normalize it into [0, a-1] by computing (t₁ mod a + a) mod a.'],
    commonMistakes: ['Returning t₁ directly without reducing negative values modulo a.'],
    complexity: 'O(log min(a, b)) steps.',
    securityStatus: 'Primary algorithm used to compute RSA private key d = e⁻¹ mod φ(n).',
  },
};

// 3. FERMAT'S LITTLE THEOREM
export const fermatsLittleTheoremSpec: AlgorithmSpec = {
  slug: 'fermats-little-theorem',
  name: 'Fermat’s Little Theorem',
  unitId: 'unit-3',
  unitTitle: 'Unit 3: Number Theory and Public-Key Cryptography',
  category: 'Number Theory',
  order: 3,
  purpose: 'Demonstrates that for prime p and gcd(a, p)=1, a^(p−1) ≡ 1 (mod p), enabling fast modular reduction and inversion a^(p−2) mod p.',
  fields: [
    { key: 'a', label: 'Base Integer a', type: 'text', placeholder: '3' },
    { key: 'p', label: 'Prime Modulus p', type: 'text', placeholder: '11' },
  ],
  defaultInputs: { a: '2', p: '7' },
  presets: [
    { name: '2⁶ mod 7 ≡ 1', description: 'Simple check: 2⁶ = 64 = 9×7 + 1 ≡ 1 (mod 7)', values: { a: '2', p: '7' } },
    { name: '3¹⁰ mod 11', description: 'Verifies 3¹⁰ ≡ 1 (mod 11)', values: { a: '3', p: '11' } },
    { name: '7¹⁶ mod 17', description: 'Shows binary square-and-multiply trace', values: { a: '7', p: '17' } },
  ],
  generateExample: () => ({ a: '5', p: '13' }),
  legend: NT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const a = parseBigIntField(inputs.a);
    const p = parseBigIntField(inputs.p);
    if (a === null || a <= 0n || a > 10n ** 12n) errors.a = 'Enter a positive integer a.';
    if (p === null || p < 2n || p > 10n ** 12n) {
      errors.p = 'Enter a prime p between 2 and 10^12.';
    } else if (!isPrimeDeterministic(p)) {
      errors.p = `${p} is composite! Fermat's Little Theorem requires a prime modulus p.`;
    } else if (a !== null && gcdBig(a, p) !== 1n) {
      errors.a = `a (${a}) must not be divisible by p (${p}).`;
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const a = parseBigIntField(inputs.a)!;
    const p = parseBigIntField(inputs.p)!;
    const exp = p - 1n;
    const powTrace = modPowTrace(a, exp, p);
    const inv = modPowTrace(a, p - 2n, p).result;
    const steps: ExecutionStep[] = [];
    const builtRows: { cells: string[]; active?: boolean; result?: boolean }[] = [];

    steps.push({
      index: 0,
      phase: 'Theorem Setup',
      operation: 'Verify Prime & Exponent',
      title: `Verify p=${p} is prime, gcd(${a}, ${p})=1, target ${a}^${exp} mod ${p}`,
      explanation: `Because ${p} is prime and ${p} ∤ ${a}, Fermat's Little Theorem guarantees ${a}^(${p}-1) ≡ 1 (mod ${p}). We evaluate ${a}^${exp} mod ${p} using binary exponentiation.`,
      pseudocodeLine: 1,
      stateBefore: { a: a.toString(), p: p.toString() },
      stateAfter: { exponent: exp.toString(), binaryExp: exp.toString(2) },
      activeInputs: { a: a.toString(), p: p.toString() },
      derivedValues: { exp: exp.toString(), expBinary: exp.toString(2) },
      changedElements: ['init'],
      relations: [],
      auxiliary: [{ label: 'Exponent Binary', value: `${exp} = (${exp.toString(2)})₂`, highlight: true }],
      visual: {
        kind: 'number-theory',
        variant: 'fermat-lt',
        headers: ['Bit Index', 'Bit', 'Base (mod p)', 'Result Before', 'Result After', 'Next Squared Base'],
        rows: [],
        equation: `${a}^${exp} mod ${p} ≡ 1`,
      },
    });

    powTrace.steps.forEach((st, idx) => {
      const isLast = idx === powTrace.steps.length - 1;
      builtRows.push({
        cells: [
          String(st.bitIndex),
          st.bit,
          st.baseBefore.toString(),
          st.resultBefore.toString(),
          st.resultAfter.toString(),
          st.baseAfter.toString(),
        ],
      });
      steps.push({
        index: steps.length,
        phase: `Bit ${st.bitIndex} (2^${st.bitIndex})`,
        operation: st.multiplied ? 'Multiply & Square' : 'Square Only',
        title: `Bit ${st.bitIndex} = ${st.bit}: result = ${st.resultAfter}, base² = ${st.baseAfter}`,
        explanation: st.multiplied
          ? `Exponent bit is 1, so multiply result (${st.resultBefore}) by current base (${st.baseBefore}) mod ${p} → ${st.resultAfter}, then square base → ${st.baseAfter}.`
          : `Exponent bit is 0, so keep result = ${st.resultAfter} and square base (${st.baseBefore}²) mod ${p} → ${st.baseAfter}.`,
        pseudocodeLine: [3, 4, 5],
        stateBefore: { result: st.resultBefore.toString(), base: st.baseBefore.toString() },
        stateAfter: { result: st.resultAfter.toString(), nextBase: st.baseAfter.toString() },
        activeInputs: { bit: st.bit },
        derivedValues: { result: st.resultAfter.toString() },
        changedElements: [`bit-${st.bitIndex}`],
        relations: [],
        auxiliary: [
          { label: 'Current Result', value: st.resultAfter.toString(), highlight: true },
          ...(isLast ? [{ label: `Modular Inverse (${a}^(${p}-2) mod ${p})`, value: inv.toString(), highlight: true }] : []),
        ],
        visual: {
          kind: 'number-theory',
          variant: 'fermat-lt',
          headers: ['Bit Index', 'Bit', 'Base (mod p)', 'Result Before', 'Result After', 'Next Squared Base'],
          rows: builtRows.map((r, j) => ({ ...r, active: j === builtRows.length - 1, result: isLast && j === builtRows.length - 1 })),
          equation: `${a}^${exp} mod ${p} = ${powTrace.result}`,
          verdict: isLast ? { label: `Verified: ${a}^${exp} ≡ ${powTrace.result} (mod ${p}); ${a}⁻¹ ≡ ${inv}`, status: 'verified' } : undefined,
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: `a=${a}, p=${p}`,
        outputSummary: `${a}^${exp} ≡ ${powTrace.result} (mod ${p})`,
        metrics: [
          { label: `${a}^(${p}-1) mod ${p}`, value: powTrace.result.toString() },
          { label: `Inverse ${a}^(${p}-2) mod ${p}`, value: inv.toString() },
        ],
      },
    };
  },
  supporting: {
    theory: 'If p is prime and p does not divide a, then a^(p-1) ≡ 1 (mod p). Multiplying both sides by a⁻¹ yields a^(p-2) ≡ a⁻¹ (mod p).',
    terminology: [{ term: 'Square-and-Multiply', definition: 'O(log e) modular exponentiation algorithm scanning binary bits of exponent e.' }],
    pseudocode: [
      '1. Verify p is prime and gcd(a, p) == 1',
      '2. result = 1; base = a mod p; exp = p - 1',
      '3. While exp > 0:',
      '4.   if exp is odd: result = (result * base) mod p',
      '5.   base = (base * base) mod p; exp = exp >> 1',
    ],
    observations: ['Used to reduce giant exponents mod p: a^k ≡ a^(k mod (p-1)) (mod p).'],
    commonMistakes: ['Applying Fermat’s Little Theorem when modulus p is composite (use Euler’s Theorem instead).'],
    complexity: 'O(log p) modular multiplications.',
    securityStatus: 'Core mathematical theorem behind prime-field cryptography and RSA/DSA.',
  },
};

// 4. EULER'S THEOREM
export const eulersTheoremSpec: AlgorithmSpec = {
  slug: 'eulers-theorem',
  name: 'Euler’s Theorem',
  unitId: 'unit-3',
  unitTitle: 'Unit 3: Number Theory and Public-Key Cryptography',
  category: 'Number Theory',
  order: 4,
  purpose: 'Generalizes Fermat’s Little Theorem to any modulus n using Euler’s totient φ(n): a^φ(n) ≡ 1 (mod n) whenever gcd(a, n) = 1.',
  fields: [
    { key: 'a', label: 'Base Integer a', type: 'text', placeholder: '3' },
    { key: 'n', label: 'Modulus n (≥ 2)', type: 'text', placeholder: '10' },
  ],
  defaultInputs: { a: '3', n: '10' },
  presets: [
    { name: '3^φ(10) mod 10', description: 'φ(10) = 4, 3⁴ = 81 ≡ 1 (mod 10)', values: { a: '3', n: '10' } },
    { name: 'RSA Modulus n=15 (3×5)', description: 'φ(15) = (3-1)(5-1) = 8; 7⁸ ≡ 1 (mod 15)', values: { a: '7', n: '15' } },
  ],
  generateExample: () => ({ a: '5', n: '12' }),
  legend: NT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const a = parseBigIntField(inputs.a);
    const n = parseBigIntField(inputs.n);
    if (a === null || a <= 0n || a > 10n ** 10n) errors.a = 'Enter positive integer a.';
    if (n === null || n < 2n || n > 10n ** 10n) {
      errors.n = 'Enter modulus n between 2 and 10^10.';
    } else if (a !== null && gcdBig(a, n) !== 1n) {
      errors.a = `Euler's theorem requires gcd(a, n) = 1. Here gcd(${a}, ${n}) = ${gcdBig(a, n)}.`;
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const a = parseBigIntField(inputs.a)!;
    const n = parseBigIntField(inputs.n)!;
    const { phi, factors } = eulerPhi(n);
    const factorStr = factors.map((f) => (f.power > 1 ? `${f.prime}^${f.power}` : `${f.prime}`)).join(' × ');
    const powTrace = modPowTrace(a, phi, n);
    const steps: ExecutionStep[] = [];
    const builtRows: { cells: string[]; active?: boolean; result?: boolean }[] = [];

    steps.push({
      index: 0,
      phase: 'Compute Euler Totient φ(n)',
      operation: `Factor n = ${n}`,
      title: `Factor n = ${factorStr} → φ(${n}) = ${phi}`,
      explanation: `Euler's totient φ(${n}) counts integers in 1..${n} coprime to ${n}. Using prime factors [${factorStr}], φ(${n}) = ${phi}.`,
      pseudocodeLine: [1, 2],
      stateBefore: { a: a.toString(), n: n.toString() },
      stateAfter: { factors: factorStr, phi: phi.toString() },
      activeInputs: { a: a.toString(), n: n.toString() },
      derivedValues: { phi: phi.toString(), factors: factorStr },
      changedElements: ['phi'],
      relations: [],
      auxiliary: [{ label: 'Totient φ(n)', value: `φ(${n}) = ${phi}`, highlight: true }],
      visual: {
        kind: 'number-theory',
        variant: 'euler',
        headers: ['Bit', 'Exponent Bit', 'Base mod n', 'Result Before', 'Result After', 'Next Base'],
        rows: [],
        equation: `φ(${n}) = ${phi}; verifying ${a}^${phi} ≡ 1 (mod ${n})`,
      },
    });

    powTrace.steps.forEach((st, idx) => {
      const isLast = idx === powTrace.steps.length - 1;
      builtRows.push({
        cells: [
          String(st.bitIndex),
          st.bit,
          st.baseBefore.toString(),
          st.resultBefore.toString(),
          st.resultAfter.toString(),
          st.baseAfter.toString(),
        ],
      });
      steps.push({
        index: steps.length,
        phase: `Exponentiate a^φ(n) (Bit ${st.bitIndex})`,
        operation: st.multiplied ? 'Multiply & Square' : 'Square',
        title: `Bit ${st.bitIndex}=${st.bit}: result=${st.resultAfter} mod ${n}`,
        explanation: st.multiplied
          ? `Bit ${st.bitIndex} is 1: (${st.resultBefore} × ${st.baseBefore}) mod ${n} = ${st.resultAfter}.`
          : `Bit ${st.bitIndex} is 0: result remains ${st.resultAfter}, base squares to ${st.baseAfter}.`,
        pseudocodeLine: [4, 5],
        stateBefore: { result: st.resultBefore.toString() },
        stateAfter: { result: st.resultAfter.toString() },
        activeInputs: { bit: st.bit },
        derivedValues: { result: st.resultAfter.toString() },
        changedElements: [`bit-${st.bitIndex}`],
        relations: [],
        auxiliary: [{ label: 'Running Power', value: `${st.resultAfter} mod ${n}`, highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'euler',
          headers: ['Bit', 'Exponent Bit', 'Base mod n', 'Result Before', 'Result After', 'Next Base'],
          rows: builtRows.map((r, j) => ({ ...r, active: j === builtRows.length - 1, result: isLast && j === builtRows.length - 1 })),
          equation: `${a}^${phi} mod ${n} = ${powTrace.result}`,
          verdict: isLast ? { label: `Verified: ${a}^φ(${n}) = ${a}^${phi} ≡ ${powTrace.result} (mod ${n})`, status: 'verified' } : undefined,
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: `a=${a}, n=${n}`,
        outputSummary: `φ(${n})=${phi}, ${a}^${phi} ≡ ${powTrace.result} (mod ${n})`,
        metrics: [
          { label: 'Prime Factorization', value: factorStr },
          { label: 'φ(n)', value: phi.toString() },
          { label: 'Result', value: powTrace.result.toString() },
        ],
      },
    };
  },
  supporting: {
    theory: 'Euler’s Theorem states a^φ(n) ≡ 1 (mod n) for any integer a coprime to n. When n = p·q (two distinct primes), φ(n) = (p-1)(q-1), which directly proves RSA decryption works.',
    terminology: [{ term: 'Euler Totient φ(n)', definition: 'n · Π (1 - 1/p) over distinct prime divisors p of n.' }],
    pseudocode: [
      '1. Check gcd(a, n) == 1',
      '2. Factor n to compute phi(n)',
      '3. Compute a^phi(n) mod n via binary exponentiation',
      '4. Verify result == 1',
    ],
    observations: ['When n is prime, φ(p) = p - 1, recovering Fermat’s Little Theorem as a special case.'],
    commonMistakes: ['Assuming φ(p·q) = p·q - 1 instead of (p-1)(q-1) for composite n.'],
    complexity: 'Factoring n dominates; modular exponentiation is O(log φ(n)).',
    securityStatus: 'Theoretical foundation of RSA encryption/decryption.',
  },
};

// 5. CHINESE REMAINDER THEOREM (CRT)
function parseCrtSystem(raw: string): { a: bigint; m: bigint }[] | null {
  const lines = raw
    .split(/[\n;]+/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2 || lines.length > 5) return null;
  const out: { a: bigint; m: bigint }[] = [];
  for (const line of lines) {
    const parts = line.split(/[,\s]+/).filter(Boolean);
    if (parts.length !== 2) return null;
    const a = parseBigIntField(parts[0]);
    const m = parseBigIntField(parts[1]);
    if (a === null || m === null || m <= 1n) return null;
    out.push({ a: modBig(a, m), m });
  }
  return out;
}

export const crtSpec: AlgorithmSpec = {
  slug: 'chinese-remainder-theorem',
  name: 'Chinese Remainder Theorem (CRT)',
  unitId: 'unit-3',
  unitTitle: 'Unit 3: Number Theory and Public-Key Cryptography',
  category: 'Number Theory',
  order: 5,
  purpose: 'Reconstructs the unique solution x mod M from a system of congruences x ≡ aᵢ (mod mᵢ) with pairwise coprime moduli.',
  fields: [
    {
      key: 'system',
      label: 'Congruences (one "a, m" per line)',
      type: 'textarea',
      placeholder: '2, 3\n3, 5\n2, 7',
      helperText: 'Enter 2–5 pairs of "remainder, modulus" with pairwise coprime moduli.',
    },
  ],
  defaultInputs: { system: '2, 3\n3, 5\n2, 7' },
  presets: [
    { name: 'Sunzi Classic (2 mod 3, 3 mod 5, 2 mod 7)', description: 'Unique solution x = 23 mod 105', values: { system: '2, 3\n3, 5\n2, 7' } },
    { name: '4-Modulus System', description: 'Coprime moduli 5, 7, 11, 13', values: { system: '1, 5\n2, 7\n3, 11\n4, 13' } },
  ],
  generateExample: () => ({ system: '1, 3\n4, 5\n6, 7' }),
  legend: NT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const parsed = parseCrtSystem(inputs.system || '');
    if (!parsed) {
      errors.system = 'Enter 2–5 lines formatted as "remainder, modulus" (modulus > 1).';
      return { valid: false, errors };
    }
    for (let i = 0; i < parsed.length; i++) {
      for (let j = i + 1; j < parsed.length; j++) {
        if (gcdBig(parsed[i].m, parsed[j].m) !== 1n) {
          errors.system = `Moduli ${parsed[i].m} and ${parsed[j].m} are not coprime (gcd = ${gcdBig(parsed[i].m, parsed[j].m)}).`;
          return { valid: false, errors };
        }
      }
    }
    return { valid: true, errors };
  },
  execute: (inputs) => {
    const items = parseCrtSystem(inputs.system || '')!;
    const M = items.reduce((acc, item) => acc * item.m, 1n);
    const steps: ExecutionStep[] = [];
    const tableRows: { cells: string[]; active?: boolean; result?: boolean }[] = [];

    steps.push({
      index: 0,
      phase: 'Combined Modulus M',
      operation: 'Compute M = Π mᵢ',
      title: `Verify pairwise coprime moduli and compute M = ${M}`,
      explanation: `Multiply all moduli: M = ${items.map((x) => x.m).join(' × ')} = ${M}. CRT guarantees a unique solution x in [0, ${M - 1n}].`,
      pseudocodeLine: 1,
      stateBefore: { congruences: items.map((i) => `x≡${i.a}(mod ${i.m})`).join('; ') },
      stateAfter: { M: M.toString() },
      activeInputs: { moduli: items.map((i) => i.m.toString()).join(', ') },
      derivedValues: { M: M.toString() },
      changedElements: ['M'],
      relations: [],
      auxiliary: [{ label: 'Total Modulus M', value: M.toString(), highlight: true }],
      visual: {
        kind: 'number-theory',
        variant: 'crt',
        headers: ['i', 'aᵢ', 'mᵢ', 'Mᵢ = M/mᵢ', 'yᵢ = Mᵢ⁻¹ mod mᵢ', 'Term aᵢ·Mᵢ·yᵢ'],
        rows: items.map((it, idx) => ({
          cells: [String(idx + 1), it.a.toString(), it.m.toString(), '...', '...', '...'],
        })),
        equation: `M = ${M}`,
      },
    });

    let runningSum = 0n;
    items.forEach((it, idx) => {
      const Mi = M / it.m;
      const yi = modInverseBig(Mi, it.m)!;
      const term = it.a * Mi * yi;
      runningSum += term;

      tableRows.push({
        cells: [String(idx + 1), it.a.toString(), it.m.toString(), Mi.toString(), yi.toString(), term.toString()],
      });

      steps.push({
        index: steps.length,
        phase: `Term ${idx + 1}`,
        operation: `Compute M_${idx + 1} & Inverse y_${idx + 1}`,
        title: `i=${idx + 1}: M_${idx + 1}=${Mi}, y_${idx + 1}=${Mi}⁻¹ mod ${it.m}=${yi} → term=${term}`,
        explanation: `M_${idx + 1} = ${M}/${it.m} = ${Mi}. Since M_${idx + 1}·y_${idx + 1} ≡ 1 (mod ${it.m}) and M_${idx + 1} is divisible by all other moduli, term ${term} contributes ${it.a} mod ${it.m} and 0 mod all other m_j.`,
        pseudocodeLine: [3, 4],
        stateBefore: { a_i: it.a.toString(), m_i: it.m.toString() },
        stateAfter: { M_i: Mi.toString(), y_i: yi.toString(), runningSum: runningSum.toString() },
        activeInputs: { a_i: it.a.toString(), m_i: it.m.toString() },
        derivedValues: { M_i: Mi.toString(), y_i: yi.toString(), term: term.toString() },
        changedElements: [`row-${idx}`],
        relations: [],
        auxiliary: [{ label: 'Partial Sum', value: runningSum.toString(), highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'crt',
          headers: ['i', 'aᵢ', 'mᵢ', 'Mᵢ = M/mᵢ', 'yᵢ = Mᵢ⁻¹ mod mᵢ', 'Term aᵢ·Mᵢ·yᵢ'],
          rows: items.map((orig, j) =>
            j < tableRows.length
              ? { ...tableRows[j], active: j === tableRows.length - 1 }
              : { cells: [String(j + 1), orig.a.toString(), orig.m.toString(), '...', '...', '...'] }
          ),
          equation: `Σ = ${runningSum}`,
        },
      });
    });

    const x = modBig(runningSum, M);
    const checks = items.map((it) => `${x} mod ${it.m} = ${x % it.m}`).join(' · ');

    steps.push({
      index: steps.length,
      phase: 'Final Reduction',
      operation: 'Reduce Σ mod M',
      title: `Unique Solution x = ${runningSum} mod ${M} = ${x}`,
      explanation: `Reducing sum ${runningSum} modulo ${M} gives x = ${x}. Verification: ${checks}.`,
      pseudocodeLine: 5,
      stateBefore: { runningSum: runningSum.toString() },
      stateAfter: { x: x.toString() },
      activeInputs: { M: M.toString() },
      derivedValues: { x: x.toString() },
      changedElements: ['solution'],
      relations: [],
      auxiliary: [{ label: 'Verification', value: checks, highlight: true }],
      visual: {
        kind: 'number-theory',
        variant: 'crt',
        headers: ['i', 'aᵢ', 'mᵢ', 'Mᵢ = M/mᵢ', 'yᵢ = Mᵢ⁻¹ mod mᵢ', 'Term aᵢ·Mᵢ·yᵢ'],
        rows: tableRows.map((r) => ({ ...r, result: true })),
        equation: `x ≡ ${x} (mod ${M})`,
        verdict: { label: `Unique Solution: x = ${x} (mod ${M})`, status: 'verified' },
      },
    });

    return {
      steps,
      summary: {
        inputSummary: items.map((i) => `x≡${i.a}(mod ${i.m})`).join(', '),
        outputSummary: `x = ${x} (mod ${M})`,
        metrics: [
          { label: 'Solution x', value: x.toString() },
          { label: 'Combined Modulus M', value: M.toString() },
        ],
      },
    };
  },
  supporting: {
    theory: 'CRT proves an isomorphism between Z_M and Z_{m1} × ... × Z_{mk} when moduli are pairwise coprime—used to speed up RSA decryption ~4× by computing mod p and mod q separately.',
    terminology: [{ term: 'Orthogonal Basis (Mᵢ·yᵢ)', definition: 'Equals 1 mod mᵢ and 0 mod every other modulus mⱼ.' }],
    pseudocode: [
      '1. M = product of all m_i',
      '2. For each congruence (a_i, m_i):',
      '3.   M_i = M / m_i',
      '4.   y_i = M_i^-1 mod m_i',
      '5. x = (sum of a_i * M_i * y_i) mod M',
    ],
    observations: ['CRT speeds up RSA signing/decryption by splitting large modular exponentiations mod p·q into two half-size exponentiations.'],
    commonMistakes: ['Applying CRT without checking that every pair of moduli is coprime.'],
    complexity: 'O(k · log² M) arithmetic operations.',
    securityStatus: 'Essential optimization in production RSA (RSA-CRT).',
  },
};

// 6. TRIAL DIVISION PRIMALITY TEST
export const trialDivisionSpec: AlgorithmSpec = {
  slug: 'trial-division-primality',
  name: 'Trial Division Primality Test',
  unitId: 'unit-3',
  unitTitle: 'Unit 3: Number Theory and Public-Key Cryptography',
  category: 'Number Theory',
  order: 6,
  purpose: 'Tests whether an integer n is prime by checking divisibility against integers from 2 up to ⌊√n⌋.',
  fields: [{ key: 'n', label: 'Integer n (2 to 100000)', type: 'number', min: 2, max: 100000 }],
  defaultInputs: { n: '29' },
  presets: [
    { name: 'Simple Prime 29', description: 'Checks only d = 2, 3, 5 (since √29 ≈ 5.3)', values: { n: '29' } },
    { name: 'Prime 97', description: 'Checks divisors 2..9 (√97 ≈ 9.8)', values: { n: '97' } },
    { name: 'Composite 91 (7×13)', description: 'Terminates immediately at divisor d=7', values: { n: '91' } },
    { name: 'Carmichael 561 (3×11×17)', description: 'Proves composite at d=3 (unlike Fermat)', values: { n: '561' } },
  ],
  generateExample: () => ({ n: '131' }),
  legend: NT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const n = Number(inputs.n);
    if (!Number.isInteger(n) || n < 2 || n > 100000) {
      errors.n = 'Enter an integer between 2 and 100,000 so divisor steps remain crisp.';
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const n = Number(inputs.n);
    const limit = Math.floor(Math.sqrt(n));
    const steps: ExecutionStep[] = [];
    const builtRows: { cells: string[]; active?: boolean; result?: boolean }[] = [];

    steps.push({
      index: 0,
      phase: 'Upper Bound',
      operation: 'Compute ⌊√n⌋',
      title: `Bound search to divisors d ≤ ⌊√${n}⌋ = ${limit}`,
      explanation: `If ${n} has any factor > √${n}, its co-factor must be ≤ √${n}. Thus we only need to test candidate divisors up to ${limit}.`,
      pseudocodeLine: 1,
      stateBefore: { n },
      stateAfter: { sqrtLimit: limit },
      activeInputs: { n },
      derivedValues: { sqrtLimit: limit },
      changedElements: ['bound'],
      relations: [],
      auxiliary: [{ label: 'Search Bound', value: `2 ≤ d ≤ ${limit}`, highlight: true }],
      visual: {
        kind: 'number-theory',
        variant: 'trial-div',
        headers: ['Divisor d', 'n ÷ d', 'Remainder (n mod d)', 'Status'],
        rows: [],
        equation: `Testing ${n} up to ⌊√${n}⌋ = ${limit}`,
      },
    });

    const candidates: number[] = [];
    if (limit >= 2) candidates.push(2);
    for (let d = 3; d <= limit && candidates.length < 40; d += 2) {
      candidates.push(d);
    }

    let factorFound: number | null = null;
    for (const d of candidates) {
      const rem = n % d;
      const q = Math.floor(n / d);
      const divides = rem === 0;
      builtRows.push({
        cells: [String(d), String(q), String(rem), divides ? `Divides! (${d} × ${q} = ${n})` : 'Not divisible'],
      });
      const isFinalCandidate = divides || d === candidates[candidates.length - 1];

      steps.push({
        index: steps.length,
        phase: `Test Divisor d=${d}`,
        operation: `${n} mod ${d}`,
        title: divides ? `Divisor Found: ${d} divides ${n} (${n} = ${d} × ${q})` : `${n} mod ${d} = ${rem} ≠ 0`,
        explanation: divides
          ? `Remainder is 0, proving ${n} is composite with factor ${d}.`
          : `Remainder is ${rem}, so ${d} is not a factor of ${n}.`,
        pseudocodeLine: [3, 4],
        stateBefore: { n, d },
        stateAfter: { remainder: rem, status: divides ? 'Composite' : 'Continue' },
        activeInputs: { d },
        derivedValues: { quotient: q, remainder: rem },
        changedElements: [`d-${d}`],
        relations: [],
        auxiliary: [{ label: 'Division', value: `${n} = ${q}·${d} + ${rem}`, highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'trial-div',
          headers: ['Divisor d', 'n ÷ d', 'Remainder (n mod d)', 'Status'],
          rows: builtRows.map((r, j) => ({
            ...r,
            active: j === builtRows.length - 1,
            result: isFinalCandidate && j === builtRows.length - 1,
          })),
          equation: `${n} mod ${d} = ${rem}`,
          verdict: divides
            ? { label: `Composite: ${n} = ${d} × ${q}`, status: 'composite' }
            : isFinalCandidate && !candidates.some((c) => n % c === 0) && candidates[candidates.length - 1] >= limit
              ? { label: `Prime: no divisor in [2, ${limit}]`, status: 'verified' }
              : undefined,
        },
      });

      if (divides) {
        factorFound = d;
        break;
      }
    }

    // If n has factor beyond 40 odd steps (e.g. large composite like 99991*1 or 317*317)
    let actualFactor = factorFound;
    if (actualFactor === null) {
      for (let d = 2; d <= limit; d++) {
        if (n % d === 0) {
          actualFactor = d;
          break;
        }
      }
    }

    if (actualFactor !== null && factorFound === null) {
      steps.push({
        index: steps.length,
        phase: 'Remaining Range Scan',
        operation: `Found factor ${actualFactor}`,
        title: `Composite: ${n} = ${actualFactor} × ${n / actualFactor}`,
        explanation: `Scanning the remaining divisors up to ${limit} locates factor ${actualFactor}.`,
        pseudocodeLine: 4,
        stateBefore: { n },
        stateAfter: { factor: actualFactor },
        activeInputs: { n },
        derivedValues: { factor: actualFactor },
        changedElements: ['verdict'],
        relations: [],
        auxiliary: [{ label: 'Factor', value: `${actualFactor} × ${n / actualFactor}`, highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'trial-div',
          headers: ['Divisor d', 'n ÷ d', 'Remainder (n mod d)', 'Status'],
          rows: [...builtRows, { cells: [String(actualFactor), String(n / actualFactor), '0', 'Divides!'], result: true }],
          verdict: { label: `Composite: ${n} = ${actualFactor} × ${n / actualFactor}`, status: 'composite' },
        },
      });
    } else if (actualFactor === null && limit < 2) {
      steps.push({
        index: steps.length,
        phase: 'Verdict',
        operation: 'Confirm Prime',
        title: `${n} is Prime`,
        explanation: `No divisors exist in [2, ⌊√${n}⌋].`,
        pseudocodeLine: 5,
        stateBefore: { n },
        stateAfter: { verdict: 'Prime' },
        activeInputs: { n },
        derivedValues: { verdict: 'Prime' },
        changedElements: ['verdict'],
        relations: [],
        auxiliary: [{ label: 'Verdict', value: 'Prime', highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'trial-div',
          headers: ['Divisor d', 'n ÷ d', 'Remainder (n mod d)', 'Status'],
          rows: builtRows,
          verdict: { label: `Prime: ${n}`, status: 'verified' },
        },
      });
    }

    return {
      steps,
      summary: {
        inputSummary: `n = ${n}`,
        outputSummary: actualFactor ? `Composite (${actualFactor} × ${n / actualFactor})` : 'Prime',
        metrics: [
          { label: 'Bound ⌊√n⌋', value: String(limit) },
          { label: 'Verdict', value: actualFactor ? 'Composite' : 'Prime' },
        ],
      },
    };
  },
  supporting: {
    theory: 'Trial division deterministically decides primality by checking all candidate divisors up to √n. While exact, its O(√n) exponential-in-bit-length runtime makes it unusable for 2048-bit cryptographic primes.',
    terminology: [{ term: '√n Bound', definition: 'Every composite n = a·b must have at least one factor ≤ √n.' }],
    pseudocode: [
      '1. If n < 2 return Composite; if n == 2 return Prime',
      '2. For d = 2, then odd d <= floor(sqrt(n)):',
      '3.   if n mod d == 0: return Composite (factor d)',
      '4. Return Prime',
    ],
    observations: ['For a 1024-bit RSA prime, √n ≈ 2^512, which would outlast the universe with trial division!'],
    commonMistakes: ['Stopping at n/2 instead of √n, or forgetting to test d=2 before stepping odd numbers.'],
    complexity: 'O(√n) divisions (exponential in number of bits b = log₂ n).',
    securityStatus: 'Exact for small integers only; replaced by Miller-Rabin for cryptographic primes.',
  },
};

// 7. FERMAT PRIMALITY TEST
export const fermatPrimalitySpec: AlgorithmSpec = {
  slug: 'fermat-primality-test',
  name: 'Fermat Primality Test',
  unitId: 'unit-3',
  unitTitle: 'Unit 3: Number Theory and Public-Key Cryptography',
  category: 'Number Theory',
  order: 7,
  purpose: 'Probabilistic primality test checking whether a^(n−1) ≡ 1 (mod n) across random witness bases a.',
  fields: [
    { key: 'n', label: 'Odd Candidate Integer n (≥ 5)', type: 'text', placeholder: '221' },
    { key: 'bases', label: 'Witness Bases (comma-separated)', type: 'text', placeholder: '2, 3, 5, 7' },
  ],
  defaultInputs: { n: '15', bases: '2, 3' },
  presets: [
    { name: 'Simple Composite 15 (3×5)', description: 'Witness a=2 shows 2¹⁴ = 4 ≠ 1 (mod 15)', values: { n: '15', bases: '2, 3' } },
    { name: 'Composite 221 (13×17)', description: 'Witness a=2 immediately exposes 2²²⁰ ≠ 1 (mod 221)', values: { n: '221', bases: '2, 3, 5, 7' } },
    { name: 'Prime 101', description: 'Passes all Fermat witness checks', values: { n: '101', bases: '2, 3, 5, 7' } },
    { name: 'Carmichael Number 561', description: 'Fools Fermat test for coprime bases (limitation!)', values: { n: '561', bases: '2, 5, 7, 13' } },
  ],
  generateExample: () => ({ n: '341', bases: '2, 3, 5' }),
  legend: NT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const n = parseBigIntField(inputs.n);
    if (n === null || n < 5n || n > 10n ** 18n) {
      errors.n = 'Enter an integer n between 5 and 10^18.';
    }
    const rawBases = (inputs.bases || '').split(/[\s,]+/).filter(Boolean);
    if (!rawBases.length || rawBases.length > 8) {
      errors.bases = 'Enter 1–8 witness bases.';
    } else if (n !== null) {
      for (const bStr of rawBases) {
        const b = parseBigIntField(bStr);
        if (b === null || b < 2n || b >= n) {
          errors.bases = `Each witness base must be an integer in [2, ${n - 1n}].`;
          break;
        }
      }
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const n = parseBigIntField(inputs.n)!;
    const bases = (inputs.bases || '').split(/[\s,]+/).filter(Boolean).map((s) => BigInt(s));
    const steps: ExecutionStep[] = [];
    const builtRows: { cells: string[]; active?: boolean; result?: boolean }[] = [];
    let witnessFound: bigint | null = null;

    steps.push({
      index: 0,
      phase: 'Witness Selection',
      operation: 'Prepare Fermat Checks',
      title: `Test n=${n} against witness bases [${bases.join(', ')}]`,
      explanation: `If n is prime, then a^(${n - 1n}) ≡ 1 (mod ${n}) for every 1 < a < ${n}. If ANY base yields ≠ 1, n is guaranteed composite.`,
      pseudocodeLine: 1,
      stateBefore: { n: n.toString(), bases: bases.join(', ') },
      stateAfter: { exponent: (n - 1n).toString() },
      activeInputs: { n: n.toString() },
      derivedValues: { exponent: (n - 1n).toString() },
      changedElements: ['init'],
      relations: [],
      auxiliary: [{ label: 'Test Formula', value: `a^(${n - 1n}) mod ${n} == 1?`, highlight: true }],
      visual: {
        kind: 'number-theory',
        variant: 'fermat-prime',
        headers: ['Witness a', 'gcd(a, n)', `a^(${n - 1n}) mod ${n}`, 'Result'],
        rows: [],
      },
    });

    for (let i = 0; i < bases.length; i++) {
      const a = bases[i];
      const g = gcdBig(a, n);
      const powRes = modPowTrace(a, n - 1n, n).result;
      const isWitness = g !== 1n || powRes !== 1n;
      const isLast = i === bases.length - 1 || isWitness;

      builtRows.push({
        cells: [
          a.toString(),
          g.toString(),
          powRes.toString(),
          isWitness ? 'Fermat Witness → Composite!' : 'Passes (≡ 1)',
        ],
      });

      const actuallyComposite = !isPrimeDeterministic(n);
      steps.push({
        index: steps.length,
        phase: `Witness a = ${a}`,
        operation: `Check ${a}^${n - 1n} mod ${n}`,
        title: isWitness
          ? `Witness a=${a} exposes composite ${n}: ${a}^${n - 1n} ≡ ${powRes} (mod ${n})`
          : `Base a=${a}: ${a}^${n - 1n} ≡ 1 (mod ${n}) — passes`,
        explanation: isWitness
          ? `Since ${a}^(${n - 1n}) mod ${n} = ${powRes} ≠ 1 (or gcd=${g}>1), ${n} is 100% composite.`
          : `Base ${a} satisfies Fermat's congruence. ${isLast && actuallyComposite ? `Warning: ${n} is actually composite (a Fermat liar/Carmichael number like 561)!` : ''}`,
        pseudocodeLine: [3, 4],
        stateBefore: { a: a.toString() },
        stateAfter: { powRes: powRes.toString(), isWitness: String(isWitness) },
        activeInputs: { a: a.toString() },
        derivedValues: { powRes: powRes.toString() },
        changedElements: [`witness-${i}`],
        relations: [],
        auxiliary: [{ label: 'Congruence Value', value: powRes.toString(), highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'fermat-prime',
          headers: ['Witness a', 'gcd(a, n)', `a^(${n - 1n}) mod ${n}`, 'Result'],
          rows: builtRows.map((r, j) => ({ ...r, active: j === builtRows.length - 1, result: isLast && j === builtRows.length - 1 })),
          verdict: isWitness
            ? { label: `Composite (Witness a=${a})`, status: 'composite' }
            : isLast
              ? actuallyComposite
                ? { label: `Fermat Liars! ${n} passed all bases but IS composite (Carmichael-style)`, status: 'info' }
                : { label: `Probably Prime (passed ${bases.length} witness checks)`, status: 'verified' }
              : undefined,
        },
      });

      if (isWitness) {
        witnessFound = a;
        break;
      }
    }

    return {
      steps,
      summary: {
        inputSummary: `n=${n}, bases=[${bases.join(',')}]`,
        outputSummary: witnessFound ? `Composite (witness ${witnessFound})` : 'Probably Prime',
        metrics: [
          { label: 'Bases Checked', value: String(builtRows.length) },
          { label: 'Result', value: witnessFound ? 'Composite' : 'Probably Prime' },
        ],
      },
    };
  },
  supporting: {
    theory: 'The Fermat Primality Test tests Fermat’s Little Theorem in reverse: if a^(n-1) ≢ 1 (mod n) for some a, n is definitely composite. Passing multiple bases suggests (but never proves) primality.',
    terminology: [
      { term: 'Fermat Liar', definition: 'A base a for which composite n still satisfies a^(n-1) ≡ 1 (mod n).' },
      { term: 'Carmichael Number', definition: 'Composite number (smallest: 561) satisfying a^(n-1) ≡ 1 (mod n) for ALL coprime bases a.' },
    ],
    pseudocode: [
      '1. For each chosen base a in [2..n-2]:',
      '2.   if gcd(a, n) > 1: return Composite',
      '3.   if a^(n-1) mod n != 1: return Composite',
      '4. Return Probably Prime',
    ],
    observations: ['Try preset Carmichael Number 561 with bases 2, 5, 7, 13 to see why Miller-Rabin is needed in practice!'],
    commonMistakes: ['Treating "passes Fermat test" as a deterministic proof of primality.'],
    complexity: 'O(k · log³ n) bit operations for k bases.',
    securityStatus: 'Educational probabilistic test; real libraries use Miller-Rabin + Baillie-PSW.',
  },
};

// 8. RSA ALGORITHM
export const rsaAlgorithmSpec: AlgorithmSpec = {
  slug: 'rsa-algorithm',
  name: 'RSA Algorithm',
  unitId: 'unit-3',
  unitTitle: 'Unit 3: Number Theory and Public-Key Cryptography',
  category: 'Public-Key Cryptography',
  order: 8,
  purpose: 'Demonstrates complete RSA key generation (p, q, n, φ(n), e, d), public-key encryption C = M^e mod n, and private-key decryption M = C^d mod n.',
  legacyWarning: 'Textbook unpadded RSA is deterministic and malleable; production RSA always requires OAEP padding and ≥ 2048-bit moduli.',
  fields: [
    { key: 'p', label: 'Prime p', type: 'text', placeholder: '61' },
    { key: 'q', label: 'Prime q (distinct from p)', type: 'text', placeholder: '53' },
    { key: 'e', label: 'Public Exponent e (coprime to φ(n))', type: 'text', placeholder: '17' },
    { key: 'message', label: 'Message Integer M (0 ≤ M < n)', type: 'text', placeholder: '65' },
  ],
  defaultInputs: { p: '11', q: '13', e: '7', message: '9' },
  presets: [
    { name: 'Simple Textbook (p=11, q=13, e=7)', description: 'n=143, φ=120, d=103, M=9 → C=48 → M=9', values: { p: '11', q: '13', e: '7', message: '9' } },
    { name: 'Classic (p=61, q=53, e=17)', description: 'n=3233, d=2753, M=65 → C=2790 → M=65', values: { p: '61', q: '53', e: '17', message: '65' } },
  ],
  generateExample: () => ({ p: '47', q: '59', e: '17', message: '123' }),
  legend: NT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const p = parseBigIntField(inputs.p);
    const q = parseBigIntField(inputs.q);
    const e = parseBigIntField(inputs.e);
    const m = parseBigIntField(inputs.message);

    if (p === null || p < 3n || p > 10n ** 9n || !isPrimeDeterministic(p)) {
      errors.p = 'p must be an odd prime (3 to 10^9).';
    }
    if (q === null || q < 3n || q > 10n ** 9n || !isPrimeDeterministic(q)) {
      errors.q = 'q must be an odd prime (3 to 10^9).';
    } else if (p !== null && p === q) {
      errors.q = 'p and q must be distinct primes.';
    }

    if (p && q && !errors.p && !errors.q) {
      const n = p * q;
      const phi = (p - 1n) * (q - 1n);
      if (e === null || e <= 1n || e >= phi) {
        errors.e = `e must satisfy 1 < e < φ(n) (${phi}).`;
      } else if (gcdBig(e, phi) !== 1n) {
        errors.e = `gcd(e, φ(n)) = gcd(${e}, ${phi}) = ${gcdBig(e, phi)} ≠ 1.`;
      }
      if (m === null || m < 0n || m >= n) {
        errors.message = `Message M must satisfy 0 ≤ M < n (${n}).`;
      }
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const p = parseBigIntField(inputs.p)!;
    const q = parseBigIntField(inputs.q)!;
    const e = parseBigIntField(inputs.e)!;
    const m = parseBigIntField(inputs.message)!;
    const n = p * q;
    const phi = (p - 1n) * (q - 1n);
    const d = modInverseBig(e, phi)!;
    const enc = modPowTrace(m, e, n);
    const dec = modPowTrace(enc.result, d, n);

    const steps: ExecutionStep[] = [
      {
        index: 0,
        phase: 'KeyGen 1: Modulus & Totient',
        operation: 'Compute n = p·q and φ(n)',
        title: `n = ${p} × ${q} = ${n}; φ(n) = (${p}-1)(${q}-1) = ${phi}`,
        explanation: `Bob picks distinct secret primes p=${p} and q=${q}. Multiplying gives public modulus n=${n}, while keeping φ(n)=${phi} secret.`,
        pseudocodeLine: [1, 2],
        stateBefore: { p: p.toString(), q: q.toString() },
        stateAfter: { n: n.toString(), phi: phi.toString() },
        activeInputs: { p: p.toString(), q: q.toString() },
        derivedValues: { n: n.toString(), phi: phi.toString() },
        changedElements: ['n', 'phi'],
        relations: [],
        auxiliary: [{ label: 'RSA Modulus n', value: n.toString(), highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'rsa',
          headers: ['Stage', 'Expression', 'Computed Value'],
          rows: [
            { cells: ['Modulus', `${p} × ${q}`, n.toString()], active: true },
            { cells: ['Totient', `(${p}-1) × (${q}-1)`, phi.toString()], active: true },
          ],
          parties: [
            {
              name: 'Bob (Receiver / Key Owner)',
              role: 'Generates keypair',
              values: [
                { label: 'p, q (secret)', value: `${p}, ${q}`, secret: true },
                { label: 'n = p·q', value: n.toString() },
                { label: 'φ(n)', value: phi.toString(), secret: true },
              ],
              active: true,
            },
            {
              name: 'Alice (Sender)',
              role: 'Holds plaintext M',
              values: [{ label: 'Message M', value: m.toString() }],
            },
          ],
        },
      },
      {
        index: 1,
        phase: 'KeyGen 2: Private Exponent d',
        operation: 'Compute d = e⁻¹ mod φ(n)',
        title: `Extended Euclid gives private key d = ${e}⁻¹ mod ${phi} = ${d}`,
        explanation: `Verify e·d mod φ(n) = (${e} × ${d}) mod ${phi} = ${(e * d) % phi}. Public key is (e=${e}, n=${n}); private key is d=${d}.`,
        pseudocodeLine: [3, 4],
        stateBefore: { e: e.toString(), phi: phi.toString() },
        stateAfter: { d: d.toString() },
        activeInputs: { e: e.toString(), phi: phi.toString() },
        derivedValues: { d: d.toString(), check: `${(e * d) % phi}` },
        changedElements: ['d'],
        relations: [],
        auxiliary: [
          { label: 'Public Key (e, n)', value: `(${e}, ${n})`, highlight: true },
          { label: 'Private Key (d, n)', value: `(${d}, ${n})` },
        ],
        visual: {
          kind: 'number-theory',
          variant: 'rsa',
          headers: ['Stage', 'Expression', 'Computed Value'],
          rows: [
            { cells: ['Public Key', `(e, n)`, `(${e}, ${n})`] },
            { cells: ['Private Key', `${e}⁻¹ mod ${phi}`, String(d)], active: true },
          ],
          parties: [
            {
              name: 'Bob (Receiver)',
              role: 'Publishes (e, n), keeps d secret',
              values: [
                { label: 'Public (e, n)', value: `(${e}, ${n})` },
                { label: 'Private d', value: d.toString(), secret: true },
              ],
              active: true,
            },
            {
              name: 'Alice (Sender)',
              role: 'Receives Bob public key',
              values: [
                { label: 'Message M', value: m.toString() },
                { label: 'Bob Public (e, n)', value: `(${e}, ${n})` },
              ],
            },
          ],
        },
      },
      {
        index: 2,
        phase: 'Encryption',
        operation: 'Compute C = M^e mod n',
        title: `Alice encrypts C = ${m}^${e} mod ${n} = ${enc.result}`,
        explanation: `Using Bob's public exponent e=${e}, Alice computes C = ${m}^${e} mod ${n} = ${enc.result} in ${enc.steps.length} square-and-multiply steps and transmits C.`,
        pseudocodeLine: 6,
        stateBefore: { M: m.toString(), e: e.toString(), n: n.toString() },
        stateAfter: { C: enc.result.toString() },
        activeInputs: { M: m.toString(), e: e.toString() },
        derivedValues: { C: enc.result.toString() },
        changedElements: ['C'],
        relations: [],
        auxiliary: [{ label: 'Ciphertext C', value: enc.result.toString(), highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'rsa',
          headers: ['Stage', 'Expression', 'Computed Value'],
          rows: [
            { cells: ['Public Key', `(e, n)`, `(${e}, ${n})`] },
            { cells: ['Private Key', `d`, d.toString()] },
            { cells: ['Encryption', `${m}^${e} mod ${n}`, enc.result.toString()], active: true },
          ],
          parties: [
            {
              name: 'Alice (Sender)',
              role: 'Computes C = M^e mod n',
              values: [
                { label: 'Plaintext M', value: m.toString() },
                { label: 'Ciphertext C', value: enc.result.toString() },
              ],
              active: true,
            },
            {
              name: 'Bob (Receiver)',
              role: 'Awaits C',
              values: [{ label: 'Private d', value: d.toString(), secret: true }],
            },
          ],
          equation: `C = ${m}^${e} mod ${n} = ${enc.result}`,
        },
      },
      {
        index: 3,
        phase: 'Decryption',
        operation: 'Compute M = C^d mod n',
        title: `Bob decrypts M' = ${enc.result}^${d} mod ${n} = ${dec.result}`,
        explanation: `Bob raises C=${enc.result} to his secret exponent d=${d} mod ${n}. Because e·d ≡ 1 (mod φ(n)), Euler's theorem yields M' = ${dec.result} == M (${m}).`,
        pseudocodeLine: 7,
        stateBefore: { C: enc.result.toString(), d: d.toString() },
        stateAfter: { recoveredM: dec.result.toString() },
        activeInputs: { C: enc.result.toString(), d: d.toString() },
        derivedValues: { recoveredM: dec.result.toString() },
        changedElements: ['recoveredM'],
        relations: [],
        auxiliary: [{ label: 'Round-Trip Match', value: `${dec.result} == ${m} ✓`, highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'rsa',
          headers: ['Stage', 'Expression', 'Computed Value'],
          rows: [
            { cells: ['Public Key', `(e, n)`, `(${e}, ${n})`] },
            { cells: ['Private Key', `d`, d.toString()] },
            { cells: ['Encryption', `${m}^${e} mod ${n}`, enc.result.toString()] },
            { cells: ['Decryption', `${enc.result}^${d} mod ${n}`, dec.result.toString()], result: true },
          ],
          parties: [
            {
              name: 'Alice (Sender)',
              role: 'Sent C',
              values: [{ label: 'Original M', value: m.toString() }],
            },
            {
              name: 'Bob (Receiver)',
              role: 'Recovered M',
              values: [
                { label: 'Private d', value: d.toString(), secret: true },
                { label: 'Decrypted M′', value: dec.result.toString() },
              ],
              active: true,
            },
          ],
          equation: `M′ = ${enc.result}^${d} mod ${n} = ${dec.result}`,
          verdict: { label: `Round-Trip Verified: M = ${m} → C = ${enc.result} → M′ = ${dec.result}`, status: 'verified' },
        },
      },
    ];

    return {
      steps,
      summary: {
        inputSummary: `p=${p}, q=${q}, e=${e}, M=${m}`,
        outputSummary: `C=${enc.result} → M'=${dec.result}`,
        metrics: [
          { label: 'n / φ(n)', value: `${n} / ${phi}` },
          { label: 'Private d', value: d.toString() },
          { label: 'Ciphertext C', value: enc.result.toString() },
        ],
      },
    };
  },
  supporting: {
    theory: 'RSA security rests on the computational hardness of factoring n = p·q. Knowing p and q reveals φ(n) = (p-1)(q-1) and thus private exponent d = e⁻¹ mod φ(n).',
    terminology: [
      { term: 'Trapdoor One-Way Function', definition: 'Easy to compute M^e mod n, hard to invert without the trapdoor factors (p, q).' },
    ],
    pseudocode: [
      '1. Choose distinct primes p, q; n = p*q',
      '2. phi(n) = (p-1)*(q-1)',
      '3. Pick e coprime to phi(n)',
      '4. d = e^-1 mod phi(n)',
      '5. Encrypt: C = M^e mod n',
      '6. Decrypt: M = C^d mod n',
    ],
    observations: ['Textbook RSA is multiplicatively homomorphic: E(m1)·E(m2) ≡ E(m1·m2) (mod n), so OAEP padding is mandatory in practice.'],
    commonMistakes: ['Computing d = e⁻¹ mod n instead of mod φ(n).'],
    complexity: 'Encryption/decryption are O(log e) / O(log d) modular multiplications.',
    securityStatus: 'Secure with OAEP/PSS padding and ≥ 2048-bit primes.',
  },
};

// 9. DIFFIE-HELLMAN KEY EXCHANGE
export const diffieHellmanSpec: AlgorithmSpec = {
  slug: 'diffie-hellman',
  name: 'Diffie-Hellman Key Exchange Algorithm',
  unitId: 'unit-3',
  unitTitle: 'Unit 3: Number Theory and Public-Key Cryptography',
  category: 'Public-Key Cryptography',
  order: 9,
  purpose: 'Allows two parties to derive an identical shared secret key over a public channel using discrete logarithms modulo prime p.',
  legacyWarning: 'Unauthenticated Diffie-Hellman is vulnerable to Man-in-the-Middle attacks unless paired with digital signatures or certificates.',
  fields: [
    { key: 'p', label: 'Public Prime Modulus p', type: 'text', placeholder: '23' },
    { key: 'g', label: 'Public Generator g (2 ≤ g < p)', type: 'text', placeholder: '5' },
    { key: 'a', label: 'Alice Secret Private Key a', type: 'text', placeholder: '6' },
    { key: 'b', label: 'Bob Secret Private Key b', type: 'text', placeholder: '15' },
  ],
  defaultInputs: { p: '23', g: '5', a: '6', b: '15' },
  presets: [
    { name: 'Classic (p=23, g=5)', description: 'Alice a=6 (A=8), Bob b=15 (B=19) → Shared K=2', values: { p: '23', g: '5', a: '6', b: '15' } },
    { name: 'Larger Prime (p=353, g=3)', description: 'Alice a=97, Bob b=233 → Shared K=160', values: { p: '353', g: '3', a: '97', b: '233' } },
  ],
  generateExample: () => ({ p: '107', g: '2', a: '31', b: '54' }),
  legend: NT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const p = parseBigIntField(inputs.p);
    const g = parseBigIntField(inputs.g);
    const a = parseBigIntField(inputs.a);
    const b = parseBigIntField(inputs.b);
    if (p === null || p < 5n || p > 10n ** 12n || !isPrimeDeterministic(p)) {
      errors.p = 'p must be a prime ≥ 5.';
    }
    if (g === null || g < 2n || (p !== null && g >= p)) {
      errors.g = `g must satisfy 2 ≤ g < p.`;
    }
    if (a === null || a < 1n || (p !== null && a >= p)) {
      errors.a = `Alice private key a must be 1 ≤ a < p.`;
    }
    if (b === null || b < 1n || (p !== null && b >= p)) {
      errors.b = `Bob private key b must be 1 ≤ b < p.`;
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const p = parseBigIntField(inputs.p)!;
    const g = parseBigIntField(inputs.g)!;
    const a = parseBigIntField(inputs.a)!;
    const b = parseBigIntField(inputs.b)!;

    const A = modPowTrace(g, a, p).result;
    const B = modPowTrace(g, b, p).result;
    const Ka = modPowTrace(B, a, p).result;
    const Kb = modPowTrace(A, b, p).result;

    const steps: ExecutionStep[] = [
      {
        index: 0,
        phase: 'Public Parameters & Secrets',
        operation: 'Agree on (p, g) & Pick Secrets',
        title: `Public parameters p=${p}, g=${g}; Alice chooses a=${a}, Bob chooses b=${b}`,
        explanation: `Both parties agree openly on prime p=${p} and base g=${g}. Each selects a private integer never sent over the network.`,
        pseudocodeLine: [1, 2],
        stateBefore: { p: p.toString(), g: g.toString() },
        stateAfter: { aliceSecret: a.toString(), bobSecret: b.toString() },
        activeInputs: { p: p.toString(), g: g.toString() },
        derivedValues: {},
        changedElements: ['params'],
        relations: [],
        auxiliary: [{ label: 'Public Domain', value: `(p=${p}, g=${g})`, highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'dh',
          headers: ['Party', 'Secret Exponent', 'Public Value Sent', 'Shared Key'],
          rows: [
            { cells: ['Alice', `a = ${a}`, 'pending', 'pending'] },
            { cells: ['Bob', `b = ${b}`, 'pending', 'pending'] },
          ],
          parties: [
            { name: 'Alice', role: 'Initiator', values: [{ label: 'Secret a', value: a.toString(), secret: true }], active: true },
            { name: 'Bob', role: 'Responder', values: [{ label: 'Secret b', value: b.toString(), secret: true }], active: true },
          ],
        },
      },
      {
        index: 1,
        phase: 'Compute Public Shares',
        operation: 'Compute A = g^a mod p, B = g^b mod p',
        title: `Alice computes A = ${g}^${a} mod ${p} = ${A}; Bob computes B = ${g}^${b} mod ${p} = ${B}`,
        explanation: `Finding A from (g, a, p) is fast, whereas recovering a from (g, A, p) is the hard Discrete Logarithm Problem.`,
        pseudocodeLine: [3, 4],
        stateBefore: { a: a.toString(), b: b.toString() },
        stateAfter: { A: A.toString(), B: B.toString() },
        activeInputs: { g: g.toString(), p: p.toString() },
        derivedValues: { A: A.toString(), B: B.toString() },
        changedElements: ['A', 'B'],
        relations: [],
        auxiliary: [
          { label: 'Alice Public A', value: `${g}^${a} mod ${p} = ${A}`, highlight: true },
          { label: 'Bob Public B', value: `${g}^${b} mod ${p} = ${B}`, highlight: true },
        ],
        visual: {
          kind: 'number-theory',
          variant: 'dh',
          headers: ['Party', 'Secret Exponent', 'Public Value Sent', 'Shared Key'],
          rows: [
            { cells: ['Alice', `a = ${a}`, `A = ${A}`, 'pending'], active: true },
            { cells: ['Bob', `b = ${b}`, `B = ${B}`, 'pending'], active: true },
          ],
          parties: [
            {
              name: 'Alice',
              role: 'Sends A → Bob',
              values: [
                { label: 'Secret a', value: a.toString(), secret: true },
                { label: 'Public A', value: A.toString() },
              ],
              active: true,
            },
            {
              name: 'Bob',
              role: 'Sends B → Alice',
              values: [
                { label: 'Secret b', value: b.toString(), secret: true },
                { label: 'Public B', value: B.toString() },
              ],
              active: true,
            },
          ],
          equation: `A = ${A} ⇄ B = ${B} (eavesdropper sees p, g, A, B only)`,
        },
      },
      {
        index: 2,
        phase: 'Derive Shared Secret',
        operation: 'Compute K = B^a mod p = A^b mod p',
        title: `Shared Secret Established: K = ${Ka} (Alice) == ${Kb} (Bob)`,
        explanation: `Alice computes B^a mod p = ${B}^${a} mod ${p} = ${Ka}. Bob computes A^b mod p = ${A}^${b} mod ${p} = ${Kb}. Both equal g^(a·b) mod p = ${Ka}!`,
        pseudocodeLine: [5, 6],
        stateBefore: { A: A.toString(), B: B.toString() },
        stateAfter: { sharedAlice: Ka.toString(), sharedBob: Kb.toString() },
        activeInputs: {},
        derivedValues: { sharedSecret: Ka.toString() },
        changedElements: ['sharedKey'],
        relations: [],
        auxiliary: [{ label: 'Shared Secret K', value: `g^(a·b) mod p = ${Ka}`, highlight: true }],
        visual: {
          kind: 'number-theory',
          variant: 'dh',
          headers: ['Party', 'Secret Exponent', 'Received Public', 'Derived Shared Key'],
          rows: [
            { cells: ['Alice', `a = ${a}`, `B = ${B}`, `${B}^${a} mod ${p} = ${Ka}`], result: true },
            { cells: ['Bob', `b = ${b}`, `A = ${A}`, `${A}^${b} mod ${p} = ${Kb}`], result: true },
          ],
          parties: [
            {
              name: 'Alice',
              role: 'Computes B^a mod p',
              values: [
                { label: 'Secret a', value: a.toString(), secret: true },
                { label: 'Shared Key K', value: Ka.toString() },
              ],
            },
            {
              name: 'Bob',
              role: 'Computes A^b mod p',
              values: [
                { label: 'Secret b', value: b.toString(), secret: true },
                { label: 'Shared Key K', value: Kb.toString() },
              ],
            },
          ],
          equation: `K = (${g}^${b})^${a} ≡ (${g}^${a})^${b} ≡ ${Ka} (mod ${p})`,
          verdict: { label: `Shared Secret Agreement: K = ${Ka}`, status: 'verified' },
        },
      },
    ];

    return {
      steps,
      summary: {
        inputSummary: `p=${p}, g=${g}, a=${a}, b=${b}`,
        outputSummary: `A=${A}, B=${B}, Shared K=${Ka}`,
        metrics: [
          { label: 'Public Shares (A, B)', value: `(${A}, ${B})` },
          { label: 'Shared Secret K', value: Ka.toString() },
        ],
      },
    };
  },
  supporting: {
    theory: 'Diffie-Hellman allows two parties with no prior shared secrets to establish a common symmetric key over an insecure channel, relying on the Computational Diffie-Hellman (CDH) and Discrete Logarithm assumptions.',
    terminology: [{ term: 'Ephemeral Diffie-Hellman (DHE / ECDHE)', definition: 'Generating fresh secrets (a, b) per session to achieve Forward Secrecy.' }],
    pseudocode: [
      '1. Publicly agree on prime p and generator g',
      '2. Alice picks secret a; sends A = g^a mod p',
      '3. Bob picks secret b; sends B = g^b mod p',
      '4. Alice computes K = B^a mod p',
      '5. Bob computes K = A^b mod p  // both equal g^(a*b) mod p',
    ],
    observations: ['An eavesdropper observing p, g, A, B cannot compute g^(ab) mod p without solving discrete logs.'],
    commonMistakes: ['Deploying raw DH without signatures/certificates—allowing a Man-in-the-Middle to intercept A and B.'],
    complexity: 'Two modular exponentiations O(log p) per party.',
    securityStatus: 'ECDHE is the standard key exchange in TLS 1.3.',
  },
};

export const UNIT3_ALGORITHMS: AlgorithmSpec[] = [
  euclideanAlgorithmSpec,
  extendedEuclideanSpec,
  fermatsLittleTheoremSpec,
  eulersTheoremSpec,
  crtSpec,
  trialDivisionSpec,
  fermatPrimalitySpec,
  rsaAlgorithmSpec,
  diffieHellmanSpec,
];
