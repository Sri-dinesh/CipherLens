import {
  bitsToHex,
  blowfishTrace,
  DES_SHIFTS,
  desFeistelFunction,
  desGenerateSubkeys,
  desProcessBlock,
  hexToBits,
} from './crypto-primitives';
import { AlgorithmSpec, ExecutionStep } from './types';

const DES_LEGEND = [
  { colorClass: 'bg-sky-600 text-white', symbol: 'ACTIVE', label: 'Current Feistel half / stage' },
  { colorClass: 'bg-amber-500 text-white', symbol: 'SUBKEY', label: 'Round subkey / S-box lookup' },
  { colorClass: 'bg-emerald-600 text-white', symbol: 'NEXT', label: 'Updated L/R output' },
];

function validateHex16(val: string | undefined, label: string): string | null {
  const clean = (val || '').trim();
  if (!/^[0-9A-Fa-f]{16}$/.test(clean)) {
    return `${label} must be exactly 16 hexadecimal characters (64 bits).`;
  }
  return null;
}

function validateHex8(val: string | undefined, label: string): string | null {
  const clean = (val || '').trim();
  if (!/^[0-9A-Fa-f]{8}$/.test(clean)) {
    return `${label} must be exactly 8 hexadecimal characters (32 bits).`;
  }
  return null;
}

function validateHex12(val: string | undefined, label: string): string | null {
  const clean = (val || '').trim();
  if (!/^[0-9A-Fa-f]{12}$/.test(clean)) {
    return `${label} must be exactly 12 hexadecimal characters (48 bits).`;
  }
  return null;
}

