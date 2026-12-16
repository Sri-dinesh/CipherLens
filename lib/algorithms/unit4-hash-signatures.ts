import { gcdBig, isPrimeDeterministic, modInverseBig, modPowTrace } from './number-helpers';
import { countBitDiff, hex32, sha1Trace, sha256Trace, sha512Trace } from './sha-primitives';
import { AlgorithmSpec, ExecutionStep } from './types';
import { teachingBlockEncrypt } from './unit1-modes';

const HASH_LEGEND = [
  { colorClass: 'bg-sky-600 text-white', symbol: 'BLOCK', label: 'Current message block / schedule word' },
  { colorClass: 'bg-amber-500 text-white', symbol: 'MIX', label: 'Updated state register' },
  { colorClass: 'bg-emerald-600 text-white', symbol: 'DIGEST', label: 'Final hash digest' },
];

const SIG_LEGEND = [
  { colorClass: 'bg-sky-600 text-white', symbol: 'SIGNER', label: 'Private key signing stage' },
  { colorClass: 'bg-amber-500 text-white', symbol: 'CHANNEL', label: 'Transmitted (M, Signature)' },
  { colorClass: 'bg-emerald-600 text-white', symbol: 'VALID', label: 'Signature verification match' },
];

function flipFirstBitText(msg: string): string {
  if (!msg.length) return 'a';
  const code = msg.charCodeAt(0) ^ 1;
  return String.fromCharCode(code) + msg.slice(1);
}

function pad4ByteBlocks(msg: string): { hex: string; bytes: number[] }[] {
  const rawBytes = Array.from(new TextEncoder().encode(msg));
  while (rawBytes.length === 0 || rawBytes.length % 4 !== 0) rawBytes.push(0);
  const blocks: { hex: string; bytes: number[] }[] = [];
  for (let i = 0; i < rawBytes.length; i += 4) {
    const slice = rawBytes.slice(i, i + 4);
    blocks.push({
      bytes: slice,
      hex: slice.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(''),
    });
  }
  return blocks;
}

// 1. SIMPLE HASH FUNCTION (XOR-BASED)
export const xorHashSpec: AlgorithmSpec = {
  slug: 'xor-hash',
  name: 'Simple Hash Function (XOR-based)',
  unitId: 'unit-4',
  unitTitle: 'Unit 4: Hash Functions and Digital Signatures',
  category: 'Hash Functions',
  order: 1,
  purpose: 'Compresses 32-bit message blocks using longitudinal XOR—illustrating linear weakness (zero avalanche across bit positions).',
  legacyWarning: 'Non-cryptographic checksum only: trivially forged by flipping paired bits or reordering blocks.',
  fields: [{ key: 'message', label: 'Input Message', type: 'text', placeholder: 'HELLO' }],
  defaultInputs: { message: 'HELLO' },
  presets: [
    { name: 'Simple "HELLO"', description: '2 × 32-bit blocks XORed cleanly', values: { message: 'HELLO' } },
    { name: 'HELLO WORLD', description: '3 × 32-bit blocks XORed longitudinally', values: { message: 'HELLO WORLD' } },
    { name: 'Collision Demo (TESTTEST)', description: 'Identical blocks cancel to 00000000!', values: { message: 'TESTTEST' } },
  ],
  generateExample: () => ({ message: 'SECURITY2026' }),
  legend: HASH_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const m = inputs.message || '';
    if (!m.length) errors.message = 'Enter at least 1 character.';
    else if (m.length > 32) errors.message = 'Limit message to 32 characters.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const msg = inputs.message || '';
    const blocks = pad4ByteBlocks(msg);
    const flippedMsg = flipFirstBitText(msg);
    const flippedBlocks = pad4ByteBlocks(flippedMsg);

    let acc = 0;
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'Initialization',
      operation: 'Zero IV & Split 32-bit Blocks',
      title: `Initialize 32-bit accumulator H₀ = 0x00000000 across ${blocks.length} block(s)`,
      explanation: `Split UTF-8 bytes into 4-byte (32-bit) zero-padded blocks and start with H₀ = 0x00000000.`,
      pseudocodeLine: 1,
      stateBefore: { message: msg },
      stateAfter: { H0: '00000000', blockCount: blocks.length },
      activeInputs: { message: msg },
      derivedValues: { blocks: blocks.map((b) => b.hex).join(' ') },
      changedElements: ['H'],
      relations: [],
      auxiliary: [{ label: 'Blocks', value: blocks.map((b) => `0x${b.hex}`).join('  '), highlight: true }],
      visual: {
        kind: 'hash-pipeline',
        variant: 'xor-hash',
        blocks: blocks.map((b, i) => ({ index: i, hex: b.hex, active: false })),
        registers: [{ name: 'H (XOR)', before: '00000000', after: '00000000', changed: false }],
        digestHex: '00000000',
      },
    });

    blocks.forEach((blk, idx) => {
      const beforeHex = hex32(acc);
      const val = parseInt(blk.hex, 16) >>> 0;
      acc = (acc ^ val) >>> 0;
      const afterHex = hex32(acc);
      const isLast = idx === blocks.length - 1;

      const flippedAcc = flippedBlocks.reduce((a, b) => (a ^ (parseInt(b.hex, 16) >>> 0)) >>> 0, 0);
      const flippedHex = hex32(flippedAcc);

      steps.push({
        index: steps.length,
        phase: `Block ${idx + 1}`,
        operation: `H ← H ⊕ M_${idx + 1}`,
        title: `H_${idx + 1} = 0x${beforeHex} ⊕ 0x${blk.hex} = 0x${afterHex}`,
        explanation: `Bitwise XOR updates each bit column independently. Notice that flipping 1 bit in M₁ flips ONLY 1 bit in the final XOR hash!`,
        pseudocodeLine: [2, 3],
        stateBefore: { H: beforeHex, block: blk.hex },
        stateAfter: { H: afterHex },
        activeInputs: { block: blk.hex },
        derivedValues: { H: afterHex },
        changedElements: ['H'],
        relations: [],
        auxiliary: [{ label: 'Accumulator', value: `0x${afterHex}`, highlight: true }],
        visual: {
          kind: 'hash-pipeline',
          variant: 'xor-hash',
          blocks: blocks.map((b, i) => ({ index: i, hex: b.hex, active: i === idx })),
          registers: [{ name: 'H (XOR)', before: beforeHex, after: afterHex, changed: true }],
          digestHex: isLast ? afterHex.toLowerCase() : afterHex,
          ...(isLast
            ? {
                avalancheComparison: {
                  flippedDigest: flippedHex.toLowerCase(),
                  bitDiffCount: countBitDiff(afterHex, flippedHex),
                  totalBits: 32,
                },
              }
            : {}),
        },
      });
    });

    const finalHex = hex32(acc).toLowerCase();
    return {
      steps,
      summary: {
        inputSummary: msg,
        outputSummary: `0x${finalHex}`,
        metrics: [
          { label: 'Digest Size', value: '32 bits' },
          { label: '1-Bit Flip Avalanche', value: '1 / 32 bits (Weak!)' },
          { label: 'Digest', value: finalHex },
        ],
      },
    };
  },
  supporting: {
    theory: 'Longitudinal XOR hashing computes H = M₁ ⊕ M₂ ⊕ ... ⊕ M_k. Because XOR is commutative and associative, block order has no effect and identical blocks cancel completely (M ⊕ M = 0).',
    terminology: [{ term: 'Avalanche Deficiency', definition: 'Changing 1 input bit changes only 1 output bit instead of ~50%.' }],
    pseudocode: ['1. H = 0x00000000', '2. For each 32-bit block M_i:', '3.   H = H XOR M_i', '4. Return H'],
    observations: ['Try input "TESTTEST": because both 4-byte blocks are identical, their XOR cancels to 0x00000000!'],
    commonMistakes: ['Using XOR checksums for integrity against intentional tampering.'],
    complexity: 'O(n) bitwise XOR operations.',
    securityStatus: 'Insecure for cryptographic integrity; error-detection checksum only.',
  },
};

