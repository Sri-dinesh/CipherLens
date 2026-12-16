import { AlgorithmSpec, BlockModeVisual, ExecutionStep } from './types';

function bytesToHex(bytes: number[]): string {
  return bytes.map((b) => (b & 0xff).toString(16).toUpperCase().padStart(2, '0')).join('');
}

function hexToBytes(hex: string): number[] {
  const clean = hex.replace(/[^0-9A-Fa-f]/g, '').padEnd(8, '0').slice(0, 8);
  const out: number[] = [];
  for (let i = 0; i < 8; i += 2) {
    out.push(parseInt(clean.slice(i, i + 2), 16));
  }
  return out;
}

function textToBlocks4(text: string): { hex: string; ascii: string; bytes: number[] }[] {
  const padded = text.padEnd(Math.ceil(Math.max(text.length, 4) / 4) * 4, '_');
  const blocks: { hex: string; ascii: string; bytes: number[] }[] = [];
  for (let i = 0; i < padded.length; i += 4) {
    const slice = padded.slice(i, i + 4);
    const bytes = slice.split('').map((c) => c.charCodeAt(0) & 0xff);
    blocks.push({ hex: bytesToHex(bytes), ascii: slice, bytes });
  }
  return blocks;
}

function xorBytes(a: number[], b: number[]): number[] {
  return a.map((x, i) => (x ^ (b[i] ?? 0)) & 0xff);
}

// Invertible 4-round 32-bit Feistel teaching block cipher
function roundF(half16: number, roundKey: number): number {
  const mixed = ((half16 * 0x45d9f3b) ^ roundKey) >>> 0;
  return ((mixed ^ (mixed >>> 13)) & 0xffff);
}

function deriveRoundKeys(keyStr: string): number[] {
  const kBytes = keyStr
    .padEnd(4, 'K')
    .slice(0, 4)
    .split('')
    .map((c) => c.charCodeAt(0) & 0xff);
  const base = ((kBytes[0] << 24) | (kBytes[1] << 16) | (kBytes[2] << 8) | kBytes[3]) >>> 0;
  return [
    (base ^ 0x9e37) & 0xffff,
    ((base >>> 8) ^ 0x7f4a) & 0xffff,
    ((base >>> 16) ^ 0xc6ef) & 0xffff,
    ((base ^ (base >>> 12)) ^ 0x3a5d) & 0xffff,
  ];
}

export function teachingBlockEncrypt(block4: number[], keyStr: string): number[] {
  const keys = deriveRoundKeys(keyStr);
  let L = ((block4[0] << 8) | block4[1]) & 0xffff;
  let R = ((block4[2] << 8) | block4[3]) & 0xffff;
  for (let r = 0; r < 4; r++) {
    const nextL = R;
    const nextR = (L ^ roundF(R, keys[r])) & 0xffff;
    L = nextL;
    R = nextR;
  }
  return [(L >>> 8) & 0xff, L & 0xff, (R >>> 8) & 0xff, R & 0xff];
}

export function teachingBlockDecrypt(block4: number[], keyStr: string): number[] {
  const keys = deriveRoundKeys(keyStr);
  let L = ((block4[0] << 8) | block4[1]) & 0xffff;
  let R = ((block4[2] << 8) | block4[3]) & 0xffff;
  for (let r = 3; r >= 0; r--) {
    const prevR = L;
    const prevL = (R ^ roundF(prevR, keys[r])) & 0xffff;
    L = prevL;
    R = prevR;
  }
  return [(L >>> 8) & 0xff, L & 0xff, (R >>> 8) & 0xff, R & 0xff];
}

const MODE_LEGEND = [
  { colorClass: 'bg-sky-600 text-white', symbol: 'ACTIVE', label: 'Current block / cipher core' },
  { colorClass: 'bg-amber-500 text-white', symbol: 'CHAIN', label: 'XOR / IV / feedback wire' },
  { colorClass: 'bg-emerald-600 text-white', symbol: 'DONE', label: 'Completed output block' },
];