function buildDesCipherSpec(
  slug: string,
  name: string,
  order: number,
  mode: 'encrypt' | 'decrypt',
  variant: 'des' | 'des-encrypt' | 'des-decrypt',
  purpose: string
): AlgorithmSpec {
  const defaultBlock = mode === 'decrypt' ? '85E813540F0AB405' : '0123456789ABCDEF';
  return {
    slug,
    name,
    unitId: 'unit-2',
    unitTitle: 'Unit 2: Block Cipher and Data Encryption Standards',
    category: 'DES',
    order,
    purpose,
    legacyWarning: '56-bit DES is obsolete and vulnerable to brute-force key search. Use AES-128/256 in real systems.',
    fields: [
      {
        key: 'block',
        label: mode === 'decrypt' ? '64-bit Ciphertext (16 hex)' : '64-bit Plaintext (16 hex)',
        type: 'text',
        placeholder: defaultBlock,
      },
      { key: 'key', label: '64-bit Key with Parity (16 hex)', type: 'text', placeholder: '133457799BBCDFF1' },
    ],
    defaultInputs: { block: defaultBlock, key: '133457799BBCDFF1' },
    presets: [
      {
        name: 'FIPS 46-3 Standard Vector',
        description: 'Official NIST DES reference test vector',
        values: { block: defaultBlock, key: '133457799BBCDFF1' },
      },
      {
        name: 'All-Zero Input',
        description: 'Observe avalanche from 0000000000000000',
        values: {
          block: mode === 'decrypt' ? '8CA64DE9C1B123A7' : '0000000000000000',
          key: '0101010101010101',
        },
      },
    ],
    generateExample: () => ({
      block: mode === 'decrypt' ? '85E813540F0AB405' : '02468ACEECA86420',
      key: '0F1571C947D9E859',
    }),
    legend: DES_LEGEND,
    validate: (inputs) => {
      const errors: Record<string, string> = {};
      const bErr = validateHex16(inputs.block, 'Data block');
      const kErr = validateHex16(inputs.key, 'Key');
      if (bErr) errors.block = bErr;
      if (kErr) errors.key = kErr;
      return { valid: Object.keys(errors).length === 0, errors };
    },
    execute: (inputs) => {
      const blockHex = (inputs.block || '').toUpperCase();
      const keyHex = (inputs.key || '').toUpperCase();
      const trace = desProcessBlock(blockHex, keyHex, mode);
      const steps: ExecutionStep[] = [];

      steps.push({
        index: 0,
        phase: 'Initial Permutation (IP)',
        operation: 'Apply IP & Split L₀/R₀',
        title: `Permute 64-bit block via IP → L₀ = 0x${trace.l0Hex}, R₀ = 0x${trace.r0Hex}`,
        explanation: `The Initial Permutation rearranges all 64 input bits into L₀ (left 32 bits) and R₀ (right 32 bits). Key schedule generates K₁..K₁₆${mode === 'decrypt' ? ' and applies them in reverse order K₁₆..K₁' : ''}.`,
        pseudocodeLine: [1, 2],
        stateBefore: { inputHex: blockHex, keyHex },
        stateAfter: { ipHex: trace.ipHex, L0: trace.l0Hex, R0: trace.r0Hex },
        activeInputs: { inputHex: blockHex, keyHex },
        derivedValues: { L0: trace.l0Hex, R0: trace.r0Hex },
        changedElements: ['ip'],
        relations: [],
        auxiliary: [
          { label: 'After IP', value: `0x${trace.ipHex}` },
          { label: 'L₀ | R₀', value: `0x${trace.l0Hex} | 0x${trace.r0Hex}`, highlight: true },
        ],
        visual: {
          kind: 'feistel-des',
          variant,
          roundNumber: 0,
          totalRounds: 16,
          leftHex: trace.l0Hex,
          rightHex: trace.r0Hex,
          nextLeftHex: trace.l0Hex,
          nextRightHex: trace.r0Hex,
          subkeyHex: trace.rounds[0].subkeyHex,
        },
      });

      trace.rounds.forEach((rd) => {
        steps.push({
          index: steps.length,
          phase: `Round ${rd.round}`,
          operation: `Feistel Round ${rd.round} (Subkey K${rd.subkeyIndex})`,
          title: `Round ${rd.round}: L${rd.round}=R${rd.round - 1} (0x${rd.leftAfter}), R${rd.round}=L${rd.round - 1}⊕f(R${rd.round - 1},K${rd.subkeyIndex}) (0x${rd.rightAfter})`,
          explanation: `Expand R${rd.round - 1} (0x${rd.rightBefore}) from 32→48 bits (0x${rd.fDetail.expandedHex}), XOR with K${rd.subkeyIndex} (0x${rd.subkeyHex}) → 0x${rd.fDetail.xorHex}, substitute through 8 S-boxes, permute with P → 0x${rd.fDetail.pOutHex}, then XOR with L${rd.round - 1} (0x${rd.leftBefore}) to yield R${rd.round} = 0x${rd.rightAfter}.`,
          pseudocodeLine: [4, 5, 6],
          stateBefore: { L: rd.leftBefore, R: rd.rightBefore },
          stateAfter: { nextL: rd.leftAfter, nextR: rd.rightAfter },
          activeInputs: { L: rd.leftBefore, R: rd.rightBefore, subkey: `K${rd.subkeyIndex}=0x${rd.subkeyHex}` },
          derivedValues: { expanded: rd.fDetail.expandedHex, sboxXor: rd.fDetail.xorHex, pOut: rd.fDetail.pOutHex },
          changedElements: ['L', 'R'],
          relations: [{ from: 'R', to: 'nextL', label: 'direct copy' }],
          auxiliary: [
            { label: `Subkey K${rd.subkeyIndex}`, value: `0x${rd.subkeyHex}`, highlight: true },
            { label: 'f(R, K) Output', value: `0x${rd.fDetail.pOutHex}` },
          ],
          visual: {
            kind: 'feistel-des',
            variant,
            roundNumber: rd.round,
            totalRounds: 16,
            leftHex: rd.leftBefore,
            rightHex: rd.rightBefore,
            nextLeftHex: rd.leftAfter,
            nextRightHex: rd.rightAfter,
            subkeyHex: rd.subkeyHex,
            expandedRight: rd.fDetail.expandedHex,
            xorWithSubkey: rd.fDetail.xorHex,
            sboxOutputs: rd.fDetail.sboxDetails.map((s) => ({ ...s, active: true })),
            pBoxOutput: rd.fDetail.pOutHex,
          },
        });
      });

      const last = trace.rounds[15];
      steps.push({
        index: steps.length,
        phase: 'Final Permutation (IP⁻¹)',
        operation: '32-Bit Swap & FP',
        title: `Swap R₁₆||L₁₆ (0x${trace.preOutputHex}) and apply IP⁻¹ → 0x${trace.outputHex}`,
        explanation: `After Round 16, swap halves to R₁₆||L₁₆ and apply the inverse Initial Permutation (IP⁻¹) to produce the 64-bit output 0x${trace.outputHex}.`,
        pseudocodeLine: [8, 9],
        stateBefore: { L16: last.leftAfter, R16: last.rightAfter },
        stateAfter: { preOutput: trace.preOutputHex, finalOutput: trace.outputHex },
        activeInputs: { preOutput: trace.preOutputHex },
        derivedValues: { outputHex: trace.outputHex },
        changedElements: ['output'],
        relations: [],
        auxiliary: [{ label: mode === 'decrypt' ? 'Recovered Plaintext' : 'Final Ciphertext', value: `0x${trace.outputHex}`, highlight: true }],
        visual: {
          kind: 'feistel-des',
          variant,
          roundNumber: 16,
          totalRounds: 16,
          leftHex: last.leftAfter,
          rightHex: last.rightAfter,
          nextLeftHex: trace.outputHex.slice(0, 8),
          nextRightHex: trace.outputHex.slice(8),
          subkeyHex: last.subkeyHex,
        },
      });

      return {
        steps,
        summary: {
          inputSummary: `Block 0x${blockHex}, Key 0x${keyHex}`,
          outputSummary: `0x${trace.outputHex}`,
          metrics: [
            { label: 'Feistel Rounds', value: '16' },
            { label: 'Key Order', value: mode === 'decrypt' ? 'K₁₆ → K₁' : 'K₁ → K₁₆' },
            { label: 'Output Block', value: `0x${trace.outputHex}` },
          ],
        },
      };
    },
    supporting: {
      theory:
        mode === 'decrypt'
          ? 'DES decryption uses the exact same Feistel network as encryption, simply feeding the 16 48-bit round subkeys in reverse order (K₁₆ down to K₁).'
          : 'DES is a 16-round Feistel block cipher operating on 64-bit blocks with a 56-bit effective key (64 bits including 8 parity bits).',
      terminology: [
        { term: 'Feistel Network', definition: 'Structure dividing each block into L and R halves so encryption and decryption share the same circuit.' },
        { term: 'IP / IP⁻¹', definition: 'Bit-level Initial Permutation and its exact inverse Final Permutation.' },
      ],
      pseudocode: [
        '1. L0 || R0 <- IP(block64)',
        '2. Generate 16 subkeys K1..K16 via PC-1, shifts, PC-2',
        '3. For i = 1 to 16:',
        '4.   L_i <- R_{i-1}',
        '5.   R_i <- L_{i-1} XOR f(R_{i-1}, K_round)',
        '6. Output <- IP^-1(R16 || L16)',
      ],
      observations: [
        'Because f(R, K) does not need to be invertible, DES uses non-invertible 6-to-4 S-boxes while preserving full cipher invertibility.',
      ],
      commonMistakes: [
        'Forgetting the 32-bit swap R₁₆||L₁₆ before applying IP⁻¹ at the end of Round 16.',
      ],
      complexity: '16 fixed Feistel rounds; O(1) per 64-bit block.',
      securityStatus: 'Deprecated (56-bit key broken by brute force in hours). Superseded by AES.',
    },
  };
}