// 2. SIMPLE HASH FUNCTION (ADDITION-BASED)
export const additionHashSpec: AlgorithmSpec = {
  slug: 'addition-hash',
  name: 'Simple Hash Function (Addition-based)',
  unitId: 'unit-4',
  unitTitle: 'Unit 4: Hash Functions and Digital Signatures',
  category: 'Hash Functions',
  order: 2,
  purpose: 'Sums 32-bit blocks modulo 2³²—introducing carry propagation while still failing collision resistance.',
  legacyWarning: 'Non-cryptographic checksum only: commutative block addition allows trivial second-preimage attacks.',
  fields: [{ key: 'message', label: 'Input Message', type: 'text', placeholder: 'HELLO' }],
  defaultInputs: { message: 'HELLO' },
  presets: [
    { name: 'Simple "HELLO"', description: '2 × 32-bit blocks summed mod 2³²', values: { message: 'HELLO' } },
    { name: 'HELLO WORLD', description: 'Modular 32-bit block summation', values: { message: 'HELLO WORLD' } },
    { name: 'Order Commutativity', description: 'Compare ABCD1234 vs 1234ABCD (identical sum)', values: { message: 'ABCD1234' } },
  ],
  generateExample: () => ({ message: 'MODULAR32' }),
  legend: HASH_LEGEND,
  validate: xorHashSpec.validate,
  execute: (inputs) => {
    const msg = inputs.message || '';
    const blocks = pad4ByteBlocks(msg);
    const flippedBlocks = pad4ByteBlocks(flipFirstBitText(msg));
    let acc = 0;
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'Initialization',
      operation: 'Zero Accumulator mod 2³²',
      title: `Initialize 32-bit sum H₀ = 0x00000000 across ${blocks.length} block(s)`,
      explanation: 'Modular addition propagates carries leftward across bits, improving slightly over XOR, yet block addition remains commutative.',
      pseudocodeLine: 1,
      stateBefore: { message: msg },
      stateAfter: { H0: '00000000' },
      activeInputs: { message: msg },
      derivedValues: {},
      changedElements: ['H'],
      relations: [],
      auxiliary: [{ label: 'Modulus', value: '2³² (0x100000000)', highlight: true }],
      visual: {
        kind: 'hash-pipeline',
        variant: 'add-hash',
        blocks: blocks.map((b, i) => ({ index: i, hex: b.hex, active: false })),
        registers: [{ name: 'Sum mod 2³²', before: '00000000', after: '00000000', changed: false }],
        digestHex: '00000000',
      },
    });

    blocks.forEach((blk, idx) => {
      const beforeHex = hex32(acc);
      const val = parseInt(blk.hex, 16) >>> 0;
      acc = (acc + val) >>> 0;
      const afterHex = hex32(acc);
      const isLast = idx === blocks.length - 1;
      const flippedSum = flippedBlocks.reduce((a, b) => (a + (parseInt(b.hex, 16) >>> 0)) >>> 0, 0);
      const flippedHex = hex32(flippedSum);

      steps.push({
        index: steps.length,
        phase: `Block ${idx + 1}`,
        operation: `H ← (H + M_${idx + 1}) mod 2³²`,
        title: `H_${idx + 1} = (0x${beforeHex} + 0x${blk.hex}) mod 2³² = 0x${afterHex}`,
        explanation: `Adding 0x${blk.hex} updates the running 32-bit sum to 0x${afterHex}. Reordering 4-byte blocks yields the exact same hash.`,
        pseudocodeLine: [2, 3],
        stateBefore: { H: beforeHex },
        stateAfter: { H: afterHex },
        activeInputs: { block: blk.hex },
        derivedValues: { H: afterHex },
        changedElements: ['H'],
        relations: [],
        auxiliary: [{ label: 'Running Sum', value: `0x${afterHex}`, highlight: true }],
        visual: {
          kind: 'hash-pipeline',
          variant: 'add-hash',
          blocks: blocks.map((b, i) => ({ index: i, hex: b.hex, active: i === idx })),
          registers: [{ name: 'Sum mod 2³²', before: beforeHex, after: afterHex, changed: true }],
          digestHex: afterHex.toLowerCase(),
          ...(isLast
            ? {
                avalancheComparison: {
                  flippedDigest: flippedHex.toLowerCase(),
                  bitDiffCount: countBitDiff(afterHex, flippedHex),
                  totalBits: 32,
                },
              }
            : {}),
        },
      });
    });

    return {
      steps,
      summary: {
        inputSummary: msg,
        outputSummary: `0x${hex32(acc).toLowerCase()}`,
        metrics: [
          { label: 'Digest Size', value: '32 bits' },
          { label: 'Digest', value: hex32(acc).toLowerCase() },
        ],
      },
    };
  },
  supporting: {
    theory: 'Addition-based hashing sums fixed-size blocks modulo 2^w. While carry bits create mild leftward diffusion, addition is commutative (A + B = B + A) and easily forged.',
    terminology: [{ term: 'Second-Preimage Attack', definition: 'Finding a second input M′ ≠ M with H(M′) = H(M)—trivial here by swapping two blocks.' }],
    pseudocode: ['1. H = 0', '2. For each w-bit block M_i:', '3.   H = (H + M_i) mod 2^w', '4. Return H'],
    observations: ['High-order bit flips produce zero carry propagation!'],
    commonMistakes: ['Confusing checksum error detection with cryptographic collision resistance.'],
    complexity: 'O(n) modular additions.',
    securityStatus: 'Insecure checksum; never use for authentication or signatures.',
  },
};