function validateModeInputs(inputs: Record<string, string>, requiresIv: boolean) {
  const errors: Record<string, string> = {};
  const text = inputs.text || '';
  const key = inputs.key || '';
  if (!text.length) errors.text = 'Enter at least 1 character of plaintext.';
  else if (text.length > 16) errors.text = 'Limit input to 16 characters (4 blocks of 32 bits).';
  if (!key.length || key.length > 8) errors.key = 'Key must be 1–8 characters.';
  if (requiresIv) {
    const iv = (inputs.iv || '').trim();
    if (!/^[0-9A-Fa-f]{8}$/.test(iv)) {
      errors.iv = 'IV / Nonce must be exactly 8 hex digits (32 bits), e.g. A1B2C3D4.';
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

function buildModeSpec(
  slug: string,
  name: string,
  order: number,
  modeName: 'ECB' | 'CBC' | 'CFB' | 'OFB' | 'CTR',
  purpose: string,
  legacyWarning: string | undefined,
  supporting: AlgorithmSpec['supporting']
): AlgorithmSpec {
  const requiresIv = modeName !== 'ECB';
  const defaultIv = modeName === 'CTR' ? 'F0F1F200' : 'A1B2C3D4';

  const fields: AlgorithmSpec['fields'] = [
    {
      key: 'text',
      label: 'Plaintext (padded in 4-byte blocks)',
      type: 'text',
      placeholder: 'TESTTESTTEST',
      helperText: 'Repeated words like TESTTESTTEST clearly reveal whether identical blocks leak.',
    },
    { key: 'key', label: '4-Byte Secret Key', type: 'text', placeholder: 'KEY1' },
  ];
  if (requiresIv) {
    fields.push({
      key: 'iv',
      label: modeName === 'CTR' ? '32-bit Initial Nonce/Counter (8 hex)' : '32-bit IV (8 hex)',
      type: 'text',
      placeholder: defaultIv,
    });
  }

  return {
    slug,
    name,
    unitId: 'unit-1',
    unitTitle: 'Unit 1: Introduction to Information Security',
    category: 'Symmetric Cipher Modes',
    order,
    purpose,
    legacyWarning,
    fields,
    defaultInputs: {
      text: 'TESTTESTTEST',
      key: 'KEY1',
      ...(requiresIv ? { iv: defaultIv } : {}),
    },
    presets: [
      {
        name: 'Repeated Blocks (TEST×3)',
        description: 'Shows how identical plaintext blocks behave in this mode',
        values: { text: 'TESTTESTTEST', key: 'KEY1', ...(requiresIv ? { iv: defaultIv } : {}) },
      },
      {
        name: 'Distinct Message',
        description: 'Encrypts "INFO_SECURITY"',
        values: { text: 'INFOSECURITY', key: 'SEC9', ...(requiresIv ? { iv: '12345678' } : {}) },
      },
    ],
    generateExample: () => ({
      text: 'DATADATADATA',
      key: 'LAB4',
      ...(requiresIv ? { iv: 'CAFEBABE' } : {}),
    }),
    legend: MODE_LEGEND,
    validate: (inputs) => validateModeInputs(inputs, requiresIv),
    execute: (inputs) => {
      const pBlocks = textToBlocks4(inputs.text || '');
      const key = inputs.key || 'KEY1';
      const keyHex = bytesToHex(
        key.padEnd(4, 'K').slice(0, 4).split('').map((c) => c.charCodeAt(0) & 0xff)
      );
      const ivHex = (inputs.iv || defaultIv).toUpperCase();
      const ivBytes = hexToBytes(ivHex);

      const blocksState: BlockModeVisual['blocks'] = pBlocks.map((b, i) => ({
        index: i,
        plaintextHex: b.hex,
        plaintextAscii: b.ascii,
        inputToCipher: '--------',
        cipherOutput: '--------',
        ciphertextHex: '--------',
        state: 'pending',
      }));

      const cloneBlocks = (activeIdx: number): BlockModeVisual['blocks'] =>
        blocksState.map((b, i) => ({
          ...b,
          state: i < activeIdx ? 'completed' : i === activeIdx ? 'active' : 'pending',
        }));

      const steps: ExecutionStep[] = [];
      let prevCipherBytes = ivBytes;
      let prevOfbOut = ivBytes;

      steps.push({
        index: 0,
        phase: 'Initialization',
        operation: `Segment into ${pBlocks.length} Blocks`,
        title: `Split plaintext into ${pBlocks.length} × 32-bit blocks`,
        explanation:
          modeName === 'ECB'
            ? `ECB encrypts each 32-bit plaintext block independently with the same key K (0x${keyHex}). No IV is used.`
            : modeName === 'CTR'
              ? `CTR initializes a 32-bit counter starting at 0x${ivHex} and increments it for each block.`
              : `${modeName} initializes its 32-bit chaining register with IV = 0x${ivHex}.`,
        pseudocodeLine: 1,
        stateBefore: { plaintext: inputs.text || '', blockCount: pBlocks.length },
        stateAfter: { blocks: pBlocks.map((b) => b.hex).join(' | ') },
        activeInputs: { key: keyHex, ...(requiresIv ? { iv: ivHex } : {}) },
        derivedValues: { blockCount: pBlocks.length },
        changedElements: ['blocks'],
        relations: [],
        auxiliary: [{ label: 'Blocks (Hex)', value: pBlocks.map((b) => `0x${b.hex}`).join('  '), highlight: true }],
        visual: {
          kind: 'block-mode',
          modeName,
          ivOrNonce: ivHex,
          keyHex,
          blocks: cloneBlocks(-1),
          activeStage: 'init',
          formula: `${modeName} initialized with ${pBlocks.length} blocks`,
        },
      });

      const seenCipherHex = new Map<string, number>();

      pBlocks.forEach((pb, i) => {
        if (modeName === 'ECB') {
          const cipherBytes = teachingBlockEncrypt(pb.bytes, key);
          const cipherHex = bytesToHex(cipherBytes);
          const duplicate = seenCipherHex.has(cipherHex);
          seenCipherHex.set(cipherHex, i);
          blocksState[i] = {
            index: i,
            plaintextHex: pb.hex,
            plaintextAscii: pb.ascii,
            inputToCipher: pb.hex,
            cipherOutput: cipherHex,
            ciphertextHex: cipherHex,
            state: 'active',
            identicalMatch: duplicate,
          };
          if (duplicate) {
            for (const b of blocksState) {
              if (b.ciphertextHex === cipherHex) b.identicalMatch = true;
            }
          }

          steps.push({
            index: steps.length,
            phase: `Block ${i + 1}`,
            operation: `E_K(P_${i + 1})`,
            title: `Encrypt Block ${i + 1} ("${pb.ascii}") → 0x${cipherHex}${duplicate ? ' (Identical Block Leak!)' : ''}`,
            explanation: duplicate
              ? `Because P_${i + 1} (0x${pb.hex}) matches an earlier block and ECB has no chaining, E_K produces the exact same ciphertext 0x${cipherHex}, leaking plaintext equality.`
              : `Block ${i + 1} (0x${pb.hex}) passes directly into E_K(0x${keyHex}), producing ciphertext 0x${cipherHex}.`,
            pseudocodeLine: [2, 3],
            stateBefore: { block: i + 1, plaintextHex: pb.hex },
            stateAfter: { ciphertextHex: cipherHex, identicalLeak: String(duplicate) },
            activeInputs: { P: pb.hex, K: keyHex },
            derivedValues: { C: cipherHex },
            changedElements: [`block-${i}`],
            relations: [{ from: `P${i}`, to: `C${i}`, label: 'E_K' }],
            auxiliary: [
              { label: 'Formula', value: `C_${i + 1} = E_K(0x${pb.hex}) = 0x${cipherHex}`, highlight: true },
              ...(duplicate ? [{ label: 'Pattern Leak', value: 'Repeated plaintext produced identical ciphertext!', highlight: true }] : []),
            ],
            visual: {
              kind: 'block-mode',
              modeName,
              ivOrNonce: ivHex,
              keyHex,
              blocks: cloneBlocks(i),
              activeStage: 'cipher',
              formula: `C_${i + 1} = E_K(P_${i + 1})`,
            },
          });
        } else if (modeName === 'CBC') {
          const chainHex = bytesToHex(prevCipherBytes);
          const xored = xorBytes(pb.bytes, prevCipherBytes);
          const xoredHex = bytesToHex(xored);
          const cipherBytes = teachingBlockEncrypt(xored, key);
          const cipherHex = bytesToHex(cipherBytes);

          blocksState[i] = {
            index: i,
            plaintextHex: pb.hex,
            plaintextAscii: pb.ascii,
            inputToCipher: xoredHex,
            cipherOutput: cipherHex,
            ciphertextHex: cipherHex,
            feedbackValue: chainHex,
            state: 'active',
          };

          steps.push({
            index: steps.length,
            phase: `Block ${i + 1}`,
            operation: `XOR + E_K`,
            title: `Block ${i + 1}: XOR P_${i + 1} with ${i === 0 ? 'IV' : `C_${i}`}, then encrypt`,
            explanation: `First XOR plaintext 0x${pb.hex} with ${i === 0 ? 'IV' : `previous ciphertext C_${i}`} (0x${chainHex}) → 0x${xoredHex}. Then encrypt with E_K → C_${i + 1} = 0x${cipherHex}. Even identical plaintexts produce distinct outputs!`,
            pseudocodeLine: [2, 3, 4],
            stateBefore: { P: pb.hex, chainInput: chainHex },
            stateAfter: { xoredInput: xoredHex, C: cipherHex },
            activeInputs: { P: pb.hex, chain: chainHex },
            derivedValues: { xorResult: xoredHex, C: cipherHex },
            changedElements: [`block-${i}`],
            relations: [{ from: i === 0 ? 'IV' : `C${i - 1}`, to: `P${i}`, label: '⊕' }],
            auxiliary: [
              { label: 'XOR Input', value: `0x${pb.hex} ⊕ 0x${chainHex} = 0x${xoredHex}` },
              { label: 'Ciphertext', value: `E_K(0x${xoredHex}) = 0x${cipherHex}`, highlight: true },
            ],
            visual: {
              kind: 'block-mode',
              modeName,
              ivOrNonce: ivHex,
              keyHex,
              blocks: cloneBlocks(i),
              activeStage: 'cipher',
              formula: `C_${i + 1} = E_K(P_${i + 1} ⊕ ${i === 0 ? 'IV' : `C_${i}`})`,
            },
          });
          prevCipherBytes = cipherBytes;
        } else if (modeName === 'CFB') {
          const regHex = bytesToHex(prevCipherBytes);
          const keystreamBytes = teachingBlockEncrypt(prevCipherBytes, key);
          const ksHex = bytesToHex(keystreamBytes);
          const cipherBytes = xorBytes(pb.bytes, keystreamBytes);
          const cipherHex = bytesToHex(cipherBytes);

          blocksState[i] = {
            index: i,
            plaintextHex: pb.hex,
            plaintextAscii: pb.ascii,
            inputToCipher: regHex,
            cipherOutput: ksHex,
            ciphertextHex: cipherHex,
            feedbackValue: regHex,
            state: 'active',
          };

          steps.push({
            index: steps.length,
            phase: `Block ${i + 1}`,
            operation: `E_K(Reg) ⊕ P_${i + 1}`,
            title: `Block ${i + 1}: Encrypt ${i === 0 ? 'IV' : `C_${i}`}, XOR with P_${i + 1}`,
            explanation: `CFB encrypts the feedback register (0x${regHex}) to generate keystream 0x${ksHex}, then XORs with P_${i + 1} (0x${pb.hex}) → C_${i + 1} = 0x${cipherHex}, which feeds into the next block.`,
            pseudocodeLine: [2, 3, 4],
            stateBefore: { register: regHex, P: pb.hex },
            stateAfter: { keystream: ksHex, C: cipherHex },
            activeInputs: { register: regHex, P: pb.hex },
            derivedValues: { keystream: ksHex, C: cipherHex },
            changedElements: [`block-${i}`],
            relations: [{ from: `C${i}`, to: `Reg${i + 1}`, label: 'feedback' }],
            auxiliary: [
              { label: 'Keystream', value: `E_K(0x${regHex}) = 0x${ksHex}` },
              { label: 'Ciphertext', value: `0x${pb.hex} ⊕ 0x${ksHex} = 0x${cipherHex}`, highlight: true },
            ],
            visual: {
              kind: 'block-mode',
              modeName,
              ivOrNonce: ivHex,
              keyHex,
              blocks: cloneBlocks(i),
              activeStage: 'xor-out',
              formula: `C_${i + 1} = P_${i + 1} ⊕ E_K(${i === 0 ? 'IV' : `C_${i}`})`,
            },
          });
          prevCipherBytes = cipherBytes;
        } else if (modeName === 'OFB') {
          const inHex = bytesToHex(prevOfbOut);
          const keystreamBytes = teachingBlockEncrypt(prevOfbOut, key);
          const ksHex = bytesToHex(keystreamBytes);
          const cipherBytes = xorBytes(pb.bytes, keystreamBytes);
          const cipherHex = bytesToHex(cipherBytes);

          blocksState[i] = {
            index: i,
            plaintextHex: pb.hex,
            plaintextAscii: pb.ascii,
            inputToCipher: inHex,
            cipherOutput: ksHex,
            ciphertextHex: cipherHex,
            feedbackValue: inHex,
            state: 'active',
          };

          steps.push({
            index: steps.length,
            phase: `Block ${i + 1}`,
            operation: `O_${i + 1} = E_K(O_${i})`,
            title: `Block ${i + 1}: Generate keystream O_${i + 1}, XOR with P_${i + 1}`,
            explanation: `OFB feeds the cipher output 0x${ksHex} (NOT the ciphertext) into the next E_K call, turning the block cipher into a synchronous stream cipher with zero error propagation.`,
            pseudocodeLine: [2, 3, 4],
            stateBefore: { prevO: inHex, P: pb.hex },
            stateAfter: { O: ksHex, C: cipherHex },
            activeInputs: { prevO: inHex, P: pb.hex },
            derivedValues: { O: ksHex, C: cipherHex },
            changedElements: [`block-${i}`],
            relations: [{ from: `O${i}`, to: `O${i + 1}`, label: 'keystream feedback' }],
            auxiliary: [
              { label: 'Keystream O', value: `E_K(0x${inHex}) = 0x${ksHex}` },
              { label: 'Ciphertext', value: `0x${pb.hex} ⊕ 0x${ksHex} = 0x${cipherHex}`, highlight: true },
            ],
            visual: {
              kind: 'block-mode',
              modeName,
              ivOrNonce: ivHex,
              keyHex,
              blocks: cloneBlocks(i),
              activeStage: 'feedback',
              formula: `O_${i + 1} = E_K(O_${i}), C_${i + 1} = P_${i + 1} ⊕ O_${i + 1}`,
            },
          });
          prevOfbOut = keystreamBytes;
        } else {
          // CTR
          const baseNum = parseInt(ivHex, 16) >>> 0;
          const ctrVal = (baseNum + i) >>> 0;
          const ctrHex = ctrVal.toString(16).toUpperCase().padStart(8, '0');
          const ctrBytes = hexToBytes(ctrHex);
          const keystreamBytes = teachingBlockEncrypt(ctrBytes, key);
          const ksHex = bytesToHex(keystreamBytes);
          const cipherBytes = xorBytes(pb.bytes, keystreamBytes);
          const cipherHex = bytesToHex(cipherBytes);

          blocksState[i] = {
            index: i,
            plaintextHex: pb.hex,
            plaintextAscii: pb.ascii,
            inputToCipher: ctrHex,
            cipherOutput: ksHex,
            ciphertextHex: cipherHex,
            counterValue: ctrHex,
            state: 'active',
          };

          steps.push({
            index: steps.length,
            phase: `Block ${i + 1}`,
            operation: `E_K(Counter_${i + 1})`,
            title: `Block ${i + 1}: Encrypt counter 0x${ctrHex}, XOR with P_${i + 1}`,
            explanation: `CTR encrypts independent counter value 0x${ctrHex} to produce keystream 0x${ksHex}, then XORs with P_${i + 1} → 0x${cipherHex}. Every block can be computed in parallel!`,
            pseudocodeLine: [2, 3, 4],
            stateBefore: { counter: ctrHex, P: pb.hex },
            stateAfter: { keystream: ksHex, C: cipherHex },
            activeInputs: { counter: ctrHex, P: pb.hex },
            derivedValues: { keystream: ksHex, C: cipherHex },
            changedElements: [`block-${i}`],
            relations: [{ from: `Ctr${i}`, to: `C${i}`, label: 'E_K ⊕ P' }],
            auxiliary: [
              { label: 'Counter Value', value: `0x${ctrHex}` },
              { label: 'Ciphertext', value: `0x${pb.hex} ⊕ 0x${ksHex} = 0x${cipherHex}`, highlight: true },
            ],
            visual: {
              kind: 'block-mode',
              modeName,
              ivOrNonce: ivHex,
              keyHex,
              blocks: cloneBlocks(i),
              activeStage: 'xor-out',
              formula: `C_${i + 1} = P_${i + 1} ⊕ E_K(Nonce || ${i})`,
            },
          });
        }
      });

      const finalOut = blocksState.map((b) => b.ciphertextHex).join(' ');
      return {
        steps,
        summary: {
          inputSummary: `${inputs.text || ''} (${pBlocks.length} blocks)`,
          outputSummary: finalOut,
          metrics: [
            { label: 'Mode', value: modeName },
            { label: 'Blocks Processed', value: String(pBlocks.length) },
            { label: 'Ciphertext (Hex)', value: finalOut },
          ],
        },
      };
    },
    supporting,
  };
}

export const ecbModeSpec = buildModeSpec(
  'ecb-mode',
  'Electronic Codebook (ECB)',
  12,
  'ECB',
  'Encrypts each plaintext block independently using the same key—exposing identical plaintext patterns.',
  'Insecure for multi-block data: identical plaintext blocks always yield identical ciphertext blocks.',
  {
    theory: 'ECB divides plaintext into fixed-size blocks and applies E_K independently to each block. While parallelizable, it fails semantic security (IND-CPA).',
    terminology: [{ term: 'ECB Penguin', definition: 'Classic demonstration where encrypting a bitmap image in ECB preserves visible contours.' }],
    pseudocode: ['1. Split P into blocks P_1..P_m', '2. For i = 1 to m in parallel:', '3.   C_i = E_K(P_i)'],
    observations: ['Test "TESTTESTTEST" in the input box: all three blocks encrypt to the exact same hex block!'],
    commonMistakes: ['Using ECB to encrypt structured records, databases, or multi-block messages.'],
    complexity: 'O(m) block cipher calls, 100% parallelizable.',
    securityStatus: 'Deprecated for general encryption; never use for messages longer than 1 block.',
  }
);

export const cbcModeSpec = buildModeSpec(
  'cbc-mode',
  'Cipher Block Chaining (CBC)',
  13,
  'CBC',
  'XORs each plaintext block with the previous ciphertext block (or IV) before encryption so identical blocks produce distinct ciphertexts.',
  'Requires unpredictable random IVs and constant-time padding validation to avoid padding-oracle attacks.',
  {
    theory: 'CBC chains blocks together: each plaintext block P_i is XORed with C_{i-1} before applying the block cipher.',
    terminology: [{ term: 'Initialization Vector (IV)', definition: 'A random, unpredictable block-sized value XORed with P_1 so repeated messages encrypt differently.' }],
    pseudocode: ['1. C_0 = IV', '2. For i = 1 to m:', '3.   X_i = P_i XOR C_{i-1}', '4.   C_i = E_K(X_i)'],
    observations: ['Encryption is sequential, whereas CBC decryption can be parallelized across blocks.'],
    commonMistakes: ['Reusing a static or predictable IV, or leaking padding validity errors.'],
    complexity: 'O(m) sequential block cipher calls for encryption; O(m) parallelizable decryption.',
    securityStatus: 'Legacy standard; modern TLS 1.3 replaced CBC with AEAD modes like AES-GCM.',
  }
);

export const cfbModeSpec = buildModeSpec(
  'cfb-mode',
  'Cipher Feedback (CFB)',
  14,
  'CFB',
  'Turns a block cipher into a self-synchronizing stream cipher by encrypting the previous ciphertext block and XORing with plaintext.',
  undefined,
  {
    theory: 'CFB encrypts the previous ciphertext block (starting with IV) to produce a keystream block, then XORs with P_i to produce C_i.',
    terminology: [{ term: 'Self-Synchronizing', definition: 'If a ciphertext block is corrupted or dropped, decryption recovers after one full block shifts through.' }],
    pseudocode: ['1. R_1 = IV', '2. For i = 1 to m:', '3.   S_i = E_K(R_i)', '4.   C_i = P_i XOR S_i; R_{i+1} = C_i'],
    observations: ['Both CFB encryption and decryption use E_K (never D_K!).'],
    commonMistakes: ['Using D_K during CFB decryption instead of E_K.'],
    complexity: 'O(m) sequential E_K calls for encryption; decryption is parallelizable.',
    securityStatus: 'Legacy confidentiality mode without built-in authentication.',
  }
);

export const ofbModeSpec = buildModeSpec(
  'ofb-mode',
  'Output Feedback (OFB)',
  15,
  'OFB',
  'Generates a keystream solely from repeated E_K(IV) outputs, independent of plaintext or ciphertext.',
  'Never reuse the same (Key, IV) pair in OFB; doing so reuses the identical keystream.',
  {
    theory: 'OFB repeatedly encrypts the IV register O_i = E_K(O_{i-1}) and XORs O_i with P_i. Keystream blocks can even be precomputed.',
    terminology: [{ term: 'Zero Error Propagation', definition: 'A 1-bit flip in C_i affects only that single bit in P_i.' }],
    pseudocode: ['1. O_0 = IV', '2. For i = 1 to m:', '3.   O_i = E_K(O_{i-1})', '4.   C_i = P_i XOR O_i'],
    observations: ['Since keystream depends only on (K, IV), bit-flipping attacks can alter plaintext predictably unless MAC-authenticated.'],
    commonMistakes: ['Reusing an IV with the same key, revealing P_1 ⊕ P_2 = C_1 ⊕ C_2.'],
    complexity: 'O(m) sequential E_K calls (precomputable before plaintext arrives).',
    securityStatus: 'Valid stream mode when paired with a unique IV and MAC, though CTR is preferred.',
  }
);

export const ctrModeSpec = buildModeSpec(
  'ctr-mode',
  'Counter Mode (CTR)',
  16,
  'CTR',
  'Encrypts incrementing Nonce||Counter values to generate an independent, fully parallelizable keystream.',
  undefined,
  {
    theory: 'CTR converts a block cipher into a parallelizable, random-access stream cipher by encrypting unique counter blocks (Nonce || Counter_i).',
    terminology: [{ term: 'Nonce', definition: 'Number used once, ensuring counter blocks never repeat under the same key.' }],
    pseudocode: ['1. Initialize Counter_1 = Nonce || 0', '2. For i = 1 to m in parallel:', '3.   S_i = E_K(Counter_i)', '4.   C_i = P_i XOR S_i'],
    observations: ['Both encryption and decryption use E_K and support full parallelization and random-access seeking.'],
    commonMistakes: ['Reusing a Nonce under the same key—catastrophic for CTR confidentiality.'],
    complexity: 'O(m) fully parallelizable E_K calls.',
    securityStatus: 'Modern foundation (e.g., AES-GCM pairs CTR with GHASH authentication).',
  }
);

export const UNIT1_MODE_ALGORITHMS: AlgorithmSpec[] = [
  ecbModeSpec,
  cbcModeSpec,
  cfbModeSpec,
  ofbModeSpec,
  ctrModeSpec,
];