export const desOverviewSpec = buildDesCipherSpec(
  'des',
  'Data Encryption Standard (DES)',
  1,
  'encrypt',
  'des',
  'Executes the complete 64-bit 16-round FIPS 46-3 DES pipeline from Initial Permutation through Final Permutation.'
);

export const desEncryptionSpec = buildDesCipherSpec(
  'des-encryption',
  'DES Encryption Algorithm',
  3,
  'encrypt',
  'des-encrypt',
  'Traces 64-bit DES forward encryption across IP, 16 Feistel rounds with K₁..K₁₆, and IP⁻¹.'
);

export const desDecryptionSpec = buildDesCipherSpec(
  'des-decryption',
  'DES Decryption Algorithm',
  4,
  'decrypt',
  'des-decrypt',
  'Recovers plaintext by running the identical Feistel structure with reversed subkeys K₁₆..K₁.'
);

// 2. DES KEY GENERATION
export const desKeyGenSpec: AlgorithmSpec = {
  slug: 'des-key-generation',
  name: 'DES Key Generation Algorithm',
  unitId: 'unit-2',
  unitTitle: 'Unit 2: Block Cipher and Data Encryption Standards',
  category: 'DES',
  order: 2,
  purpose: 'Derives sixteen 48-bit round subkeys from a 64-bit key using PC-1 parity stripping, cyclic left shifts, and PC-2 compression.',
  legacyWarning: 'Only 56 bits of the 64-bit key carry entropy; every 8th bit is a parity check bit.',
  fields: [{ key: 'key', label: '64-bit DES Key (16 hex)', type: 'text', placeholder: '133457799BBCDFF1' }],
  defaultInputs: { key: '133457799BBCDFF1' },
  presets: [
    { name: 'FIPS 46-3 Key', description: 'Standard textbook DES key schedule', values: { key: '133457799BBCDFF1' } },
    { name: 'Weak Key (All 0s)', description: 'Produces 16 identical subkeys', values: { key: '0101010101010101' } },
  ],
  generateExample: () => ({ key: '0E329232EA6D0D73' }),
  legend: DES_LEGEND,
  validate: (inputs) => {
    const err = validateHex16(inputs.key, 'Key');
    const errors: Record<string, string> = err ? { key: err } : {};
    return { valid: !err, errors };
  },
  execute: (inputs) => {
    const keyHex = (inputs.key || '').toUpperCase();
    const sched = desGenerateSubkeys(keyHex);
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'PC-1 Parity Drop',
      operation: 'Apply PC-1 (64 → 56 bits)',
      title: `Strip 8 parity bits via PC-1 → C₀ = 0x${bitsToHex(sched.c0Bits)}, D₀ = 0x${bitsToHex(sched.d0Bits)}`,
      explanation: `Permuted Choice 1 (PC-1) discards bits 8, 16, 24, 32, 40, 48, 56, 64 and splits the remaining 56 bits into two 28-bit halves C₀ and D₀.`,
      pseudocodeLine: [1, 2],
      stateBefore: { key64: keyHex },
      stateAfter: { C0: bitsToHex(sched.c0Bits), D0: bitsToHex(sched.d0Bits) },
      activeInputs: { keyHex },
      derivedValues: { C0: bitsToHex(sched.c0Bits), D0: bitsToHex(sched.d0Bits) },
      changedElements: ['C0', 'D0'],
      relations: [],
      auxiliary: [
        { label: 'C₀ (28 bits)', value: `0x${bitsToHex(sched.c0Bits)}` },
        { label: 'D₀ (28 bits)', value: `0x${bitsToHex(sched.d0Bits)}` },
      ],
      visual: {
        kind: 'feistel-des',
        variant: 'des-keygen',
        roundNumber: 0,
        totalRounds: 16,
        leftHex: bitsToHex(sched.c0Bits),
        rightHex: bitsToHex(sched.d0Bits),
        nextLeftHex: bitsToHex(sched.c0Bits),
        nextRightHex: bitsToHex(sched.d0Bits),
        subkeyHex: '------------',
        keyHalves: { c: bitsToHex(sched.c0Bits), d: bitsToHex(sched.d0Bits), shift: 0 },
        subkeysList: sched.rounds.map((r) => ({ round: r.round, key: '------------', active: false })),
      },
    });

    sched.rounds.forEach((rd, idx) => {
      steps.push({
        index: steps.length,
        phase: `Round ${rd.round}`,
        operation: `Rotate << ${rd.shift} & Apply PC-2`,
        title: `Round ${rd.round}: Shift C,D left by ${rd.shift} bit(s) → K${rd.round} = 0x${rd.subkeyHex}`,
        explanation: `Rotate 28-bit halves C${rd.round - 1} and D${rd.round - 1} left by ${rd.shift} bit(s) to get C${rd.round}=0x${rd.cHex}, D${rd.round}=0x${rd.dHex}. Compress 56→48 bits via PC-2 to produce K${rd.round} = 0x${rd.subkeyHex}.`,
        pseudocodeLine: [4, 5],
        stateBefore: { round: rd.round },
        stateAfter: { C: rd.cHex, D: rd.dHex, K: rd.subkeyHex },
        activeInputs: { shiftBits: rd.shift },
        derivedValues: { C: rd.cHex, D: rd.dHex, subkey: rd.subkeyHex },
        changedElements: [`K${rd.round}`],
        relations: [],
        auxiliary: [
          { label: `Shift Schedule`, value: `${rd.shift} bit(s) left` },
          { label: `Subkey K${rd.round}`, value: `0x${rd.subkeyHex}`, highlight: true },
        ],
        visual: {
          kind: 'feistel-des',
          variant: 'des-keygen',
          roundNumber: rd.round,
          totalRounds: 16,
          leftHex: rd.cHex,
          rightHex: rd.dHex,
          nextLeftHex: rd.cHex,
          nextRightHex: rd.dHex,
          subkeyHex: rd.subkeyHex,
          keyHalves: { c: rd.cHex, d: rd.dHex, shift: rd.shift },
          subkeysList: sched.rounds.map((item, j) => ({
            round: item.round,
            key: j <= idx ? item.subkeyHex : '------------',
            active: j === idx,
          })),
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: `Key 0x${keyHex}`,
        outputSummary: `K1=0x${sched.rounds[0].subkeyHex} .. K16=0x${sched.rounds[15].subkeyHex}`,
        metrics: [
          { label: 'Total Shifts', value: String(DES_SHIFTS.reduce((a, b) => a + b, 0)) + ' (returns to C₀, D₀)' },
          { label: 'Subkeys Generated', value: '16 × 48 bits' },
        ],
      },
    };
  },
  supporting: {
    theory: 'DES Key Generation strips 8 parity bits via PC-1, splits into 28-bit halves C and D, rotates left by 1 or 2 bits per round (summing to 28 total shifts), and selects 48 bits via PC-2.',
    terminology: [
      { term: 'PC-1 & PC-2', definition: 'Permuted Choice 1 (64→56 bits) and Permuted Choice 2 (56→48 bits).' },
    ],
    pseudocode: [
      '1. (C0, D0) <- PC1(key64)',
      '2. shifts <- [1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1]',
      '3. For i = 1 to 16:',
      '4.   C_i <- LeftRotate(C_{i-1}, shifts[i]); D_i <- LeftRotate(D_{i-1}, shifts[i])',
      '5.   K_i <- PC2(C_i || D_i)',
    ],
    observations: [
      'Sum of all 16 left shifts is 28, so C₁₆ = C₀ and D₁₆ = D₀—helpful for hardware decryption key reversal!',
    ],
    commonMistakes: [
      'Shifting the full 56-bit block together instead of rotating each 28-bit half independently.',
    ],
    complexity: 'O(1) — 16 fixed bit rotations and permutations.',
    securityStatus: 'Deprecated due to 56-bit effective key length and existence of 4 DES weak keys.',
  },
};

// 5. DES ROUND FUNCTION (FEISTEL STRUCTURE)
export const desRoundFunctionSpec: AlgorithmSpec = {
  slug: 'des-round-function',
  name: 'DES Round Function (Feistel Structure)',
  unitId: 'unit-2',
  unitTitle: 'Unit 2: Block Cipher and Data Encryption Standards',
  category: 'DES',
  order: 5,
  purpose: 'Inspects the internal Expansion (E), Key XOR, 8 S-Box lookups (6→4 bits), and P-Box permutation inside f(R, K).',
  fields: [
    { key: 'left', label: '32-bit L_{i-1} (8 hex)', type: 'text', placeholder: 'CC00CCFF' },
    { key: 'right', label: '32-bit R_{i-1} (8 hex)', type: 'text', placeholder: 'F0AAF0AA' },
    { key: 'subkey', label: '48-bit Round Subkey K_i (12 hex)', type: 'text', placeholder: '1B02EFFC7072' },
  ],
  defaultInputs: { left: 'CC00CCFF', right: 'F0AAF0AA', subkey: '1B02EFFC7072' },
  presets: [
    { name: 'Simple Single-Bit Test (R=1)', description: 'Easy-to-trace Expansion E on a single active bit', values: { left: '00000000', right: '00000001', subkey: '000000000000' } },
    { name: 'FIPS Round 1 State', description: 'Round 1 inputs from NIST test vector', values: { left: 'CC00CCFF', right: 'F0AAF0AA', subkey: '1B02EFFC7072' } },
    { name: 'Zero L with All-1s Subkey', description: 'Shows Expansion E + full key XOR', values: { left: '01234567', right: '00000001', subkey: 'FFFFFFFFFFFF' } },
  ],
  generateExample: () => ({ left: '14A7D678', right: '18CA18AD', subkey: '79AED9DBC9E5' }),
  legend: DES_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const lErr = validateHex8(inputs.left, 'L_{i-1}');
    const rErr = validateHex8(inputs.right, 'R_{i-1}');
    const kErr = validateHex12(inputs.subkey, 'Subkey K_i');
    if (lErr) errors.left = lErr;
    if (rErr) errors.right = rErr;
    if (kErr) errors.subkey = kErr;
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const leftHex = (inputs.left || '').toUpperCase();
    const rightHex = (inputs.right || '').toUpperCase();
    const subkeyHex = (inputs.subkey || '').toUpperCase();
    const lBits = hexToBits(leftHex);
    const rBits = hexToBits(rightHex);
    const kBits = hexToBits(subkeyHex);
    const f = desFeistelFunction(rBits, kBits);
    const lNum = parseInt(leftHex, 16) >>> 0;
    const pNum = parseInt(f.pOutHex, 16) >>> 0;
    const nextRHex = ((lNum ^ pNum) >>> 0).toString(16).toUpperCase().padStart(8, '0');

    const steps: ExecutionStep[] = [
      {
        index: 0,
        phase: '1. Expansion Permutation (E)',
        operation: 'Expand 32 → 48 bits',
        title: `Expand R (0x${rightHex}) from 32 to 48 bits → 0x${f.expandedHex}`,
        explanation: `The E-table splits 32-bit R into eight 4-bit nibbles and duplicates boundary bits from neighbors, producing 48 bits (0x${f.expandedHex}) ready to XOR with K_i.`,
        pseudocodeLine: 1,
        stateBefore: { R: rightHex },
        stateAfter: { expandedR: f.expandedHex },
        activeInputs: { R: rightHex },
        derivedValues: { expanded48: f.expandedHex },
        changedElements: ['E'],
        relations: [],
        auxiliary: [{ label: 'E(R) (48 bits)', value: `0x${f.expandedHex}`, highlight: true }],
        visual: {
          kind: 'feistel-des',
          variant: 'des-round',
          roundNumber: 1,
          totalRounds: 1,
          leftHex,
          rightHex,
          nextLeftHex: rightHex,
          nextRightHex: '--------',
          subkeyHex,
          expandedRight: f.expandedHex,
        },
      },
      {
        index: 1,
        phase: '2. Subkey Mixing (XOR)',
        operation: 'E(R) ⊕ K_i',
        title: `XOR E(R) with subkey K_i (0x${subkeyHex}) → 0x${f.xorHex}`,
        explanation: `Combine the 48-bit expanded half with the 48-bit round subkey via bitwise XOR. The 48-bit result splits into eight 6-bit chunks for S1..S8.`,
        pseudocodeLine: 2,
        stateBefore: { expandedR: f.expandedHex, subkey: subkeyHex },
        stateAfter: { xor48: f.xorHex },
        activeInputs: { expandedR: f.expandedHex, subkey: subkeyHex },
        derivedValues: { xor48: f.xorHex },
        changedElements: ['XOR'],
        relations: [],
        auxiliary: [{ label: 'E(R) ⊕ K_i', value: `0x${f.xorHex}`, highlight: true }],
        visual: {
          kind: 'feistel-des',
          variant: 'des-round',
          roundNumber: 1,
          totalRounds: 1,
          leftHex,
          rightHex,
          nextLeftHex: rightHex,
          nextRightHex: '--------',
          subkeyHex,
          expandedRight: f.expandedHex,
          xorWithSubkey: f.xorHex,
        },
      },
      {
        index: 2,
        phase: '3. S-Box Substitution (48 → 32 bits)',
        operation: 'Apply S1..S8 Lookups',
        title: `Substitute eight 6-bit chunks through S1..S8 → 0x${bitsToHex(f.sboxCombinedBits)}`,
        explanation: `Each S-box uses outer bits (b0,b5) to pick row 0..3 and middle 4 bits (b1..b4) to pick column 0..15. Example S1: input "${f.sboxDetails[0].inputBits}" → row ${f.sboxDetails[0].row}, col ${f.sboxDetails[0].col} → "${f.sboxDetails[0].outputBits}".`,
        pseudocodeLine: [3, 4],
        stateBefore: { xor48: f.xorHex },
        stateAfter: { sboxOut32: bitsToHex(f.sboxCombinedBits) },
        activeInputs: { s1Input: f.sboxDetails[0].inputBits },
        derivedValues: { sboxCombined: bitsToHex(f.sboxCombinedBits) },
        changedElements: ['SBoxes'],
        relations: [],
        auxiliary: [{ label: 'S-Box Output (32 bits)', value: `0x${bitsToHex(f.sboxCombinedBits)}`, highlight: true }],
        visual: {
          kind: 'feistel-des',
          variant: 'des-round',
          roundNumber: 1,
          totalRounds: 1,
          leftHex,
          rightHex,
          nextLeftHex: rightHex,
          nextRightHex: '--------',
          subkeyHex,
          expandedRight: f.expandedHex,
          xorWithSubkey: f.xorHex,
          sboxOutputs: f.sboxDetails.map((s) => ({ ...s, active: true })),
        },
      },
      {
        index: 3,
        phase: '4. P-Box Permutation & Feistel XOR',
        operation: 'Permute P & Compute L ⊕ f(R,K)',
        title: `P-box yields 0x${f.pOutHex}; L ⊕ P = 0x${nextRHex}`,
        explanation: `The 32-bit P-permutation diffuses S-box outputs across different S-box inputs in the next round. Finally, R_i = L_{i-1} (0x${leftHex}) ⊕ 0x${f.pOutHex} = 0x${nextRHex}, and L_i = R_{i-1}.`,
        pseudocodeLine: [5, 6],
        stateBefore: { sbox32: bitsToHex(f.sboxCombinedBits), L: leftHex },
        stateAfter: { pOut: f.pOutHex, nextL: rightHex, nextR: nextRHex },
        activeInputs: { L: leftHex, pOut: f.pOutHex },
        derivedValues: { nextL: rightHex, nextR: nextRHex },
        changedElements: ['PBox', 'nextL', 'nextR'],
        relations: [],
        auxiliary: [
          { label: 'f(R, K)', value: `0x${f.pOutHex}` },
          { label: 'Next Halves (L_i, R_i)', value: `0x${rightHex} | 0x${nextRHex}`, highlight: true },
        ],
        visual: {
          kind: 'feistel-des',
          variant: 'des-round',
          roundNumber: 1,
          totalRounds: 1,
          leftHex,
          rightHex,
          nextLeftHex: rightHex,
          nextRightHex: nextRHex,
          subkeyHex,
          expandedRight: f.expandedHex,
          xorWithSubkey: f.xorHex,
          sboxOutputs: f.sboxDetails.map((s) => ({ ...s, active: true })),
          pBoxOutput: f.pOutHex,
        },
      },
    ];

    return {
      steps,
      summary: {
        inputSummary: `L=0x${leftHex}, R=0x${rightHex}, K=0x${subkeyHex}`,
        outputSummary: `L'=0x${rightHex}, R'=0x${nextRHex}`,
        metrics: [
          { label: 'f(R, K)', value: `0x${f.pOutHex}` },
          { label: 'Next (L, R)', value: `0x${rightHex} | 0x${nextRHex}` },
        ],
      },
    };
  },
  supporting: {
    theory: 'The DES Feistel function f(R, K) provides the cipher’s non-linear confusion via 8 S-boxes and bit-level diffusion via Expansion E and Permutation P.',
    terminology: [
      { term: 'S-Box', definition: 'Lookup table mapping 6 input bits (2-bit row, 4-bit column) to 4 output bits.' },
      { term: 'Avalanche Effect', definition: 'Flipping 1 input bit spreads across multiple S-boxes via E and P.' },
    ],
    pseudocode: [
      '1. E_R <- Expansion_E(R)         // 32 -> 48 bits',
      '2. X <- E_R XOR K_i              // 48 bits',
      '3. For j = 1 to 8:',
      '4.   out[j] <- S_j(X[6-bit chunk j])  // 6 -> 4 bits',
      '5. f_out <- Permutation_P(out)   // 32 bits',
      '6. L_next <- R; R_next <- L XOR f_out',
    ],
    observations: ['S-boxes are the *only* non-linear component in DES.'],
    commonMistakes: ['Reading S-box row/col using bits 0..1 instead of outer bits (b0, b5) for the row.'],
    complexity: 'O(1) constant-time table lookups and bit permutations.',
    securityStatus: 'Core teaching building block of Feistel ciphers.',
  },
};