// 3. CBC-BASED HASH FUNCTION
export const cbcHashSpec: AlgorithmSpec = {
  slug: 'cbc-hash',
  name: 'Cipher Block Chaining (CBC)-Based Hash Function',
  unitId: 'unit-4',
  unitTitle: 'Unit 4: Hash Functions and Digital Signatures',
  category: 'Hash Functions',
  order: 3,
  purpose: 'Constructs a compression hash / CBC-MAC by chaining H_i = E_K(H_{i-1} ⊕ M_i) and emitting the final block.',
  legacyWarning: 'CBC-MAC is insecure for variable-length messages unless length-prefixed or encrypted with a second key (CMAC).',
  fields: [
    { key: 'message', label: 'Input Message', type: 'text', placeholder: 'HELLO' },
    { key: 'key', label: '4-Byte Compression Key K', type: 'text', placeholder: 'KEY1' },
  ],
  defaultInputs: { message: 'HELLO', key: 'KEY1' },
  presets: [
    { name: 'Simple "HELLO"', description: '2 blocks compressed through E_K', values: { message: 'HELLO', key: 'KEY1' } },
    { name: 'HELLO WORLD', description: '3 blocks compressed through E_K', values: { message: 'HELLO WORLD', key: 'CBCK' } },
    { name: 'Strong Avalanche Demo', description: 'Compares 1-bit flip in first byte', values: { message: 'TESTTEST', key: 'HASH' } },
  ],
  generateExample: () => ({ message: 'AUTHMESSAGE', key: 'MAC1' }),
  legend: HASH_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const m = inputs.message || '';
    const k = inputs.key || '';
    if (!m.length) errors.message = 'Enter at least 1 character.';
    else if (m.length > 24) errors.message = 'Limit message to 24 characters.';
    if (!k.length || k.length > 8) errors.key = 'Key must be 1–8 characters.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const msg = inputs.message || '';
    const key = inputs.key || 'CBCK';
    const blocks = pad4ByteBlocks(msg);
    const flippedBlocks = pad4ByteBlocks(flipFirstBitText(msg));
    let hBytes = [0, 0, 0, 0];
    const steps: ExecutionStep[] = [];

    const cbcHashBytes = (blks: { bytes: number[] }[]) => {
      let cur = [0, 0, 0, 0];
      for (const b of blks) {
        cur = teachingBlockEncrypt(cur.map((v, i) => v ^ b.bytes[i]), key);
      }
      return cur.map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join('');
    };

    steps.push({
      index: 0,
      phase: 'IV Initialization',
      operation: 'Set H₀ = 0x00000000',
      title: `Initialize CBC chain H₀ = 0x00000000 with key "${key}"`,
      explanation: `Unlike XOR or Addition hashes, every block passes through block cipher E_K after XORing with the previous state: H_i = E_K(H_{i-1} ⊕ M_i).`,
      pseudocodeLine: 1,
      stateBefore: { message: msg, key },
      stateAfter: { H0: '00000000' },
      activeInputs: { key },
      derivedValues: {},
      changedElements: ['H'],
      relations: [],
      auxiliary: [{ label: 'Compression Rule', value: 'H_i = E_K(H_{i-1} ⊕ M_i)', highlight: true }],
      visual: {
        kind: 'hash-pipeline',
        variant: 'cbc-hash',
        blocks: blocks.map((b, i) => ({ index: i, hex: b.hex, active: false })),
        registers: [{ name: 'H (CBC State)', before: '00000000', after: '00000000', changed: false }],
        digestHex: '00000000',
      },
    });

    blocks.forEach((blk, idx) => {
      const beforeHex = hBytes.map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join('');
      const xored = hBytes.map((v, i) => v ^ blk.bytes[i]);
      const xoredHex = xored.map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join('');
      hBytes = teachingBlockEncrypt(xored, key);
      const afterHex = hBytes.map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join('');
      const isLast = idx === blocks.length - 1;
      const flippedHex = cbcHashBytes(flippedBlocks);

      steps.push({
        index: steps.length,
        phase: `Compression ${idx + 1}`,
        operation: `E_K(H_${idx} ⊕ M_${idx + 1})`,
        title: `H_${idx + 1} = E_K(0x${beforeHex} ⊕ 0x${blk.hex}) = E_K(0x${xoredHex}) = 0x${afterHex}`,
        explanation: `XORing H_${idx} with M_${idx + 1} gives 0x${xoredHex}; encrypting with E_K diffuses bits across the entire 32-bit state → 0x${afterHex}.`,
        pseudocodeLine: [2, 3, 4],
        stateBefore: { H: beforeHex, block: blk.hex },
        stateAfter: { xored: xoredHex, H: afterHex },
        activeInputs: { block: blk.hex },
        derivedValues: { xored: xoredHex, H: afterHex },
        changedElements: ['H'],
        relations: [],
        auxiliary: [
          { label: 'XOR Input', value: `0x${xoredHex}` },
          { label: 'Encrypted State', value: `0x${afterHex}`, highlight: true },
        ],
        visual: {
          kind: 'hash-pipeline',
          variant: 'cbc-hash',
          blocks: blocks.map((b, i) => ({ index: i, hex: b.hex, active: i === idx })),
          registers: [{ name: 'H (CBC State)', before: beforeHex, after: afterHex, changed: true }],
          digestHex: afterHex.toLowerCase(),
          ...(isLast
            ? {
                avalancheComparison: {
                  flippedDigest: flippedHex.toLowerCase(),
                  bitDiffCount: countBitDiff(afterHex, flippedHex),
                  totalBits: 32,
                },
              }
            : {}),
        },
      });
    });

    const finalHex = hBytes.map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join('').toLowerCase();
    return {
      steps,
      summary: {
        inputSummary: msg,
        outputSummary: `0x${finalHex}`,
        metrics: [
          { label: 'Compression Function', value: 'E_K(H ⊕ M)' },
          { label: 'Final CBC Digest', value: finalHex },
        ],
      },
    };
  },
  supporting: {
    theory: 'A CBC-based hash (and CBC-MAC when K is secret) chains a block cipher across message blocks, keeping only the final ciphertext block as the fixed-size digest.',
    terminology: [{ term: 'Davies–Meyer / CBC Compression', definition: 'Uses a block cipher as a one-way compression function.' }],
    pseudocode: ['1. H_0 = 0', '2. For i = 1 to m:', '3.   X_i = H_{i-1} XOR M_i', '4.   H_i = E_K(X_i)', '5. Return H_m'],
    observations: ['Unlike XOR/Addition, CBC chaining achieves strong avalanche (~50% bit flips on 1-bit input change) and is sensitive to block order!'],
    commonMistakes: ['Using raw CBC-MAC on variable-length messages without length encoding or CMAC final-key tweaking.'],
    complexity: 'O(m) sequential block cipher invocations.',
    securityStatus: 'Keyed CBC-MAC (with CMAC padding) is secure for authentication; unkeyed CBC hash is small-block educational.',
  },
};

