import { AlgorithmSpec, ExecutionStep } from './types';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

function modInverse(a: number, m: number): number | null {
  const target = mod(a, m);
  for (let x = 1; x < m; x++) {
    if ((target * x) % m === 1) return x;
  }
  return null;
}

function cleanAlpha(text: string): string {
  return text.toUpperCase().replace(/[^A-Z]/g, '');
}

const DEFAULT_LEGEND = [
  { colorClass: 'bg-sky-600 text-white', symbol: 'ACTIVE', label: 'Active element / step source' },
  { colorClass: 'bg-amber-500 text-white', symbol: 'DERIVE', label: 'Key / intermediate operation' },
  { colorClass: 'bg-emerald-600 text-white', symbol: 'OUTPUT', label: 'Transformed result' },
];

// 1. CAESAR CIPHER
export const caesarCipherSpec: AlgorithmSpec = {
  slug: 'caesar-cipher',
  name: 'Caesar Cipher',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 1,
  purpose: 'Shifts each alphabetical letter forward or backward by a fixed integer key modulo 26.',
  legacyWarning: 'Educational cipher only: only 25 non-trivial keys exist and it can be broken instantly by brute force or frequency analysis.',
  fields: [
    { key: 'text', label: 'Input Text', type: 'text', placeholder: 'HELLO SECURITY', helperText: 'Alphabetic characters A-Z are shifted; spaces are preserved.' },
    { key: 'shift', label: 'Shift Key (0–25)', type: 'number', min: 0, max: 25, helperText: 'Integer shift modulo 26.' },
    {
      key: 'mode',
      label: 'Operation',
      type: 'select',
      options: [
        { label: 'Encrypt (+k mod 26)', value: 'encrypt' },
        { label: 'Decrypt (-k mod 26)', value: 'decrypt' },
      ],
    },
  ],
  defaultInputs: { text: 'HELLO', shift: '3', mode: 'encrypt' },
  presets: [
    { name: 'Classic Shift 3 (HELLO)', description: 'Julius Caesar standard shift of 3 → KHOOR', values: { text: 'HELLO', shift: '3', mode: 'encrypt' } },
    { name: 'NETWORK (+3)', description: 'Shifts each letter forward by 3 → QHWZRUN', values: { text: 'NETWORK', shift: '3', mode: 'encrypt' } },
    { name: 'ROT13', description: 'Self-inverse shift of 13', values: { text: 'CIPHER', shift: '13', mode: 'encrypt' } },
    { name: 'Decrypt Example', description: 'Recover plaintext from shift 3', values: { text: 'KHOOR', shift: '3', mode: 'decrypt' } },
  ],
  generateExample: () => {
    const words = ['SECURITY', 'CRYPTO', 'PRIVACY', 'MODULO', 'PROTOCOL'];
    const word = words[Math.floor(Math.random() * words.length)];
    const shift = String(Math.floor(Math.random() * 20) + 2);
    return { text: word, shift, mode: 'encrypt' };
  },
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const cleaned = cleanAlpha(inputs.text || '');
    if (!cleaned.length) {
      errors.text = 'Enter at least one letter (A–Z).';
    } else if (cleaned.length > 24) {
      errors.text = 'Limit input to 24 letters so every character step stays clear.';
    }
    const shift = Number(inputs.shift);
    if (!Number.isInteger(shift) || shift < 0 || shift > 25) {
      errors.shift = 'Shift key must be an integer between 0 and 25.';
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const raw = (inputs.text || '').toUpperCase().replace(/[^A-Z]/g, '');
    const k = Number(inputs.shift);
    const isDecrypt = inputs.mode === 'decrypt';
    const effectiveShift = isDecrypt ? -k : k;
    const chars = raw.split('');
    const outChars: string[] = [];
    const steps: ExecutionStep[] = [];

    const shiftedAlphabet = ALPHABET.split('').map((_, idx) => ALPHABET[mod(idx + k, 26)]);

    steps.push({
      index: 0,
      phase: 'Initialization',
      operation: 'Build Shifted Alphabet',
      title: `Initialize shift key k = ${k}`,
      explanation: isDecrypt
        ? `Decrypting shifts each letter backward by ${k} positions modulo 26: P = (C - ${k}) mod 26.`
        : `Encrypting shifts each letter forward by ${k} positions modulo 26: C = (P + ${k}) mod 26.`,
      pseudocodeLine: 1,
      stateBefore: { text: raw, key: k, output: '' },
      stateAfter: { text: raw, key: k, shiftedAlphabet: shiftedAlphabet.join('') },
      activeInputs: { text: raw, shift: k, mode: inputs.mode },
      derivedValues: { effectiveShift },
      changedElements: ['shifted-alphabet'],
      relations: [],
      auxiliary: [
        { label: 'Formula', value: isDecrypt ? `P = (C - ${k}) mod 26` : `C = (P + ${k}) mod 26`, highlight: true },
        { label: 'Alphabet Size', value: '26 (A=0 .. Z=25)' },
      ],
      visual: {
        kind: 'cipher-grid',
        mode: 'substitution',
        inputTokens: chars.map((c, idx) => ({ id: `in-${idx}`, label: c, sub: String(ALPHABET.indexOf(c)), state: 'idle' })),
        outputTokens: chars.map((_, idx) => ({ id: `out-${idx}`, label: '?', state: 'idle' })),
        grid: {
          title: 'Substitution Mapping (A–Z)',
          rowHeaders: ['Plain A–M', 'Cipher', 'Plain N–Z', 'Cipher'],
          cells: [
            ALPHABET.slice(0, 13).split('').map((c) => ({ id: `p-${c}`, value: c, highlight: 'muted' })),
            shiftedAlphabet.slice(0, 13).map((c, idx) => ({ id: `c-${idx}`, value: c, highlight: 'secondary' })),
            ALPHABET.slice(13).split('').map((c) => ({ id: `p2-${c}`, value: c, highlight: 'muted' })),
            shiftedAlphabet.slice(13).map((c, idx) => ({ id: `c2-${idx}`, value: c, highlight: 'secondary' })),
          ],
        },
        formula: isDecrypt ? `P_i = (C_i - ${k}) mod 26` : `C_i = (P_i + ${k}) mod 26`,
      },
    });

    chars.forEach((ch, idx) => {
      const pIdx = ALPHABET.indexOf(ch);
      const rawSum = pIdx + effectiveShift;
      const cIdx = mod(rawSum, 26);
      const outChar = ALPHABET[cIdx];
      const prevOut = outChars.join('');
      outChars.push(outChar);

      steps.push({
        index: steps.length,
        phase: 'Character Substitution',
        operation: `Shift "${ch}"`,
        title: `Map '${ch}' (${pIdx}) → '${outChar}' (${cIdx})`,
        explanation: `'${ch}' has alphabet index ${pIdx}. Computing (${pIdx} ${isDecrypt ? '-' : '+'} ${k}) mod 26 = ${rawSum} mod 26 = ${cIdx}, which maps to '${outChar}'.`,
        pseudocodeLine: [3, 4],
        stateBefore: { index: idx, char: ch, outputSoFar: prevOut || '(empty)' },
        stateAfter: { index: idx, outChar, outputSoFar: outChars.join('') },
        activeInputs: { char: ch, numericIndex: pIdx, shift: k },
        derivedValues: { rawSum, modResult: cIdx, outChar },
        changedElements: [`out-${idx}`],
        relations: [{ from: `in-${idx}`, to: `out-${idx}`, label: `${effectiveShift >= 0 ? '+' : ''}${effectiveShift} mod 26` }],
        auxiliary: [
          { label: 'Input Index', value: `${ch} = ${pIdx}` },
          { label: 'Computation', value: `(${pIdx} ${isDecrypt ? '-' : '+'} ${k}) mod 26 = ${cIdx}`, highlight: true },
          { label: 'Result', value: `${outChar} (${cIdx})` },
        ],
        visual: {
          kind: 'cipher-grid',
          mode: 'substitution',
          inputTokens: chars.map((c, i) => ({
            id: `in-${i}`,
            label: c,
            sub: String(ALPHABET.indexOf(c)),
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          outputTokens: chars.map((_, i) => ({
            id: `out-${i}`,
            label: i <= idx ? outChars[i] : '?',
            sub: i <= idx ? String(ALPHABET.indexOf(outChars[i])) : undefined,
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          grid: {
            title: 'Alphabet Mapping Table',
            rowHeaders: ['Plain A–M', 'Cipher', 'Plain N–Z', 'Cipher'],
            cells: [
              ALPHABET.slice(0, 13).split('').map((c, j) => ({
                id: `p-${j}`,
                value: c,
                highlight: (isDecrypt ? shiftedAlphabet[j] === ch : c === ch) ? 'primary' : 'muted',
              })),
              shiftedAlphabet.slice(0, 13).map((c, j) => ({
                id: `s-${j}`,
                value: c,
                highlight: (isDecrypt ? c === ch : ALPHABET[j] === ch) ? 'result' : 'secondary',
              })),
              ALPHABET.slice(13).split('').map((c, j) => ({
                id: `p2-${j}`,
                value: c,
                highlight: (isDecrypt ? shiftedAlphabet[j + 13] === ch : c === ch) ? 'primary' : 'muted',
              })),
              shiftedAlphabet.slice(13).map((c, j) => ({
                id: `s2-${j}`,
                value: c,
                highlight: (isDecrypt ? c === ch : ALPHABET[j + 13] === ch) ? 'result' : 'secondary',
              })),
            ],
          },
          formula: `(${pIdx} ${isDecrypt ? '-' : '+'} ${k}) mod 26 = ${cIdx} → '${outChar}'`,
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: `${raw} (shift ${k}, ${inputs.mode})`,
        outputSummary: outChars.join(''),
        metrics: [
          { label: 'Characters', value: String(chars.length) },
          { label: 'Key Space', value: '26 keys' },
          { label: 'Final Output', value: outChars.join('') },
        ],
      },
    };
  },
  supporting: {
    theory: 'The Caesar cipher is a monoalphabetic additive cipher where every letter in the alphabet is shifted by the same fixed offset modulo 26.',
    terminology: [
      { term: 'Modulo 26', definition: 'Wrap-around arithmetic keeping indices in 0..25 (A=0 through Z=25).' },
      { term: 'Key Space', definition: 'Total number of possible keys; only 26 here (25 effective shifts).' },
    ],
    pseudocode: [
      '1. key <- shift mod 26',
      '2. for each character ch in input:',
      '3.   idx <- index(ch) in 0..25',
      '4.   out <- alphabet[(idx + key) mod 26]  // or - key for decrypt',
      '5. return joined output',
    ],
    observations: [
      'A shift of 13 (ROT13) is its own inverse because 13 + 13 = 26 ≡ 0 (mod 26).',
      'Letter frequencies are merely shifted sideways, preserving the characteristic frequency profile of English.',
    ],
    commonMistakes: [
      'Forgetting wrap-around on negative numbers during decryption (e.g., (1 - 3) mod 26 must be 24, not -2).',
      'Confusing 1-based letter numbering (A=1) with 0-based modular arithmetic (A=0).',
    ],
    complexity: 'O(n) time and O(n) space for a message of length n.',
    securityStatus: 'Completely broken (Legacy). Vulnerable to 25-key brute force and frequency analysis.',
  },
};

// 2. MONOALPHABETIC CIPHER
export const monoalphabeticCipherSpec: AlgorithmSpec = {
  slug: 'monoalphabetic-cipher',
  name: 'Monoalphabetic Cipher',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 2,
  purpose: 'Substitutes each plaintext letter using an arbitrary fixed 26-letter permutation.',
  legacyWarning: 'Educational cipher only: despite having 26! keys, single-letter frequency distribution leaks the substitution.',
  fields: [
    { key: 'text', label: 'Input Text', type: 'text', placeholder: 'ATTACKATDAWN' },
    {
      key: 'key',
      label: '26-Letter Permutation Key',
      type: 'text',
      placeholder: 'QWERTYUIOPASDFGHJKLZXCVBNM',
      helperText: 'Must contain each letter A–Z exactly once.',
    },
    {
      key: 'mode',
      label: 'Operation',
      type: 'select',
      options: [
        { label: 'Encrypt (A–Z → Key)', value: 'encrypt' },
        { label: 'Decrypt (Key → A–Z)', value: 'decrypt' },
      ],
    },
  ],
  defaultInputs: {
    text: 'HELLO',
    key: 'QWERTYUIOPASDFGHJKLZXCVBNM',
    mode: 'encrypt',
  },
  presets: [
    {
      name: 'HELLO (QWERTY Map)',
      description: 'Notice LL maps to SS (frequency leak!)',
      values: { text: 'HELLO', key: 'QWERTYUIOPASDFGHJKLZXCVBNM', mode: 'encrypt' },
    },
    {
      name: 'Atbash (Reversed)',
      description: 'A↔Z, B↔Y mirror substitution',
      values: { text: 'CIPHER', key: 'ZYXWVUTSRQPONMLKJIHGFEDCBA', mode: 'encrypt' },
    },
  ],
  generateExample: () => {
    const arr = ALPHABET.split('');
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return { text: 'CONFIDENTIAL', key: arr.join(''), mode: 'encrypt' };
  },
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const text = cleanAlpha(inputs.text || '');
    if (!text.length) errors.text = 'Enter at least one letter (A–Z).';
    else if (text.length > 20) errors.text = 'Limit input to 20 letters for clear step inspection.';

    const key = cleanAlpha(inputs.key || '');
    const unique = new Set(key.split(''));
    if (key.length !== 26 || unique.size !== 26) {
      errors.key = 'Key must be a valid permutation of all 26 unique letters A–Z.';
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const raw = cleanAlpha(inputs.text || '');
    const key = cleanAlpha(inputs.key || '');
    const isDecrypt = inputs.mode === 'decrypt';
    const chars = raw.split('');
    const outChars: string[] = [];
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'Key Table Setup',
      operation: 'Verify Bijection',
      title: 'Validate 26-letter substitution bijection',
      explanation: `Each plaintext letter A–Z maps uniquely to one letter in the permutation key. Key space size is 26! ≈ 4 × 10^26.`,
      pseudocodeLine: 1,
      stateBefore: { text: raw, key },
      stateAfter: { mappingReady: 'true', direction: isDecrypt ? 'Key → A-Z' : 'A-Z → Key' },
      activeInputs: { text: raw, key },
      derivedValues: { keySpace: '26! (4.03e26)' },
      changedElements: ['lookup-table'],
      relations: [],
      auxiliary: [{ label: 'Mode', value: isDecrypt ? 'Inverse lookup' : 'Forward lookup', highlight: true }],
      visual: {
        kind: 'cipher-grid',
        mode: 'substitution',
        inputTokens: chars.map((c, i) => ({ id: `in-${i}`, label: c, state: 'idle' })),
        outputTokens: chars.map((_, i) => ({ id: `out-${i}`, label: '?', state: 'idle' })),
        grid: {
          title: 'Bijection Table (Plain ↔ Cipher)',
          rowHeaders: ['Plain A–M', 'Cipher', 'Plain N–Z', 'Cipher'],
          cells: [
            ALPHABET.slice(0, 13).split('').map((c, i) => ({ id: `p1-${i}`, value: c, highlight: 'muted' })),
            key.slice(0, 13).split('').map((c, i) => ({ id: `k1-${i}`, value: c, highlight: 'secondary' })),
            ALPHABET.slice(13).split('').map((c, i) => ({ id: `p2-${i}`, value: c, highlight: 'muted' })),
            key.slice(13).split('').map((c, i) => ({ id: `k2-${i}`, value: c, highlight: 'secondary' })),
          ],
        },
      },
    });

    chars.forEach((ch, idx) => {
      const mapped = isDecrypt ? ALPHABET[key.indexOf(ch)] : key[ALPHABET.indexOf(ch)];
      outChars.push(mapped);
      steps.push({
        index: steps.length,
        phase: 'Substitution',
        operation: `Substitute '${ch}'`,
        title: `Lookup '${ch}' → '${mapped}'`,
        explanation: isDecrypt
          ? `Find '${ch}' at position ${key.indexOf(ch)} in the cipher key, which corresponds to plaintext '${mapped}'.`
          : `Find '${ch}' at position ${ALPHABET.indexOf(ch)} in A–Z, and read cipher letter '${mapped}'.`,
        pseudocodeLine: [3, 4],
        stateBefore: { position: idx, char: ch, output: outChars.slice(0, idx).join('') },
        stateAfter: { position: idx, mapped, output: outChars.join('') },
        activeInputs: { char: ch },
        derivedValues: { mapped, tableIndex: isDecrypt ? key.indexOf(ch) : ALPHABET.indexOf(ch) },
        changedElements: [`out-${idx}`],
        relations: [{ from: `in-${idx}`, to: `out-${idx}`, label: 'bijection' }],
        auxiliary: [{ label: 'Output so far', value: outChars.join(''), highlight: true }],
        visual: {
          kind: 'cipher-grid',
          mode: 'substitution',
          inputTokens: chars.map((c, i) => ({
            id: `in-${i}`,
            label: c,
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          outputTokens: chars.map((_, i) => ({
            id: `out-${i}`,
            label: i <= idx ? outChars[i] : '?',
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          grid: {
            title: 'Bijection Lookup',
            rowHeaders: ['Plain A–M', 'Cipher', 'Plain N–Z', 'Cipher'],
            cells: [
              ALPHABET.slice(0, 13).split('').map((c, i) => ({
                id: `p1-${i}`,
                value: c,
                highlight: (isDecrypt ? mapped === c : ch === c) ? 'primary' : 'muted',
              })),
              key.slice(0, 13).split('').map((c, i) => ({
                id: `k1-${i}`,
                value: c,
                highlight: (isDecrypt ? ch === c : mapped === c) ? 'result' : 'secondary',
              })),
              ALPHABET.slice(13).split('').map((c, i) => ({
                id: `p2-${i}`,
                value: c,
                highlight: (isDecrypt ? mapped === c : ch === c) ? 'primary' : 'muted',
              })),
              key.slice(13).split('').map((c, i) => ({
                id: `k2-${i}`,
                value: c,
                highlight: (isDecrypt ? ch === c : mapped === c) ? 'result' : 'secondary',
              })),
            ],
          },
          formula: `${ch} ↦ ${mapped}`,
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: raw,
        outputSummary: outChars.join(''),
        metrics: [
          { label: 'Key Space', value: '26! ≈ 4×10^26' },
          { label: 'Final Output', value: outChars.join('') },
        ],
      },
    };
  },
  supporting: {
    theory: 'A monoalphabetic cipher uses a fixed permutation of all 26 letters so each plaintext letter always maps to the same ciphertext letter.',
    terminology: [
      { term: 'Bijection', definition: 'A 1-to-1 and onto mapping guaranteeing unique decryption.' },
      { term: 'Frequency Analysis', definition: 'Counting letter frequencies (e.g., E ≈ 12.7% in English) to recover the permutation.' },
    ],
    pseudocode: [
      '1. Validate permutation key of length 26 with unique A..Z',
      '2. For each letter ch in plaintext:',
      '3.   idx <- position of ch in source alphabet',
      '4.   append target_alphabet[idx] to output',
    ],
    observations: [
      'Repeated plaintext letters always produce identical ciphertext letters, leaking word patterns (e.g., "ATTACK" → "QZZQEA").',
    ],
    commonMistakes: [
      'Using a non-bijective key with duplicate letters, making decryption ambiguous.',
    ],
    complexity: 'O(n) encryption/decryption with O(1) lookup table.',
    securityStatus: 'Insecure (Legacy). Easily broken via single-letter and digraph frequency analysis.',
  },
};

// 3. PLAYFAIR CIPHER
function buildPlayfairMatrix(key: string): string[][] {
  const cleaned = cleanAlpha(key).replace(/J/g, 'I');
  const seen = new Set<string>();
  const seq: string[] = [];
  for (const ch of cleaned + ALPHABET.replace('J', '')) {
    if (!seen.has(ch)) {
      seen.add(ch);
      seq.push(ch);
    }
  }
  const matrix: string[][] = [];
  for (let r = 0; r < 5; r++) {
    matrix.push(seq.slice(r * 5, r * 5 + 5));
  }
  return matrix;
}

function findPos(matrix: string[][], ch: string): { r: number; c: number } {
  const target = ch === 'J' ? 'I' : ch;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (matrix[r][c] === target) return { r, c };
    }
  }
  return { r: 0, c: 0 };
}

function preparePlayfairDigraphs(text: string, isDecrypt: boolean): string[] {
  const cleaned = cleanAlpha(text).replace(/J/g, 'I');
  if (isDecrypt) {
    const pairs: string[] = [];
    for (let i = 0; i < cleaned.length; i += 2) {
      pairs.push(cleaned[i] + (cleaned[i + 1] ?? 'X'));
    }
    return pairs;
  }
  const pairs: string[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const a = cleaned[i];
    const b = cleaned[i + 1];
    if (!b) {
      pairs.push(a + (a === 'X' ? 'Q' : 'X'));
      i += 1;
    } else if (a === b) {
      pairs.push(a + (a === 'X' ? 'Q' : 'X'));
      i += 1;
    } else {
      pairs.push(a + b);
      i += 2;
    }
  }
  return pairs;
}

export const playfairCipherSpec: AlgorithmSpec = {
  slug: 'playfair-cipher',
  name: 'Playfair Cipher',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 3,
  purpose: 'Encrypts pairs of letters (digraphs) using a 5×5 key square to flatten single-letter frequencies.',
  legacyWarning: 'Historical cipher only: digraph frequency analysis breaks Playfair on moderate ciphertexts.',
  fields: [
    { key: 'text', label: 'Plaintext / Ciphertext', type: 'text', placeholder: 'BALLOON' },
    { key: 'key', label: 'Keyword', type: 'text', placeholder: 'MONARCHY' },
    {
      key: 'mode',
      label: 'Operation',
      type: 'select',
      options: [
        { label: 'Encrypt', value: 'encrypt' },
        { label: 'Decrypt', value: 'decrypt' },
      ],
    },
  ],
  defaultInputs: { text: 'BALLOON', key: 'MONARCHY', mode: 'encrypt' },
  presets: [
    { name: 'MONARCHY + BALLOON', description: 'Demonstrates double-letter X insertion', values: { text: 'BALLOON', key: 'MONARCHY', mode: 'encrypt' } },
    { name: 'INSTRUMENTS', description: 'Classic textbook Playfair example', values: { text: 'INSTRUMENTS', key: 'MONARCHY', mode: 'encrypt' } },
  ],
  generateExample: () => ({ text: 'HIDETHEGOLD', key: 'PLAYFAIREXAMPLE', mode: 'encrypt' }),
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const t = cleanAlpha(inputs.text || '');
    const k = cleanAlpha(inputs.key || '');
    if (!t.length) errors.text = 'Enter at least one letter (A–Z).';
    else if (t.length > 20) errors.text = 'Limit input to 20 letters.';
    if (!k.length) errors.key = 'Enter an alphabetic keyword.';
    if (inputs.mode === 'decrypt' && t.length % 2 !== 0) {
      errors.text = 'Ciphertext for Playfair decryption must have an even number of letters.';
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const isDecrypt = inputs.mode === 'decrypt';
    const matrix = buildPlayfairMatrix(inputs.key || '');
    const digraphs = preparePlayfairDigraphs(inputs.text || '', isDecrypt);
    const outPairs: string[] = [];
    const steps: ExecutionStep[] = [];
    const dir = isDecrypt ? -1 : 1;

    const renderMatrix = (
      p1?: { r: number; c: number },
      p2?: { r: number; c: number },
      q1?: { r: number; c: number },
      q2?: { r: number; c: number }
    ) => ({
      title: '5×5 Key Square (I/J merged)',
      headers: ['Col 0', 'Col 1', 'Col 2', 'Col 3', 'Col 4'],
      rowHeaders: ['Row 0', 'Row 1', 'Row 2', 'Row 3', 'Row 4'],
      cells: matrix.map((row, r) =>
        row.map((val, c) => {
          const isSrc = (p1 && p1.r === r && p1.c === c) || (p2 && p2.r === r && p2.c === c);
          const isDst = (q1 && q1.r === r && q1.c === c) || (q2 && q2.r === r && q2.c === c);
          return {
            id: `cell-${r}-${c}`,
            value: val === 'I' ? 'I/J' : val,
            highlight: isSrc ? ('primary' as const) : isDst ? ('result' as const) : undefined,
          };
        })
      ),
    });

    steps.push({
      index: 0,
      phase: 'Key Matrix & Digraphs',
      operation: 'Construct 5×5 Square',
      title: `Build 5×5 matrix from "${cleanAlpha(inputs.key || '')}" and split digraphs`,
      explanation: `Fill the 5×5 grid with unique keyword letters (treating J as I), then remaining letters. Split input into digraphs [${digraphs.join(', ')}], inserting 'X' between repeated letters.`,
      pseudocodeLine: [1, 2],
      stateBefore: { rawText: cleanAlpha(inputs.text || ''), key: cleanAlpha(inputs.key || '') },
      stateAfter: { digraphs: digraphs.join(' '), matrixRow0: matrix[0].join('') },
      activeInputs: { key: cleanAlpha(inputs.key || ''), digraphCount: digraphs.length },
      derivedValues: { digraphs: digraphs.join(' ') },
      changedElements: ['matrix'],
      relations: [],
      auxiliary: [{ label: 'Digraphs', value: digraphs.join(' · '), highlight: true }],
      visual: {
        kind: 'cipher-grid',
        mode: 'playfair',
        inputTokens: digraphs.map((d, i) => ({ id: `in-${i}`, label: d, state: 'idle' })),
        outputTokens: digraphs.map((_, i) => ({ id: `out-${i}`, label: '??', state: 'idle' })),
        grid: renderMatrix(),
      },
    });

    digraphs.forEach((pair, idx) => {
      const a = pair[0];
      const b = pair[1];
      const p1 = findPos(matrix, a);
      const p2 = findPos(matrix, b);
      let q1: { r: number; c: number };
      let q2: { r: number; c: number };
      let rule = '';

      if (p1.r === p2.r) {
        rule = `Same Row (${p1.r}): shift columns ${isDecrypt ? 'left' : 'right'} mod 5`;
        q1 = { r: p1.r, c: mod(p1.c + dir, 5) };
        q2 = { r: p2.r, c: mod(p2.c + dir, 5) };
      } else if (p1.c === p2.c) {
        rule = `Same Column (${p1.c}): shift rows ${isDecrypt ? 'up' : 'down'} mod 5`;
        q1 = { r: mod(p1.r + dir, 5), c: p1.c };
        q2 = { r: mod(p2.r + dir, 5), c: p2.c };
      } else {
        rule = `Rectangle Rule: swap columns (${p1.r},${p2.c}) & (${p2.r},${p1.c})`;
        q1 = { r: p1.r, c: p2.c };
        q2 = { r: p2.r, c: p1.c };
      }

      const outPair = matrix[q1.r][q1.c] + matrix[q2.r][q2.c];
      outPairs.push(outPair);

      steps.push({
        index: steps.length,
        phase: 'Digraph Substitution',
        operation: `Transform "${pair}"`,
        title: `Digraph '${pair}' → '${outPair}'`,
        explanation: `${a} is at (${p1.r},${p1.c}) and ${b} is at (${p2.r},${p2.c}). Applying ${rule} yields ${outPair[0]} at (${q1.r},${q1.c}) and ${outPair[1]} at (${q2.r},${q2.c}).`,
        pseudocodeLine: [4, 5, 6],
        stateBefore: { digraph: pair, outputSoFar: outPairs.slice(0, idx).join('') },
        stateAfter: { outPair, outputSoFar: outPairs.join('') },
        activeInputs: { digraph: pair },
        derivedValues: { rule, outPair },
        changedElements: [`out-${idx}`],
        relations: [{ from: `in-${idx}`, to: `out-${idx}`, label: rule.split(':')[0] }],
        auxiliary: [
          { label: 'Rule Applied', value: rule, highlight: true },
          { label: 'Coordinates', value: `(${p1.r},${p1.c}),(${p2.r},${p2.c}) → (${q1.r},${q1.c}),(${q2.r},${q2.c})` },
        ],
        visual: {
          kind: 'cipher-grid',
          mode: 'playfair',
          inputTokens: digraphs.map((d, i) => ({
            id: `in-${i}`,
            label: d,
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          outputTokens: digraphs.map((_, i) => ({
            id: `out-${i}`,
            label: i <= idx ? outPairs[i] : '??',
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          grid: renderMatrix(p1, p2, q1, q2),
          formula: `${pair} → ${outPair} (${rule.split(':')[0]})`,
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: `${digraphs.join(' ')}`,
        outputSummary: outPairs.join(''),
        metrics: [
          { label: 'Digraph Count', value: String(digraphs.length) },
          { label: 'Output', value: outPairs.join('') },
        ],
      },
    };
  },
  supporting: {
    theory: 'The Playfair cipher encrypts pairs of letters (digraphs) using a 5×5 key table, hiding single-letter frequency counts across 25×25 = 625 possible digraphs.',
    terminology: [
      { term: 'Digraph', definition: 'A pair of consecutive letters processed together.' },
      { term: 'Filler Letter', definition: 'An inserted X (or Q) separating identical adjacent letters or padding an odd-length plaintext.' },
    ],
    pseudocode: [
      '1. Build 5x5 key matrix merging I and J',
      '2. Split plaintext into digraphs (insert X between duplicates)',
      '3. For each pair (a, b):',
      '4.   if same row: shift right (left on decrypt) mod 5',
      '5.   if same col: shift down (up on decrypt) mod 5',
      '6.   else: form rectangle and take opposite corners on same rows',
    ],
    observations: [
      'Playfair digraphs preserve symmetry: if AB encrypts to XY, then BA encrypts to YX under the rectangle rule.',
    ],
    commonMistakes: [
      'Forgetting to insert X between identical letters *within* a digraph (e.g., LL in BALLOON becomes LX LO ON, not LL OO NX).',
    ],
    complexity: 'O(n) time and O(1) key matrix space.',
    securityStatus: 'Historical (Legacy). Broken via digraph frequency analysis and known-plaintext cribs.',
  },
};

// 4. HILL CIPHER (2x2 Matrix mod 26)
function parseMatrix2x2(str: string): number[][] | null {
  const parts = str
    .trim()
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n))) return null;
  return [
    [mod(parts[0], 26), mod(parts[1], 26)],
    [mod(parts[2], 26), mod(parts[3], 26)],
  ];
}

export const hillCipherSpec: AlgorithmSpec = {
  slug: 'hill-cipher',
  name: 'Hill Cipher',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 4,
  purpose: 'Applies linear algebra matrix multiplication modulo 26 over blocks of plaintext letters.',
  legacyWarning: 'Educational cipher only: vulnerable to known-plaintext attacks using linear equation solving mod 26.',
  fields: [
    { key: 'text', label: 'Input Text (even length padded with X)', type: 'text', placeholder: 'HELP' },
    {
      key: 'matrix',
      label: '2×2 Key Matrix (a b c d)',
      type: 'text',
      placeholder: '3 3 2 5',
      helperText: '4 integers separated by spaces. Determinant must be coprime to 26 (gcd(det,26)=1).',
    },
    {
      key: 'mode',
      label: 'Operation',
      type: 'select',
      options: [
        { label: 'Encrypt (C = K·P mod 26)', value: 'encrypt' },
        { label: 'Decrypt (P = K⁻¹·C mod 26)', value: 'decrypt' },
      ],
    },
  ],
  defaultInputs: { text: 'HELP', matrix: '3 3 2 5', mode: 'encrypt' },
  presets: [
    { name: 'HELP with [3 3; 2 5]', description: 'Invertible matrix (det = 9)', values: { text: 'HELP', matrix: '3 3 2 5', mode: 'encrypt' } },
    { name: 'Decrypt HIAT', description: 'Inverse matrix recovery of HELP', values: { text: 'HIAT', matrix: '3 3 2 5', mode: 'decrypt' } },
  ],
  generateExample: () => ({ text: 'ACT', matrix: '5 8 17 3', mode: 'encrypt' }),
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const t = cleanAlpha(inputs.text || '');
    if (!t.length) errors.text = 'Enter at least one letter (A–Z).';
    else if (t.length > 16) errors.text = 'Limit input to 16 letters.';
    const m = parseMatrix2x2(inputs.matrix || '');
    if (!m) {
      errors.matrix = 'Enter 4 integers separated by spaces (e.g., "3 3 2 5").';
    } else {
      const det = mod(m[0][0] * m[1][1] - m[0][1] * m[1][0], 26);
      if (gcd(det, 26) !== 1) {
        errors.matrix = `Matrix is not invertible mod 26 (det = ${det}, gcd(${det}, 26) = ${gcd(det, 26)} ≠ 1).`;
      }
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    let raw = cleanAlpha(inputs.text || '');
    if (raw.length % 2 === 1) raw += 'X';
    const kMat = parseMatrix2x2(inputs.matrix || '')!;
    const det = mod(kMat[0][0] * kMat[1][1] - kMat[0][1] * kMat[1][0], 26);
    const detInv = modInverse(det, 26)!;
    const invMat = [
      [mod(detInv * kMat[1][1], 26), mod(detInv * -kMat[0][1], 26)],
      [mod(detInv * -kMat[1][0], 26), mod(detInv * kMat[0][0], 26)],
    ];
    const isDecrypt = inputs.mode === 'decrypt';
    const activeMat = isDecrypt ? invMat : kMat;

    const pairs: string[] = [];
    for (let i = 0; i < raw.length; i += 2) {
      pairs.push(raw.slice(i, i + 2));
    }
    const outPairs: string[] = [];
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'Matrix Setup',
      operation: isDecrypt ? 'Compute Inverse Matrix K⁻¹' : 'Verify Invertibility',
      title: isDecrypt ? `Compute K⁻¹ mod 26 (det=${det}, det⁻¹=${detInv})` : `Verify key matrix K (det = ${det} mod 26)`,
      explanation: isDecrypt
        ? `Determinant det(K) = ${det}. Modular inverse ${det}⁻¹ ≡ ${detInv} (mod 26). Multiplying adjugate by ${detInv} gives K⁻¹ = [[${invMat[0][0]}, ${invMat[0][1]}], [${invMat[1][0]}, ${invMat[1][1]}]].`
        : `det(K) = (${kMat[0][0]}·${kMat[1][1]} - ${kMat[0][1]}·${kMat[1][0]}) mod 26 = ${det}. Since gcd(${det}, 26) = 1, K is invertible.`,
      pseudocodeLine: [1, 2],
      stateBefore: { text: raw, det },
      stateAfter: { matrix: JSON.stringify(activeMat), detInv },
      activeInputs: { det, detInv },
      derivedValues: { det, detInv },
      changedElements: ['matrix'],
      relations: [],
      auxiliary: [
        { label: 'det(K) mod 26', value: String(det), highlight: true },
        { label: 'det⁻¹ mod 26', value: String(detInv) },
      ],
      visual: {
        kind: 'cipher-grid',
        mode: 'hill',
        inputTokens: pairs.map((p, i) => ({ id: `in-${i}`, label: p, state: 'idle' })),
        outputTokens: pairs.map((_, i) => ({ id: `out-${i}`, label: '??', state: 'idle' })),
        grid: {
          title: isDecrypt ? 'Inverse Key Matrix K⁻¹ (mod 26)' : 'Key Matrix K (mod 26)',
          headers: ['Col 0', 'Col 1'],
          rowHeaders: ['Row 0', 'Row 1'],
          cells: activeMat.map((row, r) =>
            row.map((v, c) => ({ id: `k-${r}-${c}`, value: String(v), highlight: 'secondary' as const }))
          ),
        },
        formula: `det(K) = ${det}, gcd(${det}, 26) = 1`,
      },
    });

    pairs.forEach((pair, idx) => {
      const v0 = ALPHABET.indexOf(pair[0]);
      const v1 = ALPHABET.indexOf(pair[1]);
      const raw0 = activeMat[0][0] * v0 + activeMat[0][1] * v1;
      const raw1 = activeMat[1][0] * v0 + activeMat[1][1] * v1;
      const y0 = mod(raw0, 26);
      const y1 = mod(raw1, 26);
      const outPair = ALPHABET[y0] + ALPHABET[y1];
      outPairs.push(outPair);

      steps.push({
        index: steps.length,
        phase: 'Vector Multiplication',
        operation: `Multiply vector "${pair}"`,
        title: `Transform [${v0}, ${v1}]ᵀ → [${y0}, ${y1}]ᵀ (${outPair})`,
        explanation: `Row 0: (${activeMat[0][0]}·${v0} + ${activeMat[0][1]}·${v1}) mod 26 = ${raw0} mod 26 = ${y0} ('${outPair[0]}'). Row 1: (${activeMat[1][0]}·${v0} + ${activeMat[1][1]}·${v1}) mod 26 = ${raw1} mod 26 = ${y1} ('${outPair[1]}').`,
        pseudocodeLine: [4, 5],
        stateBefore: { vector: `[${v0}, ${v1}]`, output: outPairs.slice(0, idx).join('') },
        stateAfter: { resultVector: `[${y0}, ${y1}]`, output: outPairs.join('') },
        activeInputs: { v0, v1 },
        derivedValues: { raw0, raw1, y0, y1, outPair },
        changedElements: [`out-${idx}`],
        relations: [{ from: `in-${idx}`, to: `out-${idx}`, label: 'K·v mod 26' }],
        auxiliary: [
          { label: 'Input Vector', value: `${pair} = [${v0}, ${v1}]ᵀ` },
          { label: 'Dot Products', value: `[${raw0}, ${raw1}]ᵀ mod 26 = [${y0}, ${y1}]ᵀ`, highlight: true },
        ],
        visual: {
          kind: 'cipher-grid',
          mode: 'hill',
          inputTokens: pairs.map((p, i) => ({
            id: `in-${i}`,
            label: p,
            sub: `[${ALPHABET.indexOf(p[0])},${ALPHABET.indexOf(p[1])}]`,
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          outputTokens: pairs.map((_, i) => ({
            id: `out-${i}`,
            label: i <= idx ? outPairs[i] : '??',
            sub: i <= idx ? `[${ALPHABET.indexOf(outPairs[i][0])},${ALPHABET.indexOf(outPairs[i][1])}]` : undefined,
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          grid: {
            title: isDecrypt ? 'Active Matrix K⁻¹' : 'Active Matrix K',
            headers: ['Col 0', 'Col 1'],
            rowHeaders: ['Row 0', 'Row 1'],
            cells: activeMat.map((row, r) =>
              row.map((v, c) => ({ id: `k-${r}-${c}`, value: String(v), highlight: 'primary' as const }))
            ),
          },
          secondaryGrid: {
            title: 'Result Vector',
            cells: [
              [{ id: 'r0', value: String(y0), highlight: 'result' }],
              [{ id: 'r1', value: String(y1), highlight: 'result' }],
            ],
          },
          formula: `K · [${v0}, ${v1}]ᵀ mod 26 = [${y0}, ${y1}]ᵀ`,
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: raw,
        outputSummary: outPairs.join(''),
        metrics: [
          { label: 'det(K) mod 26', value: String(det) },
          { label: 'det⁻¹ mod 26', value: String(detInv) },
          { label: 'Output', value: outPairs.join('') },
        ],
      },
    };
  },
  supporting: {
    theory: 'The Hill cipher maps blocks of m letters to numeric vectors and multiplies them by an m×m invertible matrix modulo 26, providing strong diffusion across each block.',
    terminology: [
      { term: 'Determinant mod 26', definition: 'Must be coprime to 26 (not divisible by 2 or 13) so an inverse matrix exists.' },
      { term: 'Adjugate Matrix', definition: 'For [[a,b],[c,d]], adjugate is [[d,-b],[-c,a]].' },
    ],
    pseudocode: [
      '1. Check gcd(det(K), 26) == 1',
      '2. For decrypt, compute K^-1 = det^-1 * adj(K) mod 26',
      '3. Split text into 2-letter vectors v = [p0, p1]^T',
      '4. Compute y = (Matrix * v) mod 26',
      '5. Convert y back to letters',
    ],
    observations: [
      'Changing a single plaintext letter in a pair changes both ciphertext letters in that block (diffusion).',
    ],
    commonMistakes: [
      'Choosing a matrix whose determinant is even or 13 (e.g., det=2 has no inverse modulo 26).',
    ],
    complexity: 'O(n · m) matrix-vector multiplications for block size m.',
    securityStatus: 'Broken against known-plaintext attacks (solve m linear congruences mod 26).',
  },
};

// 5. POLYALPHABETIC CIPHER (Autokey / Repeating Multi-Alphabet)
export const polyalphabeticCipherSpec: AlgorithmSpec = {
  slug: 'polyalphabetic-cipher',
  name: 'Polyalphabetic Cipher',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 5,
  purpose: 'Uses multiple Caesar substitution alphabets determined by a running keystream (here using the Autokey polyalphabetic construction).',
  legacyWarning: 'Educational cipher only: periodic key reuse or autokey plaintext correlation can be analyzed statistically.',
  fields: [
    { key: 'text', label: 'Input Text', type: 'text', placeholder: 'MEETMEATNOON' },
    { key: 'key', label: 'Primer Keyword', type: 'text', placeholder: 'KEY' },
    {
      key: 'mode',
      label: 'Operation',
      type: 'select',
      options: [
        { label: 'Encrypt (Autokey)', value: 'encrypt' },
        { label: 'Decrypt (Autokey)', value: 'decrypt' },
      ],
    },
  ],
  defaultInputs: { text: 'HELLO', key: 'KEY', mode: 'encrypt' },
  presets: [
    { name: 'Simple Autokey (HELLO + KEY)', description: 'Keystream becomes K E Y H E', values: { text: 'HELLO', key: 'KEY', mode: 'encrypt' } },
    { name: 'CRYPTOGRAPHY + LOCK', description: 'Longer primer example', values: { text: 'CRYPTOGRAPHY', key: 'LOCK', mode: 'encrypt' } },
    { name: 'Attack Example', description: 'Short primer with running plaintext key', values: { text: 'ATTACKATDAWN', key: 'QUEEN', mode: 'encrypt' } },
  ],
  generateExample: () => ({ text: 'POLYAPHABETIC', key: 'PRIME', mode: 'encrypt' }),
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const t = cleanAlpha(inputs.text || '');
    const k = cleanAlpha(inputs.key || '');
    if (!t.length) errors.text = 'Enter at least one letter (A–Z).';
    else if (t.length > 20) errors.text = 'Limit input to 20 letters.';
    if (!k.length) errors.key = 'Enter an alphabetic primer key.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const raw = cleanAlpha(inputs.text || '');
    const primer = cleanAlpha(inputs.key || '');
    const isDecrypt = inputs.mode === 'decrypt';
    const chars = raw.split('');
    const keystream: string[] = primer.slice(0, chars.length).split('');
    const outChars: string[] = [];
    const steps: ExecutionStep[] = [];

    if (!isDecrypt) {
      for (let i = 0; keystream.length < chars.length; i++) {
        keystream.push(chars[i]);
      }
    }

    steps.push({
      index: 0,
      phase: 'Keystream Initialization',
      operation: 'Initialize Primer',
      title: `Seed polyalphabetic running key with "${primer}"`,
      explanation: isDecrypt
        ? `Decrypting feeds each recovered plaintext letter back into the running keystream after the primer "${primer}" finishes.`
        : `Unlike a fixed shift, each position i uses its own Caesar alphabet determined by keystream[i] = primer + plaintext prefix.`,
      pseudocodeLine: 1,
      stateBefore: { text: raw, primer },
      stateAfter: { initialKey: keystream.join('') },
      activeInputs: { text: raw, primer },
      derivedValues: { keystreamPreview: isDecrypt ? `${primer}...` : keystream.join('') },
      changedElements: ['keystream'],
      relations: [],
      auxiliary: [{ label: 'Rule', value: isDecrypt ? 'P_i = (C_i - K_i) mod 26' : 'C_i = (P_i + K_i) mod 26', highlight: true }],
      visual: {
        kind: 'cipher-grid',
        mode: 'poly',
        inputTokens: chars.map((c, i) => ({ id: `in-${i}`, label: c, sub: `k:${keystream[i] ?? '?'}`, state: 'idle' })),
        outputTokens: chars.map((_, i) => ({ id: `out-${i}`, label: '?', state: 'idle' })),
      },
    });

    chars.forEach((ch, idx) => {
      const kChar = keystream[idx];
      const pVal = ALPHABET.indexOf(ch);
      const kVal = ALPHABET.indexOf(kChar);
      const cVal = isDecrypt ? mod(pVal - kVal, 26) : mod(pVal + kVal, 26);
      const outChar = ALPHABET[cVal];
      outChars.push(outChar);
      if (isDecrypt && keystream.length < chars.length) {
        keystream.push(outChar);
      }

      steps.push({
        index: steps.length,
        phase: 'Multi-Alphabet Shift',
        operation: `Position ${idx}: key '${kChar}'`,
        title: `Shift '${ch}' (${pVal}) using alphabet '${kChar}' (+${kVal}) → '${outChar}'`,
        explanation: `At index ${idx}, active alphabet shift is ${kChar}=${kVal}. (${pVal} ${isDecrypt ? '-' : '+'} ${kVal}) mod 26 = ${cVal} ('${outChar}').`,
        pseudocodeLine: [3, 4],
        stateBefore: { index: idx, input: ch, keyChar: kChar },
        stateAfter: { outChar, output: outChars.join('') },
        activeInputs: { char: ch, keyChar: kChar },
        derivedValues: { shift: kVal, resultIdx: cVal, outChar },
        changedElements: [`out-${idx}`],
        relations: [{ from: `in-${idx}`, to: `out-${idx}`, label: `${isDecrypt ? '-' : '+'}${kVal}` }],
        auxiliary: [
          { label: 'Active Shift', value: `${kChar} (${kVal})`, highlight: true },
          { label: 'Running Keystream', value: keystream.join('') },
        ],
        visual: {
          kind: 'cipher-grid',
          mode: 'poly',
          inputTokens: chars.map((c, i) => ({
            id: `in-${i}`,
            label: c,
            sub: `k:${keystream[i] ?? '?'}`,
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          outputTokens: chars.map((_, i) => ({
            id: `out-${i}`,
            label: i <= idx ? outChars[i] : '?',
            sub: i <= idx ? String(ALPHABET.indexOf(outChars[i])) : undefined,
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          formula: `(${pVal} ${isDecrypt ? '-' : '+'} ${kVal}) mod 26 = ${cVal} ('${outChar}')`,
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: `${raw} (primer ${primer})`,
        outputSummary: outChars.join(''),
        metrics: [
          { label: 'Effective Keystream', value: keystream.join('') },
          { label: 'Output', value: outChars.join('') },
        ],
      },
    };
  },
  supporting: {
    theory: 'Polyalphabetic substitution flattens single-letter frequency histograms by varying the Caesar shift at each position using a running keystream (here an Autokey stream).',
    terminology: [
      { term: 'Autokey', definition: 'Extends a short primer with the plaintext itself so the key does not repeat periodically.' },
    ],
    pseudocode: [
      '1. Initialize keystream with primer keyword',
      '2. For i = 0 to n-1:',
      '3.   C[i] = (P[i] + K[i]) mod 26',
      '4.   Append P[i] to keystream if more characters remain',
    ],
    observations: [
      'Unlike simple repeating keys, Autokey eliminates fixed key-length periodicity (Kasiski examination).',
    ],
    commonMistakes: [
      'Extending the decryption keystream with ciphertext instead of recovered plaintext.',
    ],
    complexity: 'O(n) time and O(n) keystream space.',
    securityStatus: 'Historical (Legacy). Vulnerable to statistical correlation against natural language plaintexts.',
  },
};

// 6. VIGENERE CIPHER
export const vigenereCipherSpec: AlgorithmSpec = {
  slug: 'vigenere-cipher',
  name: 'Vigenère Cipher',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 6,
  purpose: 'Applies a repeating keyword over a 26×26 Vigenère tableau so each letter position uses its keyword-row shift.',
  legacyWarning: 'Educational cipher only: Kasiski examination and Index of Coincidence easily determine keyword length.',
  fields: [
    { key: 'text', label: 'Input Text', type: 'text', placeholder: 'WEAREDISCOVERED' },
    { key: 'key', label: 'Repeating Keyword', type: 'text', placeholder: 'DECEPTIVE' },
    {
      key: 'mode',
      label: 'Operation',
      type: 'select',
      options: [
        { label: 'Encrypt', value: 'encrypt' },
        { label: 'Decrypt', value: 'decrypt' },
      ],
    },
  ],
  defaultInputs: { text: 'ATTACKATDAWN', key: 'LEMON', mode: 'encrypt' },
  presets: [
    { name: 'Classic LEMON + ATTACKATDAWN', description: 'Most famous textbook Vigenère example → LXFOPVEFRNHR', values: { text: 'ATTACKATDAWN', key: 'LEMON', mode: 'encrypt' } },
    { name: 'Quick Start (HELLO + KEY)', description: '5-letter message with 3-letter key → RIJVS', values: { text: 'HELLO', key: 'KEY', mode: 'encrypt' } },
    { name: 'DECEPTIVE + WEAREDISCOVERED', description: 'Extended textbook benchmark', values: { text: 'WEAREDISCOVERED', key: 'DECEPTIVE', mode: 'encrypt' } },
  ],
  generateExample: () => ({ text: 'INFORMATIONSEC', key: 'CIPHER', mode: 'encrypt' }),
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const t = cleanAlpha(inputs.text || '');
    const k = cleanAlpha(inputs.key || '');
    if (!t.length) errors.text = 'Enter at least one letter (A–Z).';
    else if (t.length > 20) errors.text = 'Limit input to 20 letters.';
    if (!k.length) errors.key = 'Enter an alphabetic keyword.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const raw = cleanAlpha(inputs.text || '');
    const kw = cleanAlpha(inputs.key || '');
    const isDecrypt = inputs.mode === 'decrypt';
    const chars = raw.split('');
    const repeatedKey = chars.map((_, i) => kw[i % kw.length]);
    const outChars: string[] = [];
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'Keyword Alignment',
      operation: 'Repeat Keyword',
      title: `Tile keyword "${kw}" across ${chars.length} characters`,
      explanation: `Repeat "${kw}" cyclically so position i uses key letter K[i mod ${kw.length}].`,
      pseudocodeLine: 1,
      stateBefore: { text: raw, keyword: kw },
      stateAfter: { alignedKey: repeatedKey.join('') },
      activeInputs: { text: raw, keyword: kw },
      derivedValues: { period: kw.length },
      changedElements: ['key-alignment'],
      relations: [],
      auxiliary: [{ label: 'Aligned Key', value: repeatedKey.join(''), highlight: true }],
      visual: {
        kind: 'cipher-grid',
        mode: 'poly',
        inputTokens: chars.map((c, i) => ({ id: `in-${i}`, label: c, sub: `K:${repeatedKey[i]}`, state: 'idle' })),
        outputTokens: chars.map((_, i) => ({ id: `out-${i}`, label: '?', state: 'idle' })),
      },
    });

    chars.forEach((ch, idx) => {
      const kChar = repeatedKey[idx];
      const pVal = ALPHABET.indexOf(ch);
      const kVal = ALPHABET.indexOf(kChar);
      const outVal = isDecrypt ? mod(pVal - kVal, 26) : mod(pVal + kVal, 26);
      const outChar = ALPHABET[outVal];
      outChars.push(outChar);

      // Show a focused 5x5 slice of the Vigenère square around the active row/col or first 8 cols
      const colSample = Array.from({ length: 8 }, (_, offset) => mod(pVal - 3 + offset, 26));
      const rowSample = Array.from({ length: 5 }, (_, offset) => mod(kVal - 2 + offset, 26));

      steps.push({
        index: steps.length,
        phase: 'Vigenère Tableau Lookup',
        operation: `Row '${kChar}', Col '${ch}'`,
        title: `Lookup (${ch}, ${kChar}) → '${outChar}'`,
        explanation: `Using key letter '${kChar}' (${kVal}) and input '${ch}' (${pVal}): (${pVal} ${isDecrypt ? '-' : '+'} ${kVal}) mod 26 = ${outVal} ('${outChar}').`,
        pseudocodeLine: [3, 4],
        stateBefore: { char: ch, keyChar: kChar, output: outChars.slice(0, idx).join('') },
        stateAfter: { outChar, output: outChars.join('') },
        activeInputs: { char: ch, keyChar: kChar },
        derivedValues: { pVal, kVal, outVal, outChar },
        changedElements: [`out-${idx}`],
        relations: [{ from: `in-${idx}`, to: `out-${idx}`, label: `row ${kChar}` }],
        auxiliary: [{ label: 'Vigenère Formula', value: `(${pVal} ${isDecrypt ? '-' : '+'} ${kVal}) mod 26 = ${outVal}`, highlight: true }],
        visual: {
          kind: 'cipher-grid',
          mode: 'poly',
          inputTokens: chars.map((c, i) => ({
            id: `in-${i}`,
            label: c,
            sub: `K:${repeatedKey[i]}`,
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          outputTokens: chars.map((_, i) => ({
            id: `out-${i}`,
            label: i <= idx ? outChars[i] : '?',
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          grid: {
            title: 'Vigenère Tableau Slice (Key Row × Plaintext Col)',
            headers: colSample.map((cIdx) => ALPHABET[cIdx]),
            rowHeaders: rowSample.map((rIdx) => ALPHABET[rIdx]),
            cells: rowSample.map((rIdx) =>
              colSample.map((cIdx) => {
                const cellChar = ALPHABET[mod(cIdx + rIdx, 26)];
                const isIntersection = rIdx === kVal && (isDecrypt ? cellChar === ch : cIdx === pVal);
                const isActiveRowOrCol = rIdx === kVal || (!isDecrypt && cIdx === pVal);
                return {
                  id: `tab-${rIdx}-${cIdx}`,
                  value: cellChar,
                  highlight: isIntersection ? 'result' : isActiveRowOrCol ? 'secondary' : 'muted',
                };
              })
            ),
          },
          formula: `${isDecrypt ? 'C' : 'P'}=${ch}(${pVal}), K=${kChar}(${kVal}) → ${outChar}(${outVal})`,
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: raw,
        outputSummary: outChars.join(''),
        metrics: [
          { label: 'Keyword Period', value: String(kw.length) },
          { label: 'Output', value: outChars.join('') },
        ],
      },
    };
  },
  supporting: {
    theory: 'The Vigenère cipher applies a repeating keyword across a 26×26 Caesar tableau, rotating between m different substitution alphabets where m is the keyword length.',
    terminology: [
      { term: 'Vigenère Tableau', definition: '26×26 grid where row r shifts the alphabet by r positions.' },
      { term: 'Kasiski Examination', definition: 'Attack measuring distances between repeated ciphertext substrings to infer keyword length.' },
    ],
    pseudocode: [
      '1. Repeat keyword K to match plaintext length n',
      '2. For i = 0 to n-1:',
      '3.   C[i] = (P[i] + K[i]) mod 26   // decrypt: (C[i] - K[i]) mod 26',
    ],
    observations: [
      'A keyword of length 1 reduces Vigenère to the Caesar cipher.',
    ],
    commonMistakes: [
      'Advancing the keyword index on spaces or punctuation when encrypting only letters.',
    ],
    complexity: 'O(n) time and O(m) keyword storage.',
    securityStatus: 'Broken (Legacy). Easily cracked via Kasiski examination and Index of Coincidence.',
  },
};

// 7. VERNAM CIPHER
function toBin8(n: number): string {
  return n.toString(2).padStart(8, '0');
}

export const vernamCipherSpec: AlgorithmSpec = {
  slug: 'vernam-cipher',
  name: 'Vernam Cipher',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 7,
  purpose: 'Combines plaintext and key bits using bitwise Exclusive-OR (XOR), making encryption and decryption identical operations.',
  legacyWarning: 'Secure only when the key is truly random, at least as long as the message, and never reused.',
  fields: [
    { key: 'text', label: 'Plaintext (ASCII)', type: 'text', placeholder: 'HELLO' },
    { key: 'key', label: 'Key Stream (ASCII, repeats if shorter)', type: 'text', placeholder: 'XMCKL' },
  ],
  defaultInputs: { text: 'CAT', key: 'KEY' },
  presets: [
    { name: 'Simple 3-Byte XOR (CAT + KEY)', description: 'Easy-to-trace 8-bit ASCII XOR', values: { text: 'CAT', key: 'KEY' } },
    { name: 'Bitwise ASCII XOR (HELLO + XMCKL)', description: '5-byte plaintext with 5-byte key', values: { text: 'HELLO', key: 'XMCKL' } },
    { name: 'Repeating Key Stream', description: 'Demonstrates short key cycling', values: { text: 'CRYPTO', key: 'KEY' } },
  ],
  generateExample: () => ({ text: 'VERNAM', key: 'QAZWSX' }),
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const t = inputs.text || '';
    const k = inputs.key || '';
    if (!t.length) errors.text = 'Enter at least 1 character.';
    else if (t.length > 12) errors.text = 'Limit input to 12 characters so 8-bit binary rows stay clear.';
    if (!k.length) errors.key = 'Enter at least 1 key character.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const text = inputs.text || '';
    const key = inputs.key || '';
    const chars = text.split('');
    const outHex: string[] = [];
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'Binary Encoding',
      operation: 'Convert to 8-bit ASCII',
      title: 'Encode plaintext and key into 8-bit binary streams',
      explanation: 'The Vernam cipher operates bit-by-bit: C_i = P_i ⊕ K_i. Because XOR is its own inverse, (P_i ⊕ K_i) ⊕ K_i = P_i.',
      pseudocodeLine: 1,
      stateBefore: { text, key },
      stateAfter: { bitCount: text.length * 8 },
      activeInputs: { text, key },
      derivedValues: { totalBits: text.length * 8 },
      changedElements: ['binary-stream'],
      relations: [],
      auxiliary: [{ label: 'XOR Identity', value: '(P ⊕ K) ⊕ K = P', highlight: true }],
      visual: {
        kind: 'cipher-grid',
        mode: 'poly',
        inputTokens: chars.map((c, i) => ({
          id: `in-${i}`,
          label: c,
          sub: toBin8(c.charCodeAt(0)),
          state: 'idle',
        })),
        outputTokens: chars.map((_, i) => ({ id: `out-${i}`, label: '??', state: 'idle' })),
      },
    });

    chars.forEach((ch, idx) => {
      const kChar = key[idx % key.length];
      const pByte = ch.charCodeAt(0);
      const kByte = kChar.charCodeAt(0);
      const cByte = pByte ^ kByte;
      const pBin = toBin8(pByte);
      const kBin = toBin8(kByte);
      const cBin = toBin8(cByte);
      const hex = cByte.toString(16).toUpperCase().padStart(2, '0');
      outHex.push(hex);

      steps.push({
        index: steps.length,
        phase: 'Bitwise XOR',
        operation: `XOR byte ${idx}`,
        title: `'${ch}' (0x${pByte.toString(16).toUpperCase()}) ⊕ '${kChar}' (0x${kByte.toString(16).toUpperCase()}) = 0x${hex}`,
        explanation: `Bitwise XOR compares each of the 8 bits: ${pBin} ⊕ ${kBin} = ${cBin} (0x${hex}). Applying ⊕ ${kBin} again recovers ${pBin} ('${ch}').`,
        pseudocodeLine: [3, 4],
        stateBefore: { byteIdx: idx, pBin, kBin },
        stateAfter: { cBin, hex, outputHex: outHex.join(' ') },
        activeInputs: { pChar: ch, kChar },
        derivedValues: { pBin, kBin, cBin, hex: `0x${hex}` },
        changedElements: [`out-${idx}`],
        relations: [{ from: `in-${idx}`, to: `out-${idx}`, label: '⊕ XOR' }],
        auxiliary: [
          { label: 'Plaintext Bits', value: pBin },
          { label: 'Key Bits', value: kBin },
          { label: 'Cipher Bits', value: `${cBin} (0x${hex})`, highlight: true },
        ],
        visual: {
          kind: 'cipher-grid',
          mode: 'poly',
          inputTokens: chars.map((c, i) => ({
            id: `in-${i}`,
            label: c,
            sub: toBin8(c.charCodeAt(0)),
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          outputTokens: chars.map((_, i) => ({
            id: `out-${i}`,
            label: i <= idx ? `0x${outHex[i]}` : '??',
            sub: i <= idx ? toBin8(parseInt(outHex[i], 16)) : undefined,
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          grid: {
            title: '8-Bit XOR Gate Breakdown (b7..b0)',
            headers: ['b7', 'b6', 'b5', 'b4', 'b3', 'b2', 'b1', 'b0'],
            rowHeaders: [`P '${ch}'`, `K '${kChar}'`, `C 0x${hex}`],
            cells: [
              pBin.split('').map((b, j) => ({ id: `pb-${j}`, value: b, highlight: 'primary' })),
              kBin.split('').map((b, j) => ({ id: `kb-${j}`, value: b, highlight: 'secondary' })),
              cBin.split('').map((b, j) => ({ id: `cb-${j}`, value: b, highlight: 'result' })),
            ],
          },
          formula: `${pBin} ⊕ ${kBin} = ${cBin} (0x${hex})`,
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: `${text} (key: ${key})`,
        outputSummary: outHex.join(' '),
        metrics: [
          { label: 'Ciphertext (Hex)', value: outHex.join(' ') },
          { label: 'Bit Length', value: `${text.length * 8} bits` },
        ],
      },
    };
  },
  supporting: {
    theory: 'Gilbert Vernam invented the bitwise XOR stream cipher in 1917. Each plaintext bit is XORed with a key bit to yield the ciphertext bit.',
    terminology: [
      { term: 'Bitwise XOR (⊕)', definition: 'Outputs 1 when bits differ, 0 when bits match. Self-inverse: A ⊕ B ⊕ B = A.' },
    ],
    pseudocode: [
      '1. Convert plaintext P and key K to bit strings',
      '2. For each byte/bit position i:',
      '3.   C[i] = P[i] XOR K[i mod len(K)]',
      '4. Output ciphertext bytes in hex',
    ],
    observations: [
      'XORed ASCII characters may be non-printable control bytes, so ciphertext is displayed in hexadecimal.',
    ],
    commonMistakes: [
      'Reusing a short key turns Vernam into a repeating-key XOR cipher, broken by crib dragging (C1 ⊕ C2 = P1 ⊕ P2).',
    ],
    complexity: 'O(n) bitwise XOR operations.',
    securityStatus: 'Unbreakable ONLY when key is truly random, length >= message, and single-use (One-Time Pad).',
  },
};

// 8. ONE-TIME PAD (OTP)
export const oneTimePadSpec: AlgorithmSpec = {
  slug: 'one-time-pad',
  name: 'One-Time Pad',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 8,
  purpose: 'Achieves Shannon perfect secrecy by combining plaintext with a non-repeating random key at least as long as the message.',
  legacyWarning: 'Unbreakable in theory, but impractical for general use due to key distribution and single-use requirements.',
  fields: [
    { key: 'text', label: 'Plaintext (A–Z)', type: 'text', placeholder: 'SECRET' },
    { key: 'key', label: 'Random Pad Key (length ≥ plaintext)', type: 'text', placeholder: 'XMCKLZ' },
    {
      key: 'mode',
      label: 'Operation',
      type: 'select',
      options: [
        { label: 'Encrypt (+pad mod 26)', value: 'encrypt' },
        { label: 'Decrypt (-pad mod 26)', value: 'decrypt' },
      ],
    },
  ],
  defaultInputs: { text: 'HELLO', key: 'XMCKL', mode: 'encrypt' },
  presets: [
    { name: 'Classic HELLO + XMCKL', description: 'Standard 5-letter textbook OTP → EQNVZ', values: { text: 'HELLO', key: 'XMCKL', mode: 'encrypt' } },
    { name: 'Valid 6-Letter Pad', description: 'Random key matching message length', values: { text: 'SECRET', key: 'XMCKLZ', mode: 'encrypt' } },
    { name: 'Decrypt Pad', description: 'Recover HELLO from ciphertext EQNVZ', values: { text: 'EQNVZ', key: 'XMCKL', mode: 'decrypt' } },
  ],
  generateExample: () => {
    const words = ['CIPHER', 'SHANNON', 'RANDOM', 'SECRECY'];
    const text = words[Math.floor(Math.random() * words.length)];
    let key = '';
    for (let i = 0; i < text.length; i++) {
      key += ALPHABET[Math.floor(Math.random() * 26)];
    }
    return { text, key, mode: 'encrypt' };
  },
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const t = cleanAlpha(inputs.text || '');
    const k = cleanAlpha(inputs.key || '');
    if (!t.length) errors.text = 'Enter at least one letter (A–Z).';
    else if (t.length > 20) errors.text = 'Limit input to 20 letters.';
    if (k.length < t.length) {
      errors.key = `One-Time Pad requires a key at least as long as the message (${t.length} letters required, got ${k.length}).`;
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const raw = cleanAlpha(inputs.text || '');
    const pad = cleanAlpha(inputs.key || '').slice(0, raw.length);
    const isDecrypt = inputs.mode === 'decrypt';
    const chars = raw.split('');
    const outChars: string[] = [];
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'Perfect Secrecy Check',
      operation: 'Verify Pad Length',
      title: `Confirm |Pad| (${cleanAlpha(inputs.key || '').length}) ≥ |Message| (${raw.length})`,
      explanation: `Because every pad character is independent and used only once, every possible plaintext of length ${raw.length} is equally likely given the ciphertext (Shannon perfect secrecy).`,
      pseudocodeLine: 1,
      stateBefore: { messageLength: raw.length, padLength: pad.length },
      stateAfter: { padUsed: pad },
      activeInputs: { text: raw, pad },
      derivedValues: { entropyEquality: 'H(P|C) = H(P)' },
      changedElements: ['pad-verify'],
      relations: [],
      auxiliary: [{ label: 'Secrecy Guarantee', value: 'P(M|C) = P(M) for any non-reused uniform pad', highlight: true }],
      visual: {
        kind: 'cipher-grid',
        mode: 'poly',
        inputTokens: chars.map((c, i) => ({ id: `in-${i}`, label: c, sub: `pad:${pad[i]}`, state: 'idle' })),
        outputTokens: chars.map((_, i) => ({ id: `out-${i}`, label: '?', state: 'idle' })),
      },
    });

    chars.forEach((ch, idx) => {
      const kChar = pad[idx];
      const pVal = ALPHABET.indexOf(ch);
      const kVal = ALPHABET.indexOf(kChar);
      const resVal = isDecrypt ? mod(pVal - kVal, 26) : mod(pVal + kVal, 26);
      const outChar = ALPHABET[resVal];
      outChars.push(outChar);

      steps.push({
        index: steps.length,
        phase: 'Modular Pad Combine',
        operation: `Combine position ${idx}`,
        title: `(${ch}=${pVal} ${isDecrypt ? '-' : '+'} ${kChar}=${kVal}) mod 26 = ${resVal} ('${outChar}')`,
        explanation: `Without knowing pad character '${kChar}', '${outChar}' could correspond to any letter A–Z with equal probability 1/26.`,
        pseudocodeLine: [3, 4],
        stateBefore: { char: ch, padChar: kChar },
        stateAfter: { outChar, output: outChars.join('') },
        activeInputs: { char: ch, padChar: kChar },
        derivedValues: { pVal, kVal, resVal, outChar },
        changedElements: [`out-${idx}`],
        relations: [{ from: `in-${idx}`, to: `out-${idx}`, label: `pad ${kChar}` }],
        auxiliary: [
          { label: 'Pad Character', value: `${kChar} (${kVal})`, highlight: true },
          { label: 'Output', value: outChars.join('') },
        ],
        visual: {
          kind: 'cipher-grid',
          mode: 'poly',
          inputTokens: chars.map((c, i) => ({
            id: `in-${i}`,
            label: c,
            sub: `pad:${pad[i]}`,
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          outputTokens: chars.map((_, i) => ({
            id: `out-${i}`,
            label: i <= idx ? outChars[i] : '?',
            state: i === idx ? 'active' : i < idx ? 'done' : 'idle',
          })),
          formula: `(${pVal} ${isDecrypt ? '-' : '+'} ${kVal}) mod 26 = ${resVal} → '${outChar}'`,
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: `${raw} (pad: ${pad})`,
        outputSummary: outChars.join(''),
        metrics: [
          { label: 'Key-to-Plaintext Ratio', value: '1:1 (Single Use)' },
          { label: 'Output', value: outChars.join('') },
        ],
      },
    };
  },
  supporting: {
    theory: 'Claude Shannon proved in 1949 that the One-Time Pad provides information-theoretic perfect secrecy: ciphertext reveals zero information about plaintext regardless of adversary computing power.',
    terminology: [
      { term: 'Perfect Secrecy', definition: 'Condition where P(Plaintext | Ciphertext) = P(Plaintext).' },
    ],
    pseudocode: [
      '1. Assert len(pad) >= len(plaintext) and pad is uniformly random & single-use',
      '2. For i = 0 to len(plaintext) - 1:',
      '3.   C[i] = (P[i] + Pad[i]) mod 26',
      '4. Destroy Pad after single use',
    ],
    observations: [
      'For the same ciphertext "POOCDE", choosing a different pad yields "ATTACK" instead of "SECRET", illustrating why brute force cannot distinguish valid plaintexts.',
    ],
    commonMistakes: [
      'Reusing the same pad for two messages (a "two-time pad"), which immediately leaks the difference of the two plaintexts.',
    ],
    complexity: 'O(n) time, O(n) pre-shared random key material.',
    securityStatus: 'Information-theoretically secure if pad is truly random, secret, and never reused; rarely practical.',
  },
};

// 9. RAIL FENCE CIPHER
export const railFenceCipherSpec: AlgorithmSpec = {
  slug: 'rail-fence-cipher',
  name: 'Rail Fence Cipher',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 9,
  purpose: 'Transposes characters by writing them diagonally down and up across R rails, then reading row-by-row.',
  legacyWarning: 'Educational transposition cipher only: small number of rails is trivial to brute-force.',
  fields: [
    { key: 'text', label: 'Input Text', type: 'text', placeholder: 'MEETMEAFTERTHEPARTY' },
    { key: 'rails', label: 'Number of Rails (2–7)', type: 'number', min: 2, max: 7 },
    {
      key: 'mode',
      label: 'Operation',
      type: 'select',
      options: [
        { label: 'Encrypt', value: 'encrypt' },
        { label: 'Decrypt', value: 'decrypt' },
      ],
    },
  ],
  defaultInputs: { text: 'HELLOWORLD', rails: '3', mode: 'encrypt' },
  presets: [
    { name: '3 Rails Simple (HELLOWORLD)', description: 'Crisp 10-letter 3-rail zig-zag → HOLELWRDLO', values: { text: 'HELLOWORLD', rails: '3', mode: 'encrypt' } },
    { name: '3 Rails Classic', description: 'Standard zig-zag on MEETMEAFTERTHEPARTY', values: { text: 'MEETMEAFTERTHEPARTY', rails: '3', mode: 'encrypt' } },
    { name: '3 Rails Decrypt', description: 'Reconstruct WEAREDISCOVERED from ciphertext', values: { text: 'WECRLTEERDSOEEFEAOCAIVDEN', rails: '3', mode: 'decrypt' } },
  ],
  generateExample: () => ({ text: 'TRANSPOSITION', rails: '4', mode: 'encrypt' }),
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const t = cleanAlpha(inputs.text || '');
    const rails = Number(inputs.rails);
    if (!t.length) errors.text = 'Enter at least two letters.';
    else if (t.length > 26) errors.text = 'Limit input to 26 letters so the zig-zag grid fits cleanly.';
    if (!Number.isInteger(rails) || rails < 2 || rails > 7) {
      errors.rails = 'Rails must be an integer between 2 and 7.';
    } else if (t.length > 0 && rails > t.length) {
      errors.rails = 'Number of rails cannot exceed input length.';
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const raw = cleanAlpha(inputs.text || '');
    const rails = Number(inputs.rails);
    const isDecrypt = inputs.mode === 'decrypt';
    const n = raw.length;
    const steps: ExecutionStep[] = [];

    // Compute zig-zag rail coordinate for each index
    const railCoords: number[] = [];
    let r = 0;
    let dir = 1;
    for (let i = 0; i < n; i++) {
      railCoords.push(r);
      if (r === 0) dir = 1;
      else if (r === rails - 1) dir = -1;
      r += dir;
    }

    const buildGrid = (placedUpTo: number, fillValues: (string | null)[][], highlightRow?: number, activeCol?: number) => ({
      title: `Rail Fence Zig-Zag Grid (${rails} rails × ${n} cols)`,
      rowHeaders: Array.from({ length: rails }, (_, ri) => `Rail ${ri + 1}`),
      cells: fillValues.map((row, ri) =>
        row.map((val, ci) => {
          const isPath = railCoords[ci] === ri;
          const isActive = activeCol === ci && isPath;
          const isRowHl = highlightRow === ri && isPath;
          return {
            id: `rf-${ri}-${ci}`,
            value: val ?? (isPath ? '·' : ''),
            highlight: isActive
              ? ('primary' as const)
              : isRowHl
                ? ('result' as const)
                : val && ci <= placedUpTo
                  ? ('secondary' as const)
                  : undefined,
          };
        })
      ),
    });

    if (!isDecrypt) {
      const gridData: (string | null)[][] = Array.from({ length: rails }, () => Array(n).fill(null));
      steps.push({
        index: 0,
        phase: 'Grid Setup',
        operation: 'Initialize Rails',
        title: `Create ${rails}-rail zig-zag pattern for ${n} characters`,
        explanation: `Characters are placed diagonally down from Rail 1 to Rail ${rails}, then back up, preserving letter identities while permuting positions.`,
        pseudocodeLine: 1,
        stateBefore: { text: raw, rails },
        stateAfter: { railPattern: railCoords.map((x) => x + 1).join('-') },
        activeInputs: { text: raw, rails },
        derivedValues: { cycleLength: 2 * (rails - 1) },
        changedElements: ['grid'],
        relations: [],
        auxiliary: [{ label: 'Zig-Zag Rail Sequence', value: railCoords.map((x) => x + 1).join(' '), highlight: true }],
        visual: {
          kind: 'cipher-grid',
          mode: 'transposition',
          inputTokens: raw.split('').map((c, i) => ({ id: `in-${i}`, label: c, sub: `R${railCoords[i] + 1}`, state: 'idle' })),
          outputTokens: raw.split('').map((_, i) => ({ id: `out-${i}`, label: '?', state: 'idle' })),
          grid: buildGrid(-1, gridData),
        },
      });

      // Place characters along rails (group into batches or per character; n <= 26 so per character is crisp!)
      for (let i = 0; i < n; i++) {
        const rr = railCoords[i];
        gridData[rr][i] = raw[i];
        steps.push({
          index: steps.length,
          phase: 'Diagonal Placement',
          operation: `Place '${raw[i]}' on Rail ${rr + 1}`,
          title: `Write '${raw[i]}' at (Rail ${rr + 1}, Col ${i + 1})`,
          explanation: `Character '${raw[i]}' at index ${i} lands on Rail ${rr + 1}.`,
          pseudocodeLine: [3, 4],
          stateBefore: { char: raw[i], col: i },
          stateAfter: { rail: rr + 1, col: i },
          activeInputs: { char: raw[i], rail: rr + 1 },
          derivedValues: { row: rr + 1, col: i + 1 },
          changedElements: [`rf-${rr}-${i}`],
          relations: [],
          auxiliary: [{ label: 'Coordinates', value: `(Rail ${rr + 1}, Col ${i + 1})`, highlight: true }],
          visual: {
            kind: 'cipher-grid',
            mode: 'transposition',
            inputTokens: raw.split('').map((c, idx) => ({
              id: `in-${idx}`,
              label: c,
              sub: `R${railCoords[idx] + 1}`,
              state: idx === i ? 'active' : idx < i ? 'done' : 'idle',
            })),
            outputTokens: raw.split('').map((_, idx) => ({ id: `out-${idx}`, label: '?', state: 'idle' })),
            grid: buildGrid(i, gridData.map((row) => [...row]), undefined, i),
          },
        });
      }

      const outChars: string[] = [];
      for (let rr = 0; rr < rails; rr++) {
        const rowChars: string[] = [];
        for (let ci = 0; ci < n; ci++) {
          if (gridData[rr][ci]) {
            rowChars.push(gridData[rr][ci]!);
            outChars.push(gridData[rr][ci]!);
          }
        }
        steps.push({
          index: steps.length,
          phase: 'Row-by-Row Extraction',
          operation: `Read Rail ${rr + 1}`,
          title: `Read Rail ${rr + 1} → "${rowChars.join('')}"`,
          explanation: `Concatenate all characters along Rail ${rr + 1} from left to right.`,
          pseudocodeLine: 6,
          stateBefore: { outputSoFar: outChars.slice(0, outChars.length - rowChars.length).join('') },
          stateAfter: { railText: rowChars.join(''), outputSoFar: outChars.join('') },
          activeInputs: { rail: rr + 1 },
          derivedValues: { extracted: rowChars.join('') },
          changedElements: [`rail-${rr}`],
          relations: [],
          auxiliary: [{ label: 'Ciphertext So Far', value: outChars.join(''), highlight: true }],
          visual: {
            kind: 'cipher-grid',
            mode: 'transposition',
            inputTokens: raw.split('').map((c, idx) => ({ id: `in-${idx}`, label: c, state: 'done' })),
            outputTokens: raw.split('').map((_, idx) => ({
              id: `out-${idx}`,
              label: idx < outChars.length ? outChars[idx] : '?',
              state: idx >= outChars.length - rowChars.length && idx < outChars.length ? 'active' : idx < outChars.length ? 'done' : 'idle',
            })),
            grid: buildGrid(n, gridData.map((row) => [...row]), rr),
          },
        });
      }

      return {
        steps,
        summary: {
          inputSummary: `${raw} (${rails} rails)`,
          outputSummary: outChars.join(''),
          metrics: [
            { label: 'Rails', value: String(rails) },
            { label: 'Ciphertext', value: outChars.join('') },
          ],
        },
      };
    } else {
      // Decryption: mark zig-zag slots, fill row by row from ciphertext, then read diagonally
      const gridData: (string | null)[][] = Array.from({ length: rails }, () => Array(n).fill(null));
      let cursor = 0;
      for (let rr = 0; rr < rails; rr++) {
        const startCursor = cursor;
        for (let ci = 0; ci < n; ci++) {
          if (railCoords[ci] === rr) {
            gridData[rr][ci] = raw[cursor++];
          }
        }
        steps.push({
          index: steps.length,
          phase: 'Fill Rails Row-by-Row',
          operation: `Populate Rail ${rr + 1}`,
          title: `Fill ${cursor - startCursor} zig-zag slots on Rail ${rr + 1}`,
          explanation: `Fill the marked zig-zag cells along Rail ${rr + 1} with the next slice of ciphertext "${raw.slice(startCursor, cursor)}".`,
          pseudocodeLine: [3, 4],
          stateBefore: { filledCount: startCursor },
          stateAfter: { filledCount: cursor },
          activeInputs: { slice: raw.slice(startCursor, cursor) },
          derivedValues: { rail: rr + 1 },
          changedElements: [`rail-${rr}`],
          relations: [],
          auxiliary: [{ label: 'Slice Placed', value: raw.slice(startCursor, cursor), highlight: true }],
          visual: {
            kind: 'cipher-grid',
            mode: 'transposition',
            inputTokens: raw.split('').map((c, idx) => ({
              id: `in-${idx}`,
              label: c,
              state: idx >= startCursor && idx < cursor ? 'active' : idx < startCursor ? 'done' : 'idle',
            })),
            outputTokens: raw.split('').map((_, idx) => ({ id: `out-${idx}`, label: '?', state: 'idle' })),
            grid: buildGrid(n, gridData.map((row) => [...row]), rr),
          },
        });
      }

      const plainChars = railCoords.map((rr, ci) => gridData[rr][ci]!);
      steps.push({
        index: steps.length,
        phase: 'Diagonal Readout',
        operation: 'Read Zig-Zag',
        title: `Read along zig-zag path → "${plainChars.join('')}"`,
        explanation: `Follow the diagonal zig-zag across columns 1..${n} to recover the original plaintext.`,
        pseudocodeLine: 6,
        stateBefore: { ciphertext: raw },
        stateAfter: { plaintext: plainChars.join('') },
        activeInputs: { ciphertext: raw },
        derivedValues: { plaintext: plainChars.join('') },
        changedElements: ['output'],
        relations: [],
        auxiliary: [{ label: 'Recovered Plaintext', value: plainChars.join(''), highlight: true }],
        visual: {
          kind: 'cipher-grid',
          mode: 'transposition',
          inputTokens: raw.split('').map((c, idx) => ({ id: `in-${idx}`, label: c, state: 'done' })),
          outputTokens: plainChars.map((c, idx) => ({ id: `out-${idx}`, label: c, state: 'active' })),
          grid: buildGrid(n, gridData),
        },
      });

      return {
        steps,
        summary: {
          inputSummary: `${raw} (${rails} rails)`,
          outputSummary: plainChars.join(''),
          metrics: [
            { label: 'Rails', value: String(rails) },
            { label: 'Plaintext', value: plainChars.join('') },
          ],
        },
      };
    }
  },
  supporting: {
    theory: 'A pure transposition cipher keeps all plaintext characters unchanged but rearranges their order along a zig-zag path of R horizontal rails.',
    terminology: [
      { term: 'Transposition', definition: 'Reordering character positions without changing the characters themselves.' },
    ],
    pseudocode: [
      '1. Compute rail index r[i] oscillating 0 -> R-1 -> 0',
      '2. Encrypt: place P[i] at (r[i], i), then read rows 0..R-1',
      '3. Decrypt: count slots per rail, fill rows from C, read along (r[i], i)',
    ],
    observations: [
      'Letter frequencies are 100% identical between plaintext and ciphertext—only positions change.',
    ],
    commonMistakes: [
      'Trying to decrypt by simply dividing length by R without accounting for the uneven zig-zag rail lengths.',
    ],
    complexity: 'O(n) time and O(R · n) grid visualization space.',
    securityStatus: 'Insecure (Legacy). Key is just the small integer R.',
  },
};

// 10. ROW TRANSPOSITION CIPHER
function computeKeyOrder(key: string): number[] {
  const arr = key.split('').map((ch, idx) => ({ ch, idx }));
  arr.sort((a, b) => (a.ch < b.ch ? -1 : a.ch > b.ch ? 1 : a.idx - b.idx));
  const ranks = Array(key.length).fill(0);
  arr.forEach((item, rank) => {
    ranks[item.idx] = rank + 1;
  });
  return ranks;
}

export const rowTranspositionCipherSpec: AlgorithmSpec = {
  slug: 'row-transposition-cipher',
  name: 'Row Transposition Cipher',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 10,
  purpose: 'Writes plaintext into a fixed-width rectangle row-by-row and reads columns out according to a keyword permutation.',
  legacyWarning: 'Educational transposition cipher only: vulnerable to anagramming and multiple-anagramming attacks.',
  fields: [
    { key: 'text', label: 'Input Text', type: 'text', placeholder: 'ATTACKPOSTPONEDUNTILTWOAM' },
    { key: 'key', label: 'Column Key (digits or letters)', type: 'text', placeholder: '4312567' },
    {
      key: 'mode',
      label: 'Operation',
      type: 'select',
      options: [
        { label: 'Encrypt', value: 'encrypt' },
        { label: 'Decrypt', value: 'decrypt' },
      ],
    },
  ],
  defaultInputs: { text: 'ATTACKATDAWN', key: '3142', mode: 'encrypt' },
  presets: [
    { name: 'Simple 3×4 Grid (Key 3142)', description: '12 letters cleanly arranged in 3 rows × 4 cols', values: { text: 'ATTACKATDAWN', key: '3142', mode: 'encrypt' } },
    { name: 'Numeric Key 43125', description: '5-column grid padded with X', values: { text: 'ATTACKPOSTPONEDUNTIL', key: '43125', mode: 'encrypt' } },
    { name: 'Keyword ZEBRA', description: 'Alphabetic column ranking', values: { text: 'CRYPTOGRAPHYISFUN', key: 'ZEBRA', mode: 'encrypt' } },
  ],
  generateExample: () => ({ text: 'NETWORKSECURITYLAB', key: '31452', mode: 'encrypt' }),
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const t = cleanAlpha(inputs.text || '');
    const k = (inputs.key || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!t.length) errors.text = 'Enter at least 2 letters.';
    else if (t.length > 30) errors.text = 'Limit input to 30 letters.';
    if (k.length < 2 || k.length > 8) errors.key = 'Key must be 2–8 alphanumeric characters.';
    if (inputs.mode === 'decrypt' && k.length >= 2 && t.length % k.length !== 0) {
      errors.text = `For decryption, ciphertext length (${t.length}) must be a multiple of key length (${k.length}).`;
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    let raw = cleanAlpha(inputs.text || '');
    const keyStr = (inputs.key || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const cols = keyStr.length;
    const isDecrypt = inputs.mode === 'decrypt';
    while (raw.length % cols !== 0) raw += 'X';
    const rows = raw.length / cols;
    const ranks = computeKeyOrder(keyStr);
    const colReadOrder = Array.from({ length: cols }, (_, rankIdx) => ranks.indexOf(rankIdx + 1));

    const steps: ExecutionStep[] = [];
    const matrix: string[][] = Array.from({ length: rows }, () => Array(cols).fill(''));

    if (!isDecrypt) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          matrix[r][c] = raw[r * cols + c];
        }
      }
      steps.push({
        index: 0,
        phase: 'Matrix Fill',
        operation: 'Fill Rows & Rank Key',
        title: `Write ${rows}×${cols} grid (padded with X) and rank key "${keyStr}"`,
        explanation: `Columns are assigned read ranks [${ranks.join(', ')}] based on sorted key characters.`,
        pseudocodeLine: [1, 2],
        stateBefore: { text: raw, key: keyStr },
        stateAfter: { ranks: ranks.join(',') },
        activeInputs: { key: keyStr, cols, rows },
        derivedValues: { ranks: ranks.join(' ') },
        changedElements: ['grid'],
        relations: [],
        auxiliary: [{ label: 'Column Ranks', value: ranks.map((rk, i) => `${keyStr[i]}→#${rk}`).join('  '), highlight: true }],
        visual: {
          kind: 'cipher-grid',
          mode: 'transposition',
          inputTokens: raw.split('').map((c, i) => ({ id: `in-${i}`, label: c, state: 'done' })),
          outputTokens: raw.split('').map((_, i) => ({ id: `out-${i}`, label: '?', state: 'idle' })),
          grid: {
            title: `Transposition Rectangle (${rows}×${cols})`,
            headers: ranks.map((rk, i) => `${keyStr[i]} (#${rk})`),
            cells: matrix.map((row, ri) =>
              row.map((val, ci) => ({ id: `rt-${ri}-${ci}`, value: val, highlight: 'muted' as const }))
            ),
          },
        },
      });

      const outChars: string[] = [];
      colReadOrder.forEach((colIdx, stepRank) => {
        const colLetters = matrix.map((row) => row[colIdx]);
        outChars.push(...colLetters);
        steps.push({
          index: steps.length,
          phase: 'Column Readout',
          operation: `Read Rank #${stepRank + 1}`,
          title: `Read column ${colIdx + 1} (key '${keyStr[colIdx]}', rank #${stepRank + 1}) → "${colLetters.join('')}"`,
          explanation: `Column with rank #${stepRank + 1} is read top-to-bottom and appended to ciphertext.`,
          pseudocodeLine: [4, 5],
          stateBefore: { output: outChars.slice(0, outChars.length - rows).join('') },
          stateAfter: { extracted: colLetters.join(''), output: outChars.join('') },
          activeInputs: { rank: stepRank + 1, column: colIdx + 1 },
          derivedValues: { colText: colLetters.join('') },
          changedElements: [`col-${colIdx}`],
          relations: [],
          auxiliary: [{ label: 'Ciphertext So Far', value: outChars.join(''), highlight: true }],
          visual: {
            kind: 'cipher-grid',
            mode: 'transposition',
            inputTokens: raw.split('').map((c, i) => ({ id: `in-${i}`, label: c, state: 'done' })),
            outputTokens: raw.split('').map((_, i) => ({
              id: `out-${i}`,
              label: i < outChars.length ? outChars[i] : '?',
              state: i >= outChars.length - rows && i < outChars.length ? 'active' : i < outChars.length ? 'done' : 'idle',
            })),
            grid: {
              title: `Readout Order: Rank #${stepRank + 1}`,
              headers: ranks.map((rk, i) => `${keyStr[i]} (#${rk})`),
              cells: matrix.map((row, ri) =>
                row.map((val, ci) => ({
                  id: `rt-${ri}-${ci}`,
                  value: val,
                  highlight: ci === colIdx ? 'result' : ranks[ci] < stepRank + 1 ? 'secondary' : 'muted',
                }))
              ),
            },
          },
        });
      });

      return {
        steps,
        summary: {
          inputSummary: `${raw} (key ${keyStr})`,
          outputSummary: outChars.join(''),
          metrics: [
            { label: 'Dimensions', value: `${rows}×${cols}` },
            { label: 'Output', value: outChars.join('') },
          ],
        },
      };
    } else {
      let cursor = 0;
      colReadOrder.forEach((colIdx, stepRank) => {
        const slice = raw.slice(cursor, cursor + rows);
        for (let r = 0; r < rows; r++) {
          matrix[r][colIdx] = slice[r];
        }
        cursor += rows;
        steps.push({
          index: steps.length,
          phase: 'Column Reconstruction',
          operation: `Fill Rank #${stepRank + 1}`,
          title: `Place "${slice}" into column ${colIdx + 1} (rank #${stepRank + 1})`,
          explanation: `Take the next ${rows} ciphertext letters and place them top-to-bottom in column ${colIdx + 1}.`,
          pseudocodeLine: 4,
          stateBefore: { cursor: cursor - rows },
          stateAfter: { cursor },
          activeInputs: { slice },
          derivedValues: { colIdx: colIdx + 1 },
          changedElements: [`col-${colIdx}`],
          relations: [],
          auxiliary: [{ label: 'Column Filled', value: slice, highlight: true }],
          visual: {
            kind: 'cipher-grid',
            mode: 'transposition',
            inputTokens: raw.split('').map((c, i) => ({
              id: `in-${i}`,
              label: c,
              state: i >= cursor - rows && i < cursor ? 'active' : i < cursor - rows ? 'done' : 'idle',
            })),
            outputTokens: raw.split('').map((_, i) => ({ id: `out-${i}`, label: '?', state: 'idle' })),
            grid: {
              title: 'Reconstructing Rectangle',
              headers: ranks.map((rk, i) => `${keyStr[i]} (#${rk})`),
              cells: matrix.map((row, ri) =>
                row.map((val, ci) => ({
                  id: `rt-${ri}-${ci}`,
                  value: val || '·',
                  highlight: ci === colIdx ? 'primary' : val ? 'secondary' : undefined,
                }))
              ),
            },
          },
        });
      });

      const plain = matrix.flat().join('');
      steps.push({
        index: steps.length,
        phase: 'Row Readout',
        operation: 'Read Plaintext Rows',
        title: `Read rows left-to-right → "${plain}"`,
        explanation: 'Reading every completed row top-to-bottom recovers the padded plaintext.',
        pseudocodeLine: 5,
        stateBefore: { ciphertext: raw },
        stateAfter: { plaintext: plain },
        activeInputs: { ciphertext: raw },
        derivedValues: { plaintext: plain },
        changedElements: ['output'],
        relations: [],
        auxiliary: [{ label: 'Recovered Plaintext', value: plain, highlight: true }],
        visual: {
          kind: 'cipher-grid',
          mode: 'transposition',
          inputTokens: raw.split('').map((c, i) => ({ id: `in-${i}`, label: c, state: 'done' })),
          outputTokens: plain.split('').map((c, i) => ({ id: `out-${i}`, label: c, state: 'active' })),
          grid: {
            title: 'Completed Rectangle',
            headers: ranks.map((rk, i) => `${keyStr[i]} (#${rk})`),
            cells: matrix.map((row, ri) =>
              row.map((val, ci) => ({ id: `rt-${ri}-${ci}`, value: val, highlight: 'result' as const }))
            ),
          },
        },
      });

      return {
        steps,
        summary: {
          inputSummary: raw,
          outputSummary: plain,
          metrics: [
            { label: 'Dimensions', value: `${rows}×${cols}` },
            { label: 'Output', value: plain },
          ],
        },
      };
    }
  },
  supporting: {
    theory: 'Row transposition writes plaintext across fixed rows and permutes column order according to a key. Multiple rounds of transposition dramatically strengthen diffusion.',
    terminology: [
      { term: 'Key Rank', definition: 'Alphabetical/numerical sort position of each key character determining column readout order.' },
    ],
    pseudocode: [
      '1. Pad plaintext with X to multiple of key length',
      '2. Fill matrix row-by-row',
      '3. Sort key characters to determine column order',
      '4. Read columns top-to-bottom in sorted key order',
    ],
    observations: [
      'Repeating row transposition twice ("double transposition") creates much stronger positional diffusion.',
    ],
    commonMistakes: [
      'Reading columns in key digit value order instead of key rank order when key digits repeat or are letters.',
    ],
    complexity: 'O(n) time and O(n) matrix storage.',
    securityStatus: 'Legacy classical cipher. Vulnerable to anagramming unless combined with substitution (Product Cipher).',
  },
};

// 11. PRODUCT CIPHER (Substitution + Transposition)
export const productCipherSpec: AlgorithmSpec = {
  slug: 'product-cipher',
  name: 'Product Cipher',
  unitId: 'unit-1',
  unitTitle: 'Unit 1: Introduction to Information Security',
  category: 'Classical Encryption Techniques',
  order: 11,
  purpose: 'Combines a substitution stage (confusion) with a transposition stage (diffusion) — the core idea behind modern SPN ciphers like AES.',
  legacyWarning: 'Educational bridge between classical ciphers and modern block ciphers (DES/AES).',
  fields: [
    { key: 'text', label: 'Plaintext (A–Z)', type: 'text', placeholder: 'SECURITYLAB' },
    { key: 'shift', label: 'Stage 1: Caesar Shift (0–25)', type: 'number', min: 0, max: 25 },
    { key: 'transKey', label: 'Stage 2: Column Key', type: 'text', placeholder: '3142' },
    {
      key: 'mode',
      label: 'Operation',
      type: 'select',
      options: [
        { label: 'Encrypt (Sub → Trans)', value: 'encrypt' },
        { label: 'Decrypt (InvTrans → InvSub)', value: 'decrypt' },
      ],
    },
  ],
  defaultInputs: { text: 'HELLOWORLD', shift: '3', transKey: '3142', mode: 'encrypt' },
  presets: [
    { name: 'Shift +3 & Key 3142 (HELLOWORLD)', description: 'Easy Caesar +3 confusion then 4-column diffusion', values: { text: 'HELLOWORLD', shift: '3', transKey: '3142', mode: 'encrypt' } },
    { name: 'Shift 4 + Key 3142', description: 'Confusion followed by 4-column diffusion', values: { text: 'SECURITYLAB', shift: '4', transKey: '3142', mode: 'encrypt' } },
    { name: 'Decrypt Reverse Order', description: 'Undoes Transposition first, then Substitution', values: { text: 'IGYPMVEPCFXB', shift: '4', transKey: '3142', mode: 'decrypt' } },
  ],
  generateExample: () => ({ text: 'CONFUSIONDIFFUSE', shift: '7', transKey: '4213', mode: 'encrypt' }),
  legend: DEFAULT_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const t = cleanAlpha(inputs.text || '');
    const shift = Number(inputs.shift);
    const tk = (inputs.transKey || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!t.length) errors.text = 'Enter at least 2 letters.';
    else if (t.length > 24) errors.text = 'Limit input to 24 letters.';
    if (!Number.isInteger(shift) || shift < 0 || shift > 25) errors.shift = 'Shift must be 0–25.';
    if (tk.length < 2 || tk.length > 6) errors.transKey = 'Column key must be 2–6 characters.';
    if (inputs.mode === 'decrypt' && tk.length >= 2 && t.length % tk.length !== 0) {
      errors.text = `For decryption, length (${t.length}) must be divisible by key length (${tk.length}).`;
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    let raw = cleanAlpha(inputs.text || '');
    const shift = Number(inputs.shift);
    const tk = (inputs.transKey || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const cols = tk.length;
    const isDecrypt = inputs.mode === 'decrypt';
    while (raw.length % cols !== 0) raw += 'X';
    const rows = raw.length / cols;
    const ranks = computeKeyOrder(tk);
    const colOrder = Array.from({ length: cols }, (_, r) => ranks.indexOf(r + 1));
    const steps: ExecutionStep[] = [];

    if (!isDecrypt) {
      const subText = raw
        .split('')
        .map((c) => ALPHABET[mod(ALPHABET.indexOf(c) + shift, 26)])
        .join('');

      steps.push({
        index: 0,
        phase: 'Stage 1: Substitution (Confusion)',
        operation: `Apply Shift +${shift}`,
        title: `Stage 1 Substitution: "${raw}" → "${subText}"`,
        explanation: `First, pad plaintext to ${raw.length} characters and substitute every letter by +${shift} mod 26 to obscure letter identities (Shannon confusion).`,
        pseudocodeLine: [1, 2],
        stateBefore: { plaintext: raw },
        stateAfter: { intermediate: subText },
        activeInputs: { text: raw, shift },
        derivedValues: { intermediate: subText },
        changedElements: ['stage1'],
        relations: [],
        auxiliary: [{ label: 'Intermediate (after S)', value: subText, highlight: true }],
        visual: {
          kind: 'cipher-grid',
          mode: 'product',
          inputTokens: raw.split('').map((c, i) => ({ id: `in-${i}`, label: c, state: 'active' })),
          outputTokens: subText.split('').map((c, i) => ({ id: `out-${i}`, label: c, sub: 'Stage 1', state: 'active' })),
          formula: `S(P) = (P + ${shift}) mod 26`,
        },
      });

      const mat: string[][] = Array.from({ length: rows }, (_, r) =>
        subText.slice(r * cols, r * cols + cols).split('')
      );
      steps.push({
        index: 1,
        phase: 'Stage 2: Transposition (Diffusion)',
        operation: 'Arrange Intermediate Grid',
        title: `Load "${subText}" into ${rows}×${cols} transposition grid`,
        explanation: `Write the substituted string row-by-row under key "${tk}" (ranks [${ranks.join(', ')}]).`,
        pseudocodeLine: 3,
        stateBefore: { intermediate: subText },
        stateAfter: { gridRows: rows, gridCols: cols },
        activeInputs: { transKey: tk },
        derivedValues: { ranks: ranks.join(' ') },
        changedElements: ['grid'],
        relations: [],
        auxiliary: [{ label: 'Column Order', value: colOrder.map((c) => `Col ${c + 1}`).join(' → '), highlight: true }],
        visual: {
          kind: 'cipher-grid',
          mode: 'product',
          inputTokens: subText.split('').map((c, i) => ({ id: `in-${i}`, label: c, state: 'done' })),
          outputTokens: raw.split('').map((_, i) => ({ id: `out-${i}`, label: '?', state: 'idle' })),
          grid: {
            title: 'Stage 2 Transposition Matrix',
            headers: ranks.map((rk, i) => `${tk[i]} (#${rk})`),
            cells: mat.map((row, r) => row.map((v, c) => ({ id: `pm-${r}-${c}`, value: v, highlight: 'secondary' as const }))),
          },
        },
      });

      const finalOut = colOrder.flatMap((cIdx) => mat.map((row) => row[cIdx])).join('');
      steps.push({
        index: 2,
        phase: 'Stage 2: Column Readout',
        operation: 'Extract Ciphertext',
        title: `Read columns in key rank order → "${finalOut}"`,
        explanation: `Reading columns [${colOrder.map((c) => c + 1).join(', ')}] produces the final product ciphertext "${finalOut}".`,
        pseudocodeLine: 4,
        stateBefore: { intermediate: subText },
        stateAfter: { ciphertext: finalOut },
        activeInputs: { colOrder: colOrder.join(',') },
        derivedValues: { ciphertext: finalOut },
        changedElements: ['final'],
        relations: [],
        auxiliary: [
          { label: 'Stage 1 Output', value: subText },
          { label: 'Final Ciphertext', value: finalOut, highlight: true },
        ],
        visual: {
          kind: 'cipher-grid',
          mode: 'product',
          inputTokens: subText.split('').map((c, i) => ({ id: `in-${i}`, label: c, state: 'done' })),
          outputTokens: finalOut.split('').map((c, i) => ({ id: `out-${i}`, label: c, sub: 'Final', state: 'active' })),
          grid: {
            title: 'Completed Product Transposition',
            headers: ranks.map((rk, i) => `${tk[i]} (#${rk})`),
            cells: mat.map((row, r) => row.map((v, c) => ({ id: `pm-${r}-${c}`, value: v, highlight: 'result' as const }))),
          },
          formula: `E(P) = T(S(P)) = ${finalOut}`,
        },
      });

      return {
        steps,
        summary: {
          inputSummary: raw,
          outputSummary: finalOut,
          metrics: [
            { label: 'Stage 1 (Sub)', value: subText },
            { label: 'Stage 2 (Trans)', value: finalOut },
          ],
        },
      };
    } else {
      // Decrypt: invert transposition first, then invert substitution!
      const mat: string[][] = Array.from({ length: rows }, () => Array(cols).fill(''));
      let cursor = 0;
      for (const cIdx of colOrder) {
        for (let r = 0; r < rows; r++) {
          mat[r][cIdx] = raw[cursor++];
        }
      }
      const unTransposed = mat.flat().join('');
      steps.push({
        index: 0,
        phase: 'Stage 1 Decryption: Inverse Transposition',
        operation: 'Invert Column Order',
        title: `Undo transposition first: "${raw}" → "${unTransposed}"`,
        explanation: `Decryption must reverse the pipeline in LIFO order: T⁻¹(C) runs before S⁻¹.`,
        pseudocodeLine: [5, 6],
        stateBefore: { ciphertext: raw },
        stateAfter: { intermediate: unTransposed },
        activeInputs: { ciphertext: raw, transKey: tk },
        derivedValues: { intermediate: unTransposed },
        changedElements: ['grid'],
        relations: [],
        auxiliary: [{ label: 'After T⁻¹', value: unTransposed, highlight: true }],
        visual: {
          kind: 'cipher-grid',
          mode: 'product',
          inputTokens: raw.split('').map((c, i) => ({ id: `in-${i}`, label: c, state: 'done' })),
          outputTokens: unTransposed.split('').map((c, i) => ({ id: `out-${i}`, label: c, sub: 'After T⁻¹', state: 'active' })),
          grid: {
            title: 'Reconstructed Transposition Matrix',
            headers: ranks.map((rk, i) => `${tk[i]} (#${rk})`),
            cells: mat.map((row, r) => row.map((v, c) => ({ id: `pm-${r}-${c}`, value: v, highlight: 'secondary' as const }))),
          },
        },
      });

      const plain = unTransposed
        .split('')
        .map((c) => ALPHABET[mod(ALPHABET.indexOf(c) - shift, 26)])
        .join('');
      steps.push({
        index: 1,
        phase: 'Stage 2 Decryption: Inverse Substitution',
        operation: `Apply Shift -${shift}`,
        title: `Undo substitution (-${shift} mod 26) → "${plain}"`,
        explanation: `Subtracting ${shift} mod 26 from "${unTransposed}" recovers the original padded plaintext "${plain}".`,
        pseudocodeLine: 7,
        stateBefore: { intermediate: unTransposed },
        stateAfter: { plaintext: plain },
        activeInputs: { shift },
        derivedValues: { plaintext: plain },
        changedElements: ['final'],
        relations: [],
        auxiliary: [{ label: 'Recovered Plaintext', value: plain, highlight: true }],
        visual: {
          kind: 'cipher-grid',
          mode: 'product',
          inputTokens: unTransposed.split('').map((c, i) => ({ id: `in-${i}`, label: c, state: 'done' })),
          outputTokens: plain.split('').map((c, i) => ({ id: `out-${i}`, label: c, sub: 'Plain', state: 'active' })),
          formula: `D(C) = S⁻¹(T⁻¹(C)) = ${plain}`,
        },
      });

      return {
        steps,
        summary: {
          inputSummary: raw,
          outputSummary: plain,
          metrics: [
            { label: 'After T⁻¹', value: unTransposed },
            { label: 'Recovered Plaintext', value: plain },
          ],
        },
      };
    }
  },
  supporting: {
    theory: 'Shannon proposed composing substitution (confusion) and transposition (diffusion) in alternating stages—known as a Product Cipher—forming the foundation of DES and AES.',
    terminology: [
      { term: 'Confusion', definition: 'Obscuring the relationship between ciphertext and key (substitution).' },
      { term: 'Diffusion', definition: 'Spreading plaintext influence across many ciphertext symbols (transposition/mixing).' },
    ],
    pseudocode: [
      '1. Pad P to multiple of key length',
      '2. Stage 1: M = Substitution(P, shift)',
      '3. Stage 2: Load M into grid, C = Transposition(M, transKey)',
      '4. Decrypt: M = InvTransposition(C), P = InvSubstitution(M)',
    ],
    observations: [
      'Notice decryption must apply inverse stages in reverse order: (T ∘ S)⁻¹ = S⁻¹ ∘ T⁻¹.',
    ],
    commonMistakes: [
      'Applying S⁻¹ before T⁻¹ during decryption, which scrambles characters.',
    ],
    complexity: 'O(n) time and O(n) space.',
    securityStatus: 'Classical 2-stage teaching cipher; modern ciphers iterate 10–16 product rounds.',
  },
};

export const UNIT1_CLASSICAL_ALGORITHMS: AlgorithmSpec[] = [
  caesarCipherSpec,
  monoalphabeticCipherSpec,
  playfairCipherSpec,
  hillCipherSpec,
  polyalphabeticCipherSpec,
  vigenereCipherSpec,
  vernamCipherSpec,
  oneTimePadSpec,
  railFenceCipherSpec,
  rowTranspositionCipherSpec,
  productCipherSpec,
];