// 12. BLOWFISH ALGORITHM
export const blowfishSpec: AlgorithmSpec = {
  slug: 'blowfish',
  name: 'Blowfish Algorithm',
  unitId: 'unit-2',
  unitTitle: 'Unit 2: Block Cipher and Data Encryption Standards',
  category: 'Other Block Ciphers',
  order: 12,
  purpose: 'A fast 64-bit 16-round Feistel block cipher using key-dependent P-array and four 32-bit S-boxes.',
  legacyWarning: '64-bit block size makes Blowfish vulnerable to birthday attacks (Sweet32) on large volumes; prefer AES.',
  fields: [
    { key: 'block', label: '64-bit Plaintext (16 hex)', type: 'text', placeholder: '0123456789ABCDEF' },
    { key: 'key', label: 'Variable-Length Key (ASCII, 4–32 chars)', type: 'text', placeholder: 'SecretKey' },
  ],
  defaultInputs: { block: '0123456789ABCDEF', key: 'SecretKey' },
  presets: [
    { name: 'Standard 64-Bit Block', description: 'Encrypts 0x0123456789ABCDEF across 16 rounds', values: { block: '0123456789ABCDEF', key: 'SecretKey' } },
    { name: 'Short 32-bit Key', description: 'Demonstrates cyclic key XOR into P1..P18', values: { block: 'FEDCBA9876543210', key: 'LABS' } },
  ],
  generateExample: () => ({ block: '1122334455667788', key: 'BlowfishKey' }),
  legend: DES_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const bErr = validateHex16(inputs.block, '64-bit block');
    if (bErr) errors.block = bErr;
    const k = inputs.key || '';
    if (k.length < 4 || k.length > 32) {
      errors.key = 'Key must be 4–32 characters (32–256 bits).';
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const blockHex = (inputs.block || '').toUpperCase();
    const keyBytes = (inputs.key || '').split('').map((c) => c.charCodeAt(0) & 0xff);
    const trace = blowfishTrace(blockHex, keyBytes);
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'Key-Dependent Setup',
      operation: 'Initialize P-Array & S-Boxes with π',
      title: `XOR key into 18-entry P-array and self-encrypt subkeys`,
      explanation: `Blowfish initializes P₁..P₁₈ and S₁..S₄ from fractional hexadecimal digits of π, XORs the variable-length key cyclically into P₁..P₁₈, and runs 521 iterations of Blowfish encryption to make all subkeys key-dependent.`,
      pseudocodeLine: [1, 2],
      stateBefore: { blockHex, keyBytes: keyBytes.length },
      stateAfter: { P1_xored: `0x${trace.pAfterKeyXor[0].toString(16).toUpperCase().padStart(8, '0')}` },
      activeInputs: { blockHex, keyLengthBits: keyBytes.length * 8 },
      derivedValues: { pArraySize: 18, sBoxEntries: 1024 },
      changedElements: ['p-array'],
      relations: [],
      auxiliary: [
        { label: 'Block Split (L₀, R₀)', value: `0x${blockHex.slice(0, 8)} | 0x${blockHex.slice(8)}`, highlight: true },
      ],
      visual: {
        kind: 'feistel-des',
        variant: 'blowfish',
        roundNumber: 0,
        totalRounds: 16,
        leftHex: blockHex.slice(0, 8),
        rightHex: blockHex.slice(8),
        nextLeftHex: blockHex.slice(0, 8),
        nextRightHex: blockHex.slice(8),
        subkeyHex: trace.rounds[0].pSubkey,
        blowfishNote: 'P₁..P₁₈ & S₁..S₄ seeded with π and mixed with key',
      },
    });

    trace.rounds.forEach((rd) => {
      steps.push({
        index: steps.length,
        phase: `Round ${rd.round}`,
        operation: `Feistel Round ${rd.round} (P${rd.round})`,
        title: `Round ${rd.round}: L⊕P${rd.round} → F(L) = 0x${rd.fOutput} → swap`,
        explanation: `XOR L (0x${rd.leftBefore}) with P${rd.round} (0x${rd.pSubkey}), split the 32 bits into four 8-bit S-box indices (a,b,c,d) to compute F = ((S₁[a]+S₂[b])⊕S₃[c])+S₄[d] = 0x${rd.fOutput}, XOR into R, and swap halves.`,
        pseudocodeLine: [4, 5, 6],
        stateBefore: { L: rd.leftBefore, R: rd.rightBefore },
        stateAfter: { nextL: rd.leftAfter, nextR: rd.rightAfter },
        activeInputs: { P_i: rd.pSubkey },
        derivedValues: { fOutput: rd.fOutput },
        changedElements: ['L', 'R'],
        relations: [],
        auxiliary: [
          { label: `P${rd.round} Subkey`, value: `0x${rd.pSubkey}` },
          { label: 'F-Function Output', value: `0x${rd.fOutput}`, highlight: true },
        ],
        visual: {
          kind: 'feistel-des',
          variant: 'blowfish',
          roundNumber: rd.round,
          totalRounds: 16,
          leftHex: rd.leftBefore,
          rightHex: rd.rightBefore,
          nextLeftHex: rd.leftAfter,
          nextRightHex: rd.rightAfter,
          subkeyHex: rd.pSubkey,
          pBoxOutput: rd.fOutput,
          blowfishNote: `F(xL) = ((S₁[a] + S₂[b] mod 2³²) ⊕ S₃[c]) + S₄[d] mod 2³²`,
        },
      });
    });

    steps.push({
      index: steps.length,
      phase: 'Post-Round Whitening',
      operation: 'Undo Last Swap & Apply P₁₇, P₁₈',
      title: `Undo final swap, XOR P₁₇ & P₁₈ → 0x${trace.outputHex}`,
      explanation: `After Round 16, undo the final swap and XOR with output whitening subkeys P₁₇ and P₁₈ to obtain ciphertext 0x${trace.outputHex}.`,
      pseudocodeLine: 7,
      stateBefore: { L16: trace.rounds[15].leftAfter, R16: trace.rounds[15].rightAfter },
      stateAfter: { ciphertext: trace.outputHex },
      activeInputs: {},
      derivedValues: { ciphertext: trace.outputHex },
      changedElements: ['output'],
      relations: [],
      auxiliary: [{ label: 'Final Ciphertext', value: `0x${trace.outputHex}`, highlight: true }],
      visual: {
        kind: 'feistel-des',
        variant: 'blowfish',
        roundNumber: 16,
        totalRounds: 16,
        leftHex: trace.rounds[15].leftAfter,
        rightHex: trace.rounds[15].rightAfter,
        nextLeftHex: trace.outputHex.slice(0, 8),
        nextRightHex: trace.outputHex.slice(8),
        subkeyHex: 'P17 / P18',
        blowfishNote: `Output whitening with P₁₇, P₁₈ → 0x${trace.outputHex}`,
      },
    });

    return {
      steps,
      summary: {
        inputSummary: `0x${blockHex}`,
        outputSummary: `0x${trace.outputHex}`,
        metrics: [
          { label: 'Block / Key', value: `64-bit / ${keyBytes.length * 8}-bit` },
          { label: 'Output', value: `0x${trace.outputHex}` },
        ],
      },
    };
  },
  supporting: {
    theory: 'Designed by Bruce Schneier in 1993, Blowfish is a 64-bit Feistel cipher with an intentionally heavy key schedule (4 KB of key-dependent S-boxes) that resists brute-force key guessing (used in bcrypt).',
    terminology: [
      { term: 'Nothing-Up-My-Sleeve Numbers', definition: 'Initializing P and S tables from π digits proves no hidden backdoor constants.' },
    ],
    pseudocode: [
      '1. Initialize P[0..17] and S[0..3][0..255] from pi',
      '2. XOR key cyclically into P[0..17], then self-encrypt all zero blocks to update P and S',
      '3. For i = 0 to 15:',
      '4.   L = L XOR P[i]; R = R XOR F(L); swap(L, R)',
      '5. swap(L, R); R = R XOR P[16]; L = L XOR P[17]',
    ],
    observations: ['Blowfish has never been cryptanalyzed in full, though its 64-bit block size limits safe data per key.'],
    commonMistakes: ['Confusing Blowfish key schedule setup cost (slow) with block encryption speed (very fast).'],
    complexity: '521 block encryptions for key setup; 16 32-bit Feistel rounds per block.',
    securityStatus: 'Legacy 64-bit block cipher (prefer Twofish or AES for encryption; Blowfish remains core to bcrypt).',
  },
};

export const UNIT2_DES_AND_OTHER_ALGORITHMS: AlgorithmSpec[] = [
  desOverviewSpec,
  desKeyGenSpec,
  desEncryptionSpec,
  desDecryptionSpec,
  desRoundFunctionSpec,
  blowfishSpec,
];