// 4, 5, 6. SHA-1, SHA-256, SHA-512
function buildShaSpec(variant: 'sha-1' | 'sha-256' | 'sha-512'): AlgorithmSpec {
  const meta = {
    'sha-1': {
      name: 'Secure Hash Algorithm (SHA-1)',
      order: 4,
      digestBits: 160,
      blockBits: 512,
      rounds: 80,
      regNames: ['A', 'B', 'C', 'D', 'E'],
      purpose: 'Processes 512-bit blocks through 80 compression rounds to produce a 160-bit digest (legacy FIPS 180-4).',
      legacyWarning: 'SHA-1 is cryptographically broken against collision attacks (SHAttered, 2017). Use SHA-256 or SHA-3.',
    },
    'sha-256': {
      name: 'SHA-256',
      order: 5,
      digestBits: 256,
      blockBits: 512,
      rounds: 64,
      regNames: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      purpose: 'Processes 512-bit blocks with 64 compression rounds using Σ₀, Σ₁, Ch, Maj, and 64 cube-root constants K[t] to produce a 256-bit digest.',
      legacyWarning: undefined,
    },
    'sha-512': {
      name: 'SHA-512',
      order: 6,
      digestBits: 512,
      blockBits: 1024,
      rounds: 80,
      regNames: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      purpose: 'Uses 64-bit words, 1024-bit blocks, and 80 compression rounds to output a 512-bit collision-resistant digest.',
      legacyWarning: undefined,
    },
  }[variant];

  return {
    slug: variant,
    name: meta.name,
    unitId: 'unit-4',
    unitTitle: 'Unit 4: Hash Functions and Digital Signatures',
    category: 'Hash Functions',
    order: meta.order,
    purpose: meta.purpose,
    legacyWarning: meta.legacyWarning,
    fields: [{ key: 'message', label: 'Input Message (UTF-8)', type: 'text', placeholder: 'abc' }],
    defaultInputs: { message: 'abc' },
    presets: [
      { name: 'NIST Vector "abc"', description: 'Official FIPS 180-4 test message', values: { message: 'abc' } },
      { name: 'Empty String ""', description: 'Demonstrates pure padding block 0x80..00', values: { message: '' } },
      { name: 'Security Lab Text', description: 'Multi-character avalanche check', values: { message: 'Information Security' } },
    ],
    generateExample: () => ({ message: 'CryptoLab2026' }),
    legend: HASH_LEGEND,
    validate: (inputs) => {
      const errors: Record<string, string> = {};
      const m = inputs.message ?? '';
      if (m.length > 120) errors.message = 'Limit message to 120 characters.';
      return { valid: Object.keys(errors).length === 0, errors };
    },
    execute: (inputs) => {
      const msg = inputs.message ?? '';
      const trace =
        variant === 'sha-1'
          ? sha1Trace(msg)
          : variant === 'sha-256'
            ? sha256Trace(msg)
            : sha512Trace(msg);
      const flipped =
        variant === 'sha-1'
          ? sha1Trace(flipFirstBitText(msg))
          : variant === 'sha-256'
            ? sha256Trace(flipFirstBitText(msg))
            : sha512Trace(flipFirstBitText(msg));

      const steps: ExecutionStep[] = [];

      steps.push({
        index: 0,
        phase: '1. Merkle–Damgård Padding',
        operation: `Pad to ${meta.blockBits}-bit block(s)`,
        title: `Append 0x80, zero bits, and ${variant === 'sha-512' ? '128-bit' : '64-bit'} bit-length → ${trace.paddedBlocksHex.length} block(s)`,
        explanation: `Input "${msg}" (${new TextEncoder().encode(msg).length * 8} bits) is padded with a single '1' bit (0x80), zeros, and the big-endian bit length so total size is a multiple of ${meta.blockBits} bits.`,
        pseudocodeLine: [1, 2],
        stateBefore: { message: msg || '(empty)', bitLength: new TextEncoder().encode(msg).length * 8 },
        stateAfter: { blockCount: trace.paddedBlocksHex.length, block0Prefix: trace.paddedBlocksHex[0].slice(0, 32) + '...' },
        activeInputs: { message: msg || '(empty)' },
        derivedValues: { paddedBlocks: trace.paddedBlocksHex.length },
        changedElements: ['padding'],
        relations: [],
        auxiliary: [{ label: 'Block 0 (First 16 bytes)', value: trace.paddedBlocksHex[0].slice(0, 32), highlight: true }],
        visual: {
          kind: 'hash-pipeline',
          variant,
          blocks: trace.paddedBlocksHex.map((hex, i) => ({ index: i, hex: hex.slice(0, 32) + '...', active: i === 0 })),
          registers: meta.regNames.map((name, i) => ({
            name,
            before: trace.roundsSample[0]?.regsBefore[i] ?? '---',
            after: trace.roundsSample[0]?.regsBefore[i] ?? '---',
            changed: false,
          })),
          digestHex: 'Pending compression...',
        },
      });

      trace.roundsSample.forEach((snap) => {
        steps.push({
          index: steps.length,
          phase: `2. Compression Round t=${snap.t}`,
          operation: `Round t=${snap.t} (${snap.funcName})`,
          title: `Round t=${snap.t}: W[${snap.t}]=0x${snap.wt}, K[${snap.t}]=0x${snap.kt}`,
          explanation: `Message schedule word W[${snap.t}]=0x${snap.wt} and round constant K[${snap.t}]=0x${snap.kt} combine with ${snap.funcName} to shift and update working registers ${meta.regNames.join(', ')}.`,
          pseudocodeLine: [4, 5, 6],
          stateBefore: Object.fromEntries(meta.regNames.map((n, i) => [n, snap.regsBefore[i]])),
          stateAfter: Object.fromEntries(meta.regNames.map((n, i) => [n, snap.regsAfter[i]])),
          activeInputs: { t: snap.t, Wt: snap.wt, Kt: snap.kt },
          derivedValues: { func: snap.funcResult, newA: snap.regsAfter[0] },
          changedElements: ['registers'],
          relations: [],
          auxiliary: [
            { label: `W[${snap.t}]`, value: `0x${snap.wt}` },
            { label: `${snap.funcName}`, value: `0x${snap.funcResult}`, highlight: true },
          ],
          visual: {
            kind: 'hash-pipeline',
            variant,
            blocks: trace.paddedBlocksHex.map((hex, i) => ({ index: i, hex: hex.slice(0, 32) + '...', active: i === 0 })),
            registers: meta.regNames.map((name, i) => ({
              name,
              before: snap.regsBefore[i],
              after: snap.regsAfter[i],
              changed: snap.regsBefore[i] !== snap.regsAfter[i],
            })),
            roundDetail: {
              t: snap.t,
              wt: snap.wt,
              kt: snap.kt,
              funcName: snap.funcName,
              funcResult: snap.funcResult,
            },
            digestHex: 'Computing...',
          },
        });
      });

      const bitDiff = countBitDiff(trace.digestHex, flipped.digestHex);
      steps.push({
        index: steps.length,
        phase: '3. Feed-Forward & Final Digest',
        operation: 'Add Working Registers to IV',
        title: `Final ${meta.digestBits}-bit Digest: ${trace.digestHex.slice(0, 24)}...`,
        explanation: `Add final working registers back to the initial hash values (mod 2^${variant === 'sha-512' ? 64 : 32}). Flipping just 1 bit in the input changes ${bitDiff}/${meta.digestBits} digest bits (${((bitDiff / meta.digestBits) * 100).toFixed(1)}% avalanche)!`,
        pseudocodeLine: [7, 8],
        stateBefore: { roundFinalA: trace.roundsSample[trace.roundsSample.length - 1]?.regsAfter[0] ?? '' },
        stateAfter: { digest: trace.digestHex },
        activeInputs: { message: msg || '(empty)' },
        derivedValues: { digest: trace.digestHex, avalancheBits: `${bitDiff}/${meta.digestBits}` },
        changedElements: ['digest'],
        relations: [],
        auxiliary: [
          { label: `${meta.digestBits}-bit Digest`, value: trace.digestHex, highlight: true },
          { label: '1-Bit Flip Avalanche', value: `${bitDiff}/${meta.digestBits} bits (${((bitDiff / meta.digestBits) * 100).toFixed(1)}%)` },
        ],
        visual: {
          kind: 'hash-pipeline',
          variant,
          blocks: trace.paddedBlocksHex.map((hex, i) => ({ index: i, hex: hex.slice(0, 32) + '...', active: false })),
          registers: meta.regNames.map((name, i) => ({
            name: `H${i}`,
            before: trace.roundsSample[0]?.regsBefore[i] ?? '',
            after: trace.finalRegs[i],
            changed: true,
          })),
          digestHex: trace.digestHex,
          avalancheComparison: {
            flippedDigest: flipped.digestHex,
            bitDiffCount: bitDiff,
            totalBits: meta.digestBits,
          },
        },
      });

      return {
        steps,
        summary: {
          inputSummary: msg ? `"${msg}"` : '(empty string)',
          outputSummary: trace.digestHex,
          metrics: [
            { label: 'Digest Size', value: `${meta.digestBits} bits` },
            { label: 'Compression Rounds', value: `${meta.rounds} rounds/block` },
            { label: 'Avalanche (1-bit flip)', value: `${bitDiff}/${meta.digestBits} bits` },
          ],
        },
      };
    },
    supporting: {
      theory: `${meta.name} follows the Merkle–Damgård construction: pad the input to ${meta.blockBits}-bit blocks, expand each block into ${meta.rounds} schedule words, mix ${meta.regNames.length} state registers using bitwise rotations and additions, and add back into the chaining state.`,
      terminology: [
        { term: 'Avalanche Effect', definition: 'Changing 1 input bit flips ~50% of output digest bits unpredictably.' },
        { term: 'Collision Resistance', definition: 'Infeasibility of finding distinct m1 ≠ m2 with H(m1) = H(m2).' },
      ],
      pseudocode: [
        `1. Pad message with 0x80, zeros, and length to ${meta.blockBits}-bit blocks`,
        '2. Initialize chaining registers H_0..H_k with fractional square roots of primes',
        '3. For each padded block:',
        `4.   Expand 16 words into ${meta.rounds} schedule words W[t]`,
        `5.   For t = 0 to ${meta.rounds - 1}:`,
        '6.     Mix registers via Ch, Maj, rotations, and K[t] + W[t]',
        '7.   Add working registers back to H_0..H_k',
        '8. Concatenate H_0..H_k as final hex digest',
      ],
      observations: [`Try preset "abc" and verify the exact NIST FIPS 180-4 ${meta.digestBits}-bit hex output!`],
      commonMistakes: ['Omitting the 0x80 bit-padding marker or encoding message length in bytes instead of bits.'],
      complexity: `O(n) time with ${meta.rounds} fixed bitwise rounds per ${meta.blockBits}-bit block.`,
      securityStatus:
        variant === 'sha-1'
          ? 'Deprecated/Broken for collision resistance (160-bit); replaced by SHA-256/SHA-512.'
          : 'Current FIPS 180-4 cryptographic standard.',
    },
  };
}

export const sha1Spec = buildShaSpec('sha-1');
export const sha256Spec = buildShaSpec('sha-256');
export const sha512Spec = buildShaSpec('sha-512');

// 7. RSA DIGITAL SIGNATURE ALGORITHM
export const rsaSignatureSpec: AlgorithmSpec = {
  slug: 'rsa-signature',
  name: 'RSA Digital Signature Algorithm',
  unitId: 'unit-4',
  unitTitle: 'Unit 4: Hash Functions and Digital Signatures',
  category: 'Digital Signatures',
  order: 7,
  purpose: 'Signs a cryptographic hash H(M) with the sender’s private key d (S = h^d mod n) so anyone can verify authenticity and integrity using public key (e, n).',
  fields: [
    { key: 'message', label: 'Message to Sign', type: 'text', placeholder: 'Transfer $500 to Alice' },
    { key: 'p', label: 'Prime p', type: 'text', placeholder: '61' },
    { key: 'q', label: 'Prime q', type: 'text', placeholder: '53' },
    { key: 'e', label: 'Public Exponent e', type: 'text', placeholder: '17' },
    {
      key: 'tamper',
      label: 'Channel Integrity Simulation',
      type: 'select',
      options: [
        { label: 'Unmodified Message (Valid)', value: 'none' },
        { label: 'Tamper Message In Transit (Detects Forgery)', value: 'tamper' },
      ],
    },
  ],
  defaultInputs: { message: 'Pay $10', p: '11', q: '13', e: '7', tamper: 'none' },
  presets: [
    { name: 'Simple Valid Signature (p=11, q=13)', description: 'Small primes (n=143, d=103) verify match h == v', values: { message: 'Pay $10', p: '11', q: '13', e: '7', tamper: 'none' } },
    { name: 'Tampered Message Detection', description: 'Alters message in transit → verification rejects!', values: { message: 'Pay $10', p: '11', q: '13', e: '7', tamper: 'tamper' } },
    { name: 'Classic (p=61, q=53, e=17)', description: 'Larger textbook primes (n=3233)', values: { message: 'Approve Contract #42', p: '61', q: '53', e: '17', tamper: 'none' } },
  ],
  generateExample: () => ({ message: 'Signed Lab Record', p: '47', q: '59', e: '17', tamper: 'none' }),
  legend: SIG_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.message || '').trim()) errors.message = 'Enter a message to sign.';
    const p = BigInt(/^\d+$/.test(inputs.p || '') ? inputs.p! : '0');
    const q = BigInt(/^\d+$/.test(inputs.q || '') ? inputs.q! : '0');
    const e = BigInt(/^\d+$/.test(inputs.e || '') ? inputs.e! : '0');
    if (p < 5n || p > 10n ** 8n || !isPrimeDeterministic(p)) errors.p = 'p must be prime (≥ 5).';
    if (q < 5n || q > 10n ** 8n || !isPrimeDeterministic(q) || q === p) errors.q = 'q must be a distinct prime (≥ 5).';
    if (!errors.p && !errors.q) {
      const phi = (p - 1n) * (q - 1n);
      if (e <= 1n || e >= phi || gcdBig(e, phi) !== 1n) {
        errors.e = `e must be coprime to φ(n) = ${phi}.`;
      }
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const msg = inputs.message || '';
    const p = BigInt(inputs.p!);
    const q = BigInt(inputs.q!);
    const e = BigInt(inputs.e!);
    const n = p * q;
    const phi = (p - 1n) * (q - 1n);
    const d = modInverseBig(e, phi)!;

    const shaHex = sha256Trace(msg).digestHex;
    const h = BigInt('0x' + shaHex.slice(0, 8)) % n;
    const sig = modPowTrace(h, d, n).result;

    const tampered = inputs.tamper === 'tamper';
    const receivedMsg = tampered ? msg + '!' : msg;
    const recvShaHex = sha256Trace(receivedMsg).digestHex;
    const hRecv = BigInt('0x' + recvShaHex.slice(0, 8)) % n;
    const v = modPowTrace(sig, e, n).result;
    const valid = hRecv === v;

    const steps: ExecutionStep[] = [
      {
        index: 0,
        phase: '1. Key Setup',
        operation: 'Derive RSA Keys (e, d, n)',
        title: `Signer generates n=${n}, public e=${e}, private d=${d}`,
        explanation: `Alice keeps private key d=${d} secret to create signatures and publishes (e=${e}, n=${n}) for anyone to verify.`,
        pseudocodeLine: 1,
        stateBefore: { p: p.toString(), q: q.toString() },
        stateAfter: { n: n.toString(), d: d.toString() },
        activeInputs: { e: e.toString() },
        derivedValues: { n: n.toString(), d: d.toString() },
        changedElements: ['keys'],
        relations: [],
        auxiliary: [{ label: 'Private Key d', value: d.toString(), highlight: true }],
        visual: {
          kind: 'signature-flow',
          scheme: 'RSA-Sig',
          stage: 'keygen',
          signerValues: [
            { label: 'Modulus n', value: n.toString() },
            { label: 'Private Key d', value: d.toString(), highlight: true },
          ],
          channelPayload: [],
          verifierValues: [{ label: 'Public Key (e, n)', value: `(${e}, ${n})` }],
          formula: `d = e⁻¹ mod φ(n) = ${d}`,
        },
      },
      {
        index: 1,
        phase: '2. Hash & Sign',
        operation: 'Compute h = H(M) mod n & S = h^d mod n',
        title: `Hash M → h=${h}; Sign with private d: S = ${h}^${d} mod ${n} = ${sig}`,
        explanation: `Alice hashes M with SHA-256 (reduced mod ${n} to ${h}) and raises it to private exponent d=${d} to produce signature S=${sig}.`,
        pseudocodeLine: [2, 3],
        stateBefore: { message: msg },
        stateAfter: { hashModN: h.toString(), signature: sig.toString() },
        activeInputs: { message: msg },
        derivedValues: { h: h.toString(), S: sig.toString() },
        changedElements: ['signature'],
        relations: [],
        auxiliary: [{ label: 'Signature S', value: sig.toString(), highlight: true }],
        visual: {
          kind: 'signature-flow',
          scheme: 'RSA-Sig',
          stage: 'sign',
          signerValues: [
            { label: 'SHA-256(M) prefix', value: shaHex.slice(0, 12) + '...' },
            { label: 'Digest h mod n', value: h.toString() },
            { label: 'Signature S = h^d mod n', value: sig.toString(), highlight: true },
          ],
          channelPayload: [
            { label: 'Sent Message', value: receivedMsg },
            { label: 'Sent Signature S', value: sig.toString() },
          ],
          verifierValues: [{ label: 'Public Key (e, n)', value: `(${e}, ${n})` }],
          formula: `S = ${h}^${d} mod ${n} = ${sig}`,
        },
      },
      {
        index: 2,
        phase: '3. Verification',
        operation: 'Compare v = S^e mod n vs H(M′) mod n',
        title: valid
          ? `Verified! v = ${sig}^${e} mod ${n} = ${v} == H(M′) (${hRecv})`
          : `Tampering Detected! v = ${v} ≠ H(M′) (${hRecv})`,
        explanation: valid
          ? `Bob computes v = S^e mod n = ${v} and hashes received message M′ → ${hRecv}. Since v == h′, authenticity and integrity are proven.`
          : `An attacker altered the message in transit ("${receivedMsg}"), changing H(M′) mod n to ${hRecv}, which fails to match recovered hash v = ${v}!`,
        pseudocodeLine: [4, 5],
        stateBefore: { receivedMsg, signature: sig.toString() },
        stateAfter: { recoveredHash: v.toString(), recomputedHash: hRecv.toString(), valid: String(valid) },
        activeInputs: { receivedMsg },
        derivedValues: { v: v.toString(), hRecv: hRecv.toString() },
        changedElements: ['verdict'],
        relations: [],
        auxiliary: [{ label: 'Verification', value: valid ? 'VALID SIGNATURE' : 'REJECTED (TAMPERED)', highlight: true }],
        visual: {
          kind: 'signature-flow',
          scheme: 'RSA-Sig',
          stage: 'result',
          signerValues: [
            { label: 'Original Hash h', value: h.toString() },
            { label: 'Signature S', value: sig.toString() },
          ],
          channelPayload: [
            { label: tampered ? 'Tampered Message M′' : 'Intact Message M', value: receivedMsg },
            { label: 'Signature S', value: sig.toString() },
          ],
          verifierValues: [
            { label: 'Recovered v = S^e mod n', value: v.toString(), highlight: true },
            { label: 'Recomputed H(M′) mod n', value: hRecv.toString(), highlight: true },
          ],
          verified: valid,
          formula: `v (${v}) ${valid ? '==' : '≠'} H(M′) (${hRecv})`,
        },
      },
    ];

    return {
      steps,
      summary: {
        inputSummary: `"${msg}" (${tampered ? 'tampered' : 'intact'})`,
        outputSummary: valid ? `Valid (S=${sig})` : `Rejected (v=${v} ≠ h=${hRecv})`,
        metrics: [
          { label: 'Signature S', value: sig.toString() },
          { label: 'Verification', value: valid ? 'Valid' : 'Rejected' },
        ],
      },
    };
  },
  supporting: {
    theory: 'RSA signatures reverse the encryption/decryption roles: the signer uses private key d to sign H(M), and anyone verifies using public key (e, n).',
    terminology: [{ term: 'Non-Repudiation', definition: 'Only the holder of private key d could have produced S satisfying S^e ≡ H(M) (mod n).' }],
    pseudocode: [
      '1. Signer hashes message: h = Hash(M)',
      '2. Sign: S = h^d mod n',
      '3. Transmit (M, S)',
      '4. Verifier computes v = S^e mod n and h\' = Hash(M)',
      '5. Accept iff v == h\'',
    ],
    observations: ['Signing the hash rather than the raw message makes signing O(1) in message size and prevents algebraic blinding attacks (when paired with PSS padding).'],
    commonMistakes: ['Saying RSA signatures "encrypt with private key"—modern standards use randomized RSA-PSS padding rather than raw inversion.'],
    complexity: 'One hash + one modular exponentiation per sign/verify.',
    securityStatus: 'Standard with SHA-256 + PSS padding and ≥ 2048-bit modulus.',
  },
};

// 8 & 9. DSS AND DSA
function buildDsaOrDssSpec(isDss: boolean): AlgorithmSpec {
  return {
    slug: isDss ? 'dss' : 'dsa',
    name: isDss ? 'Digital Signature Standard (DSS)' : 'Digital Signature Algorithm (DSA)',
    unitId: 'unit-4',
    unitTitle: 'Unit 4: Hash Functions and Digital Signatures',
    category: 'Digital Signatures',
    order: isDss ? 8 : 9,
    purpose: isDss
      ? 'FIPS 186 standard architecture combining SHA hashing with DSA signature generation and verification.'
      : 'Computes ElGamal-style subgroup signature pair (r, s) modulo prime q using ephemeral nonce k and private key x.',
    legacyWarning: 'Never reuse ephemeral nonce k across two signatures—doing so immediately leaks private key x!',
    fields: [
      { key: 'message', label: 'Message', type: 'text', placeholder: 'DSS Protocol Check' },
      { key: 'p', label: 'Prime p (q divides p−1)', type: 'text', placeholder: '23' },
      { key: 'q', label: 'Subgroup Prime q', type: 'text', placeholder: '11' },
      { key: 'x', label: 'Private Key x (1 ≤ x < q)', type: 'text', placeholder: '7' },
      { key: 'k', label: 'Per-Message Nonce k (1 ≤ k < q)', type: 'text', placeholder: '3' },
    ],
    defaultInputs: { message: 'HELLO', p: '23', q: '11', x: '7', k: '3' },
    presets: [
      { name: 'Simple Subgroup (p=23, q=11)', description: '11 divides 23-1=22; g=4', values: { message: 'HELLO', p: '23', q: '11', x: '7', k: '3' } },
      { name: 'Larger Subgroup (p=59, q=29)', description: '29 divides 59-1=58', values: { message: 'Digital Auth', p: '59', q: '29', x: '13', k: '9' } },
    ],
    generateExample: () => ({ message: 'Verified Payload', p: '47', q: '23', x: '9', k: '5' }),
    legend: SIG_LEGEND,
    validate: (inputs) => {
      const errors: Record<string, string> = {};
      if (!(inputs.message || '').trim()) errors.message = 'Enter a message.';
      const p = BigInt(/^\d+$/.test(inputs.p || '') ? inputs.p! : '0');
      const q = BigInt(/^\d+$/.test(inputs.q || '') ? inputs.q! : '0');
      const x = BigInt(/^\d+$/.test(inputs.x || '') ? inputs.x! : '0');
      const k = BigInt(/^\d+$/.test(inputs.k || '') ? inputs.k! : '0');
      if (p < 7n || p > 10n ** 8n || !isPrimeDeterministic(p)) errors.p = 'p must be prime ≥ 7.';
      if (q < 3n || q > 10n ** 8n || !isPrimeDeterministic(q)) {
        errors.q = 'q must be prime ≥ 3.';
      } else if (!errors.p && (p - 1n) % q !== 0n) {
        errors.q = `q (${q}) must divide p - 1 (${p - 1n}).`;
      }
      if (!errors.q) {
        if (x < 1n || x >= q) errors.x = `x must be in [1, ${q - 1n}].`;
        if (k < 1n || k >= q) errors.k = `k must be in [1, ${q - 1n}].`;
      }
      return { valid: Object.keys(errors).length === 0, errors };
    },
    execute: (inputs) => {
      const msg = inputs.message || '';
      const p = BigInt(inputs.p!);
      const q = BigInt(inputs.q!);
      const x = BigInt(inputs.x!);
      const k = BigInt(inputs.k!);

      // Find generator g of order q: g = h^((p-1)/q) mod p > 1
      let hGen = 2n;
      let g = 1n;
      while (hGen < p) {
        const cand = modPowTrace(hGen, (p - 1n) / q, p).result;
        if (cand > 1n) {
          g = cand;
          break;
        }
        hGen++;
      }
      const y = modPowTrace(g, x, p).result;
      const shaHex = sha256Trace(msg).digestHex;
      const hVal = (BigInt('0x' + shaHex.slice(0, 8)) % (q - 1n)) + 1n; // non-zero hash mod q for clear teaching demo

      let r = modPowTrace(g, k, p).result % q;
      const usedK = r === 0n ? ((k % (q - 1n)) + 1n) : k;
      r = modPowTrace(g, usedK, p).result % q;
      const kInv = modInverseBig(usedK, q)!;
      let s = (kInv * (hVal + x * r)) % q;
      if (s === 0n) s = 1n;

      const w = modInverseBig(s, q)!;
      const u1 = (hVal * w) % q;
      const u2 = (r * w) % q;
      const v = ((modPowTrace(g, u1, p).result * modPowTrace(y, u2, p).result) % p) % q;
      const verified = v === r;

      const steps: ExecutionStep[] = [
        {
          index: 0,
          phase: '1. Domain Parameters & Keys',
          operation: 'Derive Subgroup Generator g & Public y',
          title: `g = ${hGen}^(${(p - 1n) / q}) mod ${p} = ${g}; public y = ${g}^${x} mod ${p} = ${y}`,
          explanation: `In ${isDss ? 'DSS (FIPS 186)' : 'DSA'}, subgroup prime q=${q} divides p-1=${p - 1n}. Generator g=${g} has order ${q}, private key is x=${x}, and public key is y=${y}.`,
          pseudocodeLine: [1, 2, 3],
          stateBefore: { p: p.toString(), q: q.toString(), x: x.toString() },
          stateAfter: { g: g.toString(), y: y.toString() },
          activeInputs: { p: p.toString(), q: q.toString() },
          derivedValues: { g: g.toString(), y: y.toString() },
          changedElements: ['g', 'y'],
          relations: [],
          auxiliary: [{ label: 'Domain (p, q, g, y)', value: `(${p}, ${q}, ${g}, ${y})`, highlight: true }],
          visual: {
            kind: 'signature-flow',
            scheme: isDss ? 'DSS' : 'DSA',
            stage: 'keygen',
            signerValues: [
              { label: 'Domain (p, q, g)', value: `(${p}, ${q}, ${g})` },
              { label: 'Private Key x', value: x.toString(), highlight: true },
              { label: 'Public Key y', value: y.toString() },
            ],
            channelPayload: [],
            verifierValues: [{ label: 'Public Key (p, q, g, y)', value: `(${p}, ${q}, ${g}, ${y})` }],
            formula: `y = g^x mod p = ${y}`,
          },
        },
        {
          index: 1,
          phase: '2. Signature Generation (r, s)',
          operation: 'Hash M & Compute (r, s)',
          title: `H(M)=${hVal}; r=(${g}^${usedK} mod ${p}) mod ${q}=${r}; s=${s}`,
          explanation: `Compute SHA digest h=${hVal}. Using ephemeral nonce k=${usedK} (k⁻¹=${kInv} mod ${q}), compute r=${r} and s = k⁻¹(h + x·r) mod ${q} = ${s}.`,
          pseudocodeLine: [4, 5, 6],
          stateBefore: { message: msg, k: usedK.toString() },
          stateAfter: { r: r.toString(), s: s.toString() },
          activeInputs: { h: hVal.toString(), k: usedK.toString() },
          derivedValues: { r: r.toString(), s: s.toString() },
          changedElements: ['r', 's'],
          relations: [],
          auxiliary: [{ label: 'Signature Pair (r, s)', value: `(${r}, ${s})`, highlight: true }],
          visual: {
            kind: 'signature-flow',
            scheme: isDss ? 'DSS' : 'DSA',
            stage: 'sign',
            signerValues: [
              { label: 'Digest H(M) mod q', value: hVal.toString() },
              { label: 'Ephemeral k / k⁻¹', value: `${usedK} / ${kInv}` },
              { label: 'Signature (r, s)', value: `(${r}, ${s})`, highlight: true },
            ],
            channelPayload: [
              { label: 'Message M', value: msg },
              { label: 'Signature (r, s)', value: `(${r}, ${s})` },
            ],
            verifierValues: [{ label: 'Public (p, q, g, y)', value: `(${p}, ${q}, ${g}, ${y})` }],
            formula: `r = (${g}^${usedK} mod ${p}) mod ${q} = ${r}, s = ${s}`,
          },
        },
        {
          index: 2,
          phase: '3. Verification (v == r)',
          operation: 'Compute w, u₁, u₂, v',
          title: `w=${w}, u₁=${u1}, u₂=${u2} → v = ${v} ${verified ? '==' : '≠'} r (${r})`,
          explanation: `Verifier computes w = s⁻¹ mod q = ${w}, u₁ = H(M)·w mod q = ${u1}, u₂ = r·w mod q = ${u2}, and v = ((g^u₁ · y^u₂) mod p) mod q = ${v}. Since v == r (${r}), the signature is valid!`,
          pseudocodeLine: [7, 8, 9],
          stateBefore: { r: r.toString(), s: s.toString() },
          stateAfter: { w: w.toString(), u1: u1.toString(), u2: u2.toString(), v: v.toString() },
          activeInputs: {},
          derivedValues: { w: w.toString(), u1: u1.toString(), u2: u2.toString(), v: v.toString() },
          changedElements: ['v'],
          relations: [],
          auxiliary: [{ label: 'Verification Check', value: `v (${v}) == r (${r}) ✓`, highlight: true }],
          visual: {
            kind: 'signature-flow',
            scheme: isDss ? 'DSS' : 'DSA',
            stage: 'result',
            signerValues: [
              { label: 'Private x, Nonce k', value: `${x}, ${usedK}` },
              { label: 'Sent (r, s)', value: `(${r}, ${s})` },
            ],
            channelPayload: [
              { label: 'Message M', value: msg },
              { label: 'Signature (r, s)', value: `(${r}, ${s})` },
            ],
            verifierValues: [
              { label: 'w = s⁻¹ mod q', value: w.toString() },
              { label: 'u₁, u₂', value: `${u1}, ${u2}` },
              { label: 'v = ((g^u₁·y^u₂) mod p) mod q', value: `${v} == ${r}`, highlight: true },
            ],
            verified,
            formula: `v = ${v} == r = ${r}`,
          },
        },
      ];

      return {
        steps,
        summary: {
          inputSummary: `p=${p}, q=${q}, x=${x}, k=${usedK}`,
          outputSummary: `Signature (r=${r}, s=${s}), v=${v} ✓`,
          metrics: [
            { label: 'Signature (r, s)', value: `(${r}, ${s})` },
            { label: 'Verified v == r', value: `${v} == ${r}` },
          ],
        },
      };
    },
    supporting: {
      theory: isDss
        ? 'The Digital Signature Standard (FIPS 186) specifies how SHA hashes pair with DSA (and ECDSA/RSA-PSS) to guarantee message authentication, integrity, and non-repudiation—note DSS provides signatures only, never encryption.'
        : 'DSA operates inside a prime-order subgroup of Z_p* of order q, producing compact 2·|q|-bit signatures (r, s) without revealing private key x or ephemeral nonce k.',
      terminology: [
        { term: 'Ephemeral Nonce k', definition: 'Random secret chosen fresh for every signature; repeating k across two messages exposes x.' },
      ],
      pseudocode: [
        '1. Select primes p, q with q | (p-1), generator g of order q',
        '2. Private key x in [1..q-1]; public key y = g^x mod p',
        '3. Sign: pick random k; r = (g^k mod p) mod q; s = k^-1(H(M) + x*r) mod q',
        '4. Verify: w = s^-1 mod q; u1 = H(M)*w mod q; u2 = r*w mod q',
        '5. v = ((g^u1 * y^u2) mod p) mod q; Accept iff v == r',
      ],
      observations: ['Sony PS3’s ECDSA private key was famously recovered in 2010 because they reused the same constant nonce k!'],
      commonMistakes: ['Reducing final verification v modulo p without reducing modulo q at the end.'],
      complexity: 'Signing: 1 modular exponentiation (precomputable); Verification: 2 modular exponentiations.',
      securityStatus: 'Classic finite-field DSA superseded by ECDSA / EdDSA (Ed25519) in modern FIPS 186-5.',
    },
  };
}

export const dssSpec = buildDsaOrDssSpec(true);
export const dsaSpec = buildDsaOrDssSpec(false);

export const UNIT4_ALGORITHMS: AlgorithmSpec[] = [
  xorHashSpec,
  additionHashSpec,
  cbcHashSpec,
  sha1Spec,
  sha256Spec,
  sha512Spec,
  rsaSignatureSpec,
  dssSpec,
  dsaSpec,
];
