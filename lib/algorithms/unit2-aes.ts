import {
  AES_SBOX,
  aes128EncryptBlock,
  aesAddRoundKey,
  aesExpandKey128,
  aesGmul,
  aesMixColumns,
  aesShiftRows,
  aesSubBytes,
  byteArrayToHex,
  bytesToStateMatrix,
  hexToByteArray,
  stateMatrixToBytes,
  stateMatrixToHexGrid,
} from './crypto-primitives';
import { AlgorithmSpec, ExecutionStep } from './types';

const AES_LEGEND = [
  { colorClass: 'bg-sky-600 text-white', symbol: 'SOURCE', label: 'Active input byte / column / row' },
  { colorClass: 'bg-amber-500 text-white', symbol: 'KEY', label: 'Round key / S-box / Rcon word' },
  { colorClass: 'bg-emerald-600 text-white', symbol: 'STATE', label: 'Updated 4×4 state output' },
];

function validateHex32(val: string | undefined, label: string): string | null {
  const clean = (val || '').replace(/\s+/g, '');
  if (!/^[0-9A-Fa-f]{32}$/.test(clean)) {
    return `${label} must be exactly 32 hexadecimal characters (128 bits / 16 bytes).`;
  }
  return null;
}

const FIPS_PLAINTEXT = '3243F6A8885A308D313198A2E0370734';
const FIPS_KEY = '2B7E151628AED2A6ABF7158809CF4F3C';

// 6. ADVANCED ENCRYPTION STANDARD (AES-128 FULL)
export const aesFullSpec: AlgorithmSpec = {
  slug: 'aes',
  name: 'Advanced Encryption Standard (AES)',
  unitId: 'unit-2',
  unitTitle: 'Unit 2: Block Cipher and Data Encryption Standards',
  category: 'AES',
  order: 6,
  purpose: 'Traces the full 10-round FIPS 197 AES-128 cipher across SubBytes, ShiftRows, MixColumns, and AddRoundKey.',
  fields: [
    { key: 'plaintext', label: '128-bit Plaintext (32 hex)', type: 'text', placeholder: FIPS_PLAINTEXT },
    { key: 'key', label: '128-bit Cipher Key (32 hex)', type: 'text', placeholder: FIPS_KEY },
  ],
  defaultInputs: {
    plaintext: '00112233445566778899AABBCCDDEEFF',
    key: '000102030405060708090A0B0C0D0E0F',
  },
  presets: [
    {
      name: 'FIPS 197 Appendix C.1 (Sequential)',
      description: 'Sequential bytes make Round 0 XOR easy to trace by hand',
      values: {
        plaintext: '00112233445566778899AABBCCDDEEFF',
        key: '000102030405060708090A0B0C0D0E0F',
      },
    },
    {
      name: 'FIPS 197 Appendix B Vector',
      description: 'Official NIST AES-128 test vector → 3925841D...0B32',
      values: { plaintext: FIPS_PLAINTEXT, key: FIPS_KEY },
    },
  ],
  generateExample: () => ({
    plaintext: '00112233445566778899AABBCCDDEEFF',
    key: '000102030405060708090A0B0C0D0E0F',
  }),
  legend: AES_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const pErr = validateHex32(inputs.plaintext, 'Plaintext');
    const kErr = validateHex32(inputs.key, 'Key');
    if (pErr) errors.plaintext = pErr;
    if (kErr) errors.key = kErr;
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const pHex = (inputs.plaintext || '').replace(/\s+/g, '').toUpperCase();
    const kHex = (inputs.key || '').replace(/\s+/g, '').toUpperCase();
    const trace = aes128EncryptBlock(pHex, kHex);
    const { roundKeys } = aesExpandKey128(kHex);
    const steps: ExecutionStep[] = [];

    const initGrid = stateMatrixToHexGrid(trace.initialState);
    const afterInitGrid = stateMatrixToHexGrid(trace.afterInitAddRoundKey);

    steps.push({
      index: 0,
      phase: 'Round 0: Initial AddRoundKey',
      operation: 'Load State & XOR Round Key 0',
      title: 'Load 16 bytes column-major into 4×4 State and XOR K₀',
      explanation: `AES arranges 16 input bytes column-by-column into a 4×4 byte matrix, then XORs with initial round key K₀ (first 16 bytes of key).`,
      pseudocodeLine: [1, 2],
      stateBefore: { stateHex: pHex },
      stateAfter: { afterRound0: byteArrayToHex(stateMatrixToBytes(trace.afterInitAddRoundKey)) },
      activeInputs: { plaintext: pHex, K0: kHex },
      derivedValues: { state0: byteArrayToHex(stateMatrixToBytes(trace.afterInitAddRoundKey)) },
      changedElements: ['state-matrix'],
      relations: [],
      auxiliary: [{ label: 'Round 0 Output', value: byteArrayToHex(stateMatrixToBytes(trace.afterInitAddRoundKey)), highlight: true }],
      visual: {
        kind: 'aes-state',
        variant: 'aes',
        round: 0,
        totalRounds: 10,
        beforeMatrix: initGrid,
        afterMatrix: afterInitGrid,
        keyMatrix: stateMatrixToHexGrid(roundKeys[0]),
        activeCells: [],
        formula: 'State ← Plaintext ⊕ K₀',
      },
    });

    let prevMatrix = trace.afterInitAddRoundKey;

    trace.rounds.forEach((rd) => {
      const subGrid = stateMatrixToHexGrid(rd.afterSubBytes);
      const shiftGrid = stateMatrixToHexGrid(rd.afterShiftRows);
      const addGrid = stateMatrixToHexGrid(rd.afterAddRoundKey);

      steps.push({
        index: steps.length,
        phase: `Round ${rd.round}`,
        operation: 'SubBytes',
        title: `Round ${rd.round} · SubBytes (Non-linear S-box substitution)`,
        explanation: `Replace every byte s[r,c] independently using the 256-entry Rijndael S-box (multiplicative inverse in GF(2⁸) + affine transform).`,
        pseudocodeLine: 4,
        stateBefore: { state: byteArrayToHex(stateMatrixToBytes(prevMatrix)) },
        stateAfter: { afterSubBytes: byteArrayToHex(stateMatrixToBytes(rd.afterSubBytes)) },
        activeInputs: { round: rd.round },
        derivedValues: { sampleByte: `${stateMatrixToHexGrid(prevMatrix)[0][0]} → ${subGrid[0][0]}` },
        changedElements: ['all-16-bytes'],
        relations: [],
        auxiliary: [{ label: 'State[0,0]', value: `${stateMatrixToHexGrid(prevMatrix)[0][0]} → ${subGrid[0][0]}`, highlight: true }],
        visual: {
          kind: 'aes-state',
          variant: 'aes',
          round: rd.round,
          totalRounds: 10,
          beforeMatrix: stateMatrixToHexGrid(prevMatrix),
          afterMatrix: subGrid,
          activeCells: [{ row: 0, col: 0, role: 'target' }],
          formula: 's′[r,c] = SBox[s[r,c]]',
        },
      });

      steps.push({
        index: steps.length,
        phase: `Round ${rd.round}`,
        operation: 'ShiftRows',
        title: `Round ${rd.round} · ShiftRows (Cyclic row left-shifts)`,
        explanation: `Row 0 shifts 0, Row 1 shifts 1 byte left, Row 2 shifts 2 bytes left, Row 3 shifts 3 bytes left—spreading bytes across columns.`,
        pseudocodeLine: 5,
        stateBefore: { state: byteArrayToHex(stateMatrixToBytes(rd.afterSubBytes)) },
        stateAfter: { afterShiftRows: byteArrayToHex(stateMatrixToBytes(rd.afterShiftRows)) },
        activeInputs: { round: rd.round },
        derivedValues: { rowShifts: '0, 1, 2, 3' },
        changedElements: ['rows-1-2-3'],
        relations: [],
        auxiliary: [{ label: 'Row Shifts', value: 'Row0:0 · Row1:1 · Row2:2 · Row3:3', highlight: true }],
        visual: {
          kind: 'aes-state',
          variant: 'aes',
          round: rd.round,
          totalRounds: 10,
          beforeMatrix: subGrid,
          afterMatrix: shiftGrid,
          activeCells: [
            { row: 1, col: 0, role: 'source' },
            { row: 2, col: 0, role: 'source' },
            { row: 3, col: 0, role: 'source' },
          ],
          formula: 's′[r, c] = s[r, (c + r) mod 4]',
        },
      });

      let preXorMatrix = rd.afterShiftRows;
      if (rd.afterMixColumns) {
        const mixGrid = stateMatrixToHexGrid(rd.afterMixColumns);
        steps.push({
          index: steps.length,
          phase: `Round ${rd.round}`,
          operation: 'MixColumns',
          title: `Round ${rd.round} · MixColumns (GF(2⁸) linear diffusion)`,
          explanation: `Multiply each 4-byte column by the fixed MDS matrix [[2,3,1,1],[1,2,3,1],[1,1,2,3],[3,1,1,2]] in GF(2⁸) mod x⁸+x⁴+x³+x+1.`,
          pseudocodeLine: 6,
          stateBefore: { state: byteArrayToHex(stateMatrixToBytes(rd.afterShiftRows)) },
          stateAfter: { afterMixColumns: byteArrayToHex(stateMatrixToBytes(rd.afterMixColumns)) },
          activeInputs: { round: rd.round },
          derivedValues: { col0: mixGrid.map((r) => r[0]).join(' ') },
          changedElements: ['all-columns'],
          relations: [],
          auxiliary: [{ label: 'Irreducible Polynomial', value: 'x⁸ + x⁴ + x³ + x + 1 (0x11B)', highlight: true }],
          visual: {
            kind: 'aes-state',
            variant: 'aes',
            round: rd.round,
            totalRounds: 10,
            beforeMatrix: shiftGrid,
            afterMatrix: mixGrid,
            activeCells: [
              { row: 0, col: 0, role: 'target' },
              { row: 1, col: 0, role: 'target' },
              { row: 2, col: 0, role: 'target' },
              { row: 3, col: 0, role: 'target' },
            ],
            formula: 'c′ = M × c over GF(2⁸)',
          },
        });
        preXorMatrix = rd.afterMixColumns;
      }

      steps.push({
        index: steps.length,
        phase: `Round ${rd.round}`,
        operation: 'AddRoundKey',
        title: `Round ${rd.round} · AddRoundKey (XOR with K_${rd.round})`,
        explanation:
          rd.round === 10
            ? `Final round skips MixColumns and XORs with K₁₀ to yield the final 128-bit ciphertext: ${trace.ciphertextHex}.`
            : `XOR the 4×4 state with expanded 128-bit round key K_${rd.round}.`,
        pseudocodeLine: rd.round === 10 ? 8 : 7,
        stateBefore: { state: byteArrayToHex(stateMatrixToBytes(preXorMatrix)) },
        stateAfter: { afterAddRoundKey: byteArrayToHex(stateMatrixToBytes(rd.afterAddRoundKey)) },
        activeInputs: { roundKey: byteArrayToHex(stateMatrixToBytes(rd.roundKey)) },
        derivedValues: { roundOutput: byteArrayToHex(stateMatrixToBytes(rd.afterAddRoundKey)) },
        changedElements: ['state-matrix'],
        relations: [],
        auxiliary: [{ label: `Round ${rd.round} State`, value: byteArrayToHex(stateMatrixToBytes(rd.afterAddRoundKey)), highlight: true }],
        visual: {
          kind: 'aes-state',
          variant: 'aes',
          round: rd.round,
          totalRounds: 10,
          beforeMatrix: stateMatrixToHexGrid(preXorMatrix),
          afterMatrix: addGrid,
          keyMatrix: stateMatrixToHexGrid(rd.roundKey),
          activeCells: [],
          formula: `State ← State ⊕ K_${rd.round}`,
        },
      });

      prevMatrix = rd.afterAddRoundKey;
    });

    return {
      steps,
      summary: {
        inputSummary: `P=0x${pHex}`,
        outputSummary: `C=0x${trace.ciphertextHex}`,
        metrics: [
          { label: 'Rounds', value: '10 (AES-128)' },
          { label: 'Ciphertext', value: trace.ciphertextHex },
        ],
      },
    };
  },
  supporting: {
    theory: 'AES-128 is a Substitution-Permutation Network (SPN) operating on a 4×4 column-major byte state matrix over 10 rounds.',
    terminology: [
      { term: 'State Matrix', definition: '4×4 array of 16 bytes populated column-by-column from the 128-bit input block.' },
      { term: 'GF(2⁸)', definition: 'Finite field of 256 elements modulo irreducible polynomial x⁸ + x⁴ + x³ + x + 1.' },
    ],
    pseudocode: [
      '1. State <- column-major(Plaintext)',
      '2. State <- AddRoundKey(State, K_0)',
      '3. For round = 1 to 10:',
      '4.   State <- SubBytes(State)',
      '5.   State <- ShiftRows(State)',
      '6.   If round < 10: State <- MixColumns(State)',
      '7.   State <- AddRoundKey(State, K_round)',
      '8. Return bytes(State)',
    ],
    observations: ['Round 10 omits MixColumns because a final unkeyed linear transform would add no security.'],
    commonMistakes: ['Populating the 4×4 AES state row-by-row instead of column-by-column.'],
    complexity: '10 rounds × 4 bytewise/columnar transforms; hardware-accelerated via AES-NI.',
    securityStatus: 'Current global symmetric encryption standard (NIST FIPS 197).',
  },
};

// 7. AES KEY EXPANSION ALGORITHM
export const aesKeyExpansionSpec: AlgorithmSpec = {
  slug: 'aes-key-expansion',
  name: 'AES Key Expansion Algorithm',
  unitId: 'unit-2',
  unitTitle: 'Unit 2: Block Cipher and Data Encryption Standards',
  category: 'AES',
  order: 7,
  purpose: 'Expands a 128-bit key (4 words) into 44 32-bit words (11 round keys) using RotWord, SubWord, Rcon, and XOR.',
  fields: [{ key: 'key', label: '128-bit Cipher Key (32 hex)', type: 'text', placeholder: FIPS_KEY }],
  defaultInputs: { key: '000102030405060708090A0B0C0D0E0F' },
  presets: [
    { name: 'Sequential Key (00..0F)', description: 'Clean sequential bytes to trace RotWord, SubWord & Rcon', values: { key: '000102030405060708090A0B0C0D0E0F' } },
    { name: 'FIPS 197 Key', description: '2B7E1516...09CF4F3C → 44 words', values: { key: FIPS_KEY } },
  ],
  generateExample: () => ({ key: '0F1571C947D9E8590CB7ADD6AF7F6798' }),
  legend: AES_LEGEND,
  validate: (inputs) => {
    const err = validateHex32(inputs.key, 'Cipher Key');
    const errors: Record<string, string> = err ? { key: err } : {};
    return { valid: !err, errors };
  },
  execute: (inputs) => {
    const kHex = (inputs.key || '').replace(/\s+/g, '').toUpperCase();
    const { words, roundKeys } = aesExpandKey128(kHex);
    const steps: ExecutionStep[] = [];

    steps.push({
      index: 0,
      phase: 'Initial Key Words (w₀..w₃)',
      operation: 'Copy Cipher Key into w[0..3]',
      title: 'Load 128-bit key into first 4 words w[0]..w[3]',
      explanation: `Split the 16-byte cipher key into four 32-bit words: w[0]=${words[0].hex}, w[1]=${words[1].hex}, w[2]=${words[2].hex}, w[3]=${words[3].hex}.`,
      pseudocodeLine: 1,
      stateBefore: { key: kHex },
      stateAfter: { w0: words[0].hex, w1: words[1].hex, w2: words[2].hex, w3: words[3].hex },
      activeInputs: { key: kHex },
      derivedValues: { roundKey0: `${words[0].hex}${words[1].hex}${words[2].hex}${words[3].hex}` },
      changedElements: ['w0-w3'],
      relations: [],
      auxiliary: [{ label: 'Round Key 0', value: `${words[0].hex} ${words[1].hex} ${words[2].hex} ${words[3].hex}`, highlight: true }],
      visual: {
        kind: 'aes-state',
        variant: 'aes-key-expansion',
        round: 0,
        totalRounds: 10,
        beforeMatrix: stateMatrixToHexGrid(roundKeys[0]),
        afterMatrix: stateMatrixToHexGrid(roundKeys[0]),
        activeCells: [],
        keyWords: words.slice(0, 8).map((w, idx) => ({
          index: w.index,
          hex: idx < 4 ? w.hex : '--------',
          active: idx < 4,
          note: idx < 4 ? 'Initial Key' : undefined,
        })),
      },
    });

    // Step through each round key r = 1..10 (4 words per round, highlighting the g-function at i % 4 === 0)
    for (let r = 1; r <= 10; r++) {
      const base = r * 4;
      const gWord = words[base];
      steps.push({
        index: steps.length,
        phase: `Round Key ${r} (w${base}..w${base + 3})`,
        operation: `g(w[${base - 1}]) & Derive w[${base}..${base + 3}]`,
        title: `Round ${r}: RotWord→SubWord→Rcon on w[${base - 1}] gives w[${base}]=${gWord.hex}`,
        explanation: `At multiple-of-4 index ${base}: RotWord(${words[base - 1].hex})=${gWord.rotWordHex} → SubWord=${gWord.subWordHex} → ⊕ Rcon[${r}] (${gWord.rconHex}) = ${gWord.afterRconHex}. Then w[${base}] = w[${base - 4}] ⊕ ${gWord.afterRconHex} = ${gWord.hex}. Subsequent words simply XOR w[i-4] ⊕ w[i-1].`,
        pseudocodeLine: [3, 4, 5, 6, 7],
        stateBefore: { prevRoundKey: words.slice(base - 4, base).map((w) => w.hex).join(' ') },
        stateAfter: { roundKey: words.slice(base, base + 4).map((w) => w.hex).join(' ') },
        activeInputs: { prevWord: words[base - 1].hex, rcon: gWord.rconHex || '' },
        derivedValues: {
          rotWord: gWord.rotWordHex || '',
          subWord: gWord.subWordHex || '',
          afterRcon: gWord.afterRconHex || '',
          wFirst: gWord.hex,
        },
        changedElements: [`rk-${r}`],
        relations: [],
        auxiliary: [
          { label: `g(w[${base - 1}])`, value: `Rot:${gWord.rotWordHex} → Sub:${gWord.subWordHex} → Rcon:${gWord.afterRconHex}`, highlight: true },
          { label: `K_${r} Words`, value: words.slice(base, base + 4).map((w) => w.hex).join(' ') },
        ],
        visual: {
          kind: 'aes-state',
          variant: 'aes-key-expansion',
          round: r,
          totalRounds: 10,
          beforeMatrix: stateMatrixToHexGrid(roundKeys[r - 1]),
          afterMatrix: stateMatrixToHexGrid(roundKeys[r]),
          activeCells: [],
          keyWords: words.slice(0, base + 4).map((w) => ({
            index: w.index,
            hex: w.hex,
            active: w.index >= base,
            note: w.isGStep ? `Rot/Sub/Rcon` : undefined,
          })),
          formula: `w[${base}] = w[${base - 4}] ⊕ SubWord(RotWord(w[${base - 1}])) ⊕ Rcon[${r}]`,
        },
      });
    }

    return {
      steps,
      summary: {
        inputSummary: `Key 0x${kHex}`,
        outputSummary: `44 words (K₀..K₁₀)`,
        metrics: [
          { label: 'Words Generated', value: '44 × 32-bit' },
          { label: 'Final Round Key K₁₀', value: words.slice(40, 44).map((w) => w.hex).join('') },
        ],
      },
    };
  },
  supporting: {
    theory: 'AES-128 Key Expansion transforms 4 initial 32-bit words into 44 words (11 round keys) using the non-linear g() core at every 4th word to break symmetry and prevent related-key attacks.',
    terminology: [
      { term: 'RotWord', definition: '1-byte cyclic left rotation of a 4-byte word [b0,b1,b2,b3] → [b1,b2,b3,b0].' },
      { term: 'SubWord', definition: 'Applies the AES S-box independently to all 4 bytes of a word.' },
      { term: 'Rcon[i]', definition: 'Round constant [2^(i-1) in GF(2⁸), 0, 0, 0] eliminating symmetry between rounds.' },
    ],
    pseudocode: [
      '1. w[0..3] <- key words',
      '2. For i = 4 to 43:',
      '3.   temp <- w[i - 1]',
      '4.   if i mod 4 == 0:',
      '5.     temp <- SubWord(RotWord(temp)) XOR Rcon[i / 4]',
      '6.   w[i] <- w[i - 4] XOR temp',
    ],
    observations: ['Every round key differs even if the initial 128-bit cipher key is all zeros, thanks to Rcon and S-box(0x00)=0x63.'],
    commonMistakes: ['Applying Rcon to all 4 bytes instead of only the leftmost byte of the word.'],
    complexity: '40 word derivations (10 g-function evaluations).',
    securityStatus: 'Standard NIST FIPS 197 key schedule.',
  },
};

const DEFAULT_STATE_HEX = '193DE3BEA0F4E22B9AC68D2AE9F84808';

// 8. AES SUBBYTES
export const aesSubBytesSpec: AlgorithmSpec = {
  slug: 'aes-subbytes',
  name: 'AES SubBytes',
  unitId: 'unit-2',
  unitTitle: 'Unit 2: Block Cipher and Data Encryption Standards',
  category: 'AES',
  order: 8,
  purpose: 'Applies the invertible 8-bit Rijndael S-box independently to each of the 16 bytes in the 4×4 AES state matrix.',
  fields: [{ key: 'state', label: '16-Byte State Matrix (32 hex, column-major)', type: 'text', placeholder: '000102030405060708090A0B0C0D0E0F' }],
  defaultInputs: { state: '000102030405060708090A0B0C0D0E0F' },
  presets: [
    { name: 'Sequential Bytes (00..0F)', description: 'Trace SBox[00]=63, SBox[01]=7C, SBox[02]=77...', values: { state: '000102030405060708090A0B0C0D0E0F' } },
    { name: 'FIPS 197 Round 1 Input', description: 'State after initial AddRoundKey', values: { state: DEFAULT_STATE_HEX } },
    { name: 'Zero Matrix', description: 'Shows SBox[0x00] = 0x63 everywhere', values: { state: '00000000000000000000000000000000' } },
  ],
  generateExample: () => ({ state: '00102030405060708090A0B0C0D0E0F0' }),
  legend: AES_LEGEND,
  validate: (inputs) => {
    const err = validateHex32(inputs.state, 'State');
    const errors: Record<string, string> = err ? { state: err } : {};
    return { valid: !err, errors };
  },
  execute: (inputs) => {
    const sHex = (inputs.state || '').replace(/\s+/g, '').toUpperCase();
    const beforeMat = bytesToStateMatrix(hexToByteArray(sHex));
    const afterFull = aesSubBytes(beforeMat);
    const workMat = beforeMat.map((r) => [...r]);
    const steps: ExecutionStep[] = [];

    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 4; row++) {
        const inByte = beforeMat[row][col];
        const outByte = afterFull[row][col];
        const inHex = inByte.toString(16).toUpperCase().padStart(2, '0');
        const outHex = outByte.toString(16).toUpperCase().padStart(2, '0');
        workMat[row][col] = outByte;

        steps.push({
          index: steps.length,
          phase: `Column ${col}`,
          operation: `SBox(state[${row},${col}])`,
          title: `Cell (${row},${col}): 0x${inHex} → S-Box[row=${inHex[0]}, col=${inHex[1]}] = 0x${outHex}`,
          explanation: `Split byte 0x${inHex} into high nibble '${inHex[0]}' (row) and low nibble '${inHex[1]}' (column). Looking up S-Box[${inHex[0]}, ${inHex[1]}] replaces 0x${inHex} with 0x${outHex}.`,
          pseudocodeLine: [2, 3],
          stateBefore: { cell: `(${row},${col})`, byte: `0x${inHex}` },
          stateAfter: { substituted: `0x${outHex}` },
          activeInputs: { row, col, inputByte: inHex },
          derivedValues: { sboxRow: inHex[0], sboxCol: inHex[1], outputByte: outHex },
          changedElements: [`cell-${row}-${col}`],
          relations: [],
          auxiliary: [
            { label: 'S-Box Lookup', value: `Row 0x${inHex[0]}, Col 0x${inHex[1]} → 0x${outHex}`, highlight: true },
          ],
          visual: {
            kind: 'aes-state',
            variant: 'subbytes',
            round: 1,
            totalRounds: 1,
            beforeMatrix: stateMatrixToHexGrid(beforeMat),
            afterMatrix: stateMatrixToHexGrid(workMat),
            activeCells: [{ row, col, role: 'target' }],
            sboxLookup: { inputByte: inHex, row: inHex[0], col: inHex[1], outputByte: outHex },
            formula: `SBox[0x${inHex}] = 0x${outHex}`,
          },
        });
      }
    }

    return {
      steps,
      summary: {
        inputSummary: sHex,
        outputSummary: byteArrayToHex(stateMatrixToBytes(afterFull)),
        metrics: [
          { label: 'Cells Substituted', value: '16 bytes' },
          { label: 'Output State', value: byteArrayToHex(stateMatrixToBytes(afterFull)) },
        ],
      },
    };
  },
  supporting: {
    theory: 'SubBytes provides AES’s non-linearity by applying the Rijndael S-box (GF(2⁸) inversion followed by an affine bit transformation) to each byte.',
    terminology: [{ term: 'Rijndael S-Box', definition: '16×16 lookup table indexed by high nibble (row) and low nibble (column).' }],
    pseudocode: ['1. For r = 0 to 3:', '2.   For c = 0 to 3:', '3.     state[r][c] <- SBox[state[r][c]]'],
    observations: ['The S-box has no fixed points (SBox[x] != x) and no opposite fixed points (SBox[x] != ~x).'],
    commonMistakes: ['Swapping row and column nibbles when looking up a byte in the 16×16 S-box table.'],
    complexity: '16 independent byte table lookups.',
    securityStatus: 'Optimal differential and linear cryptanalysis resistance.',
  },
};

// 9. AES SHIFTROWS
export const aesShiftRowsSpec: AlgorithmSpec = {
  slug: 'aes-shiftrows',
  name: 'AES ShiftRows',
  unitId: 'unit-2',
  unitTitle: 'Unit 2: Block Cipher and Data Encryption Standards',
  category: 'AES',
  order: 9,
  purpose: 'Cyclically shifts each row of the 4×4 AES state matrix left by its row index (0, 1, 2, 3 bytes).',
  fields: [{ key: 'state', label: '16-Byte State Matrix (32 hex)', type: 'text', placeholder: '00010203101112132021222330313233' }],
  defaultInputs: { state: '00010203101112132021222330313233' },
  presets: [
    { name: 'Row/Col Indexed (00..33)', description: 'Low digit = row, high digit = column — makes shifts obvious!', values: { state: '00010203101112132021222330313233' } },
    { name: 'FIPS 197 Round 1 After SubBytes', description: 'Shows 0, 1, 2, 3 byte cyclic shifts', values: { state: 'D42711AEE0BF98F1B8B45DE51E415230' } },
  ],
  generateExample: () => ({ state: '00010203101112132021222330313233' }),
  legend: AES_LEGEND,
  validate: (inputs) => {
    const err = validateHex32(inputs.state, 'State');
    const errors: Record<string, string> = err ? { state: err } : {};
    return { valid: !err, errors };
  },
  execute: (inputs) => {
    const sHex = (inputs.state || '').replace(/\s+/g, '').toUpperCase();
    const beforeMat = bytesToStateMatrix(hexToByteArray(sHex));
    const afterFull = aesShiftRows(beforeMat);
    const workMat = beforeMat.map((r) => [...r]);
    const steps: ExecutionStep[] = [];

    for (let row = 0; row < 4; row++) {
      workMat[row] = [...afterFull[row]];
      const beforeRow = beforeMat[row].map((b) => b.toString(16).toUpperCase().padStart(2, '0'));
      const afterRow = workMat[row].map((b) => b.toString(16).toUpperCase().padStart(2, '0'));

      steps.push({
        index: steps.length,
        phase: `Row ${row}`,
        operation: `Rotate Row ${row} left by ${row}`,
        title: `Row ${row}: Cyclic left shift by ${row} byte(s): [${beforeRow.join(' ')}] → [${afterRow.join(' ')}]`,
        explanation:
          row === 0
            ? `Row 0 is shifted by 0 bytes, so it stays unchanged: [${afterRow.join(' ')}].`
            : `Row ${row} moves each byte left by ${row} position(s) modulo 4, dispersing bytes from different columns into each column.`,
        pseudocodeLine: row + 1,
        stateBefore: { row, bytes: beforeRow.join(' ') },
        stateAfter: { row, shiftedBytes: afterRow.join(' ') },
        activeInputs: { row, shiftOffset: row },
        derivedValues: { shiftedRow: afterRow.join(' ') },
        changedElements: [`row-${row}`],
        relations: [],
        auxiliary: [{ label: `Row ${row} Shift`, value: `<< ${row} bytes: ${beforeRow.join(' ')} → ${afterRow.join(' ')}`, highlight: true }],
        visual: {
          kind: 'aes-state',
          variant: 'shiftrows',
          round: 1,
          totalRounds: 1,
          beforeMatrix: stateMatrixToHexGrid(beforeMat),
          afterMatrix: stateMatrixToHexGrid(workMat),
          activeCells: [0, 1, 2, 3].map((col) => ({ row, col, role: 'target' as const })),
          formula: `s′[${row}, c] = s[${row}, (c + ${row}) mod 4]`,
        },
      });
    }

    return {
      steps,
      summary: {
        inputSummary: sHex,
        outputSummary: byteArrayToHex(stateMatrixToBytes(afterFull)),
        metrics: [
          { label: 'Row Offsets', value: '0, 1, 2, 3' },
          { label: 'Output State', value: byteArrayToHex(stateMatrixToBytes(afterFull)) },
        ],
      },
    };
  },
  supporting: {
    theory: 'ShiftRows prevents AES columns from evolving independently across rounds by cyclically rotating rows 0, 1, 2, 3 left by 0, 1, 2, and 3 bytes.',
    terminology: [{ term: 'Inter-Column Diffusion', definition: 'Ensures each column entering MixColumns contains one byte from each of the four previous columns.' }],
    pseudocode: ['1. Row 0: no shift', '2. Row 1: rotate left 1', '3. Row 2: rotate left 2', '4. Row 3: rotate left 3'],
    observations: ['Combined with MixColumns, ShiftRows guarantees full diffusion across all 16 bytes in just 2 rounds.'],
    commonMistakes: ['Shifting rows right instead of left during encryption (right-shift is InvShiftRows for decryption).'],
    complexity: 'O(1) byte permutation.',
    securityStatus: 'Essential diffusion layer in FIPS 197 AES.',
  },
};

// 10. AES MIXCOLUMNS
export const aesMixColumnsSpec: AlgorithmSpec = {
  slug: 'aes-mixcolumns',
  name: 'AES MixColumns',
  unitId: 'unit-2',
  unitTitle: 'Unit 2: Block Cipher and Data Encryption Standards',
  category: 'AES',
  order: 10,
  purpose: 'Transforms each 4-byte column via matrix multiplication in Galois Field GF(2⁸) modulo x⁸+x⁴+x³+x+1.',
  fields: [{ key: 'state', label: '16-Byte State Matrix (32 hex)', type: 'text', placeholder: 'D4BF5D30E0B452AEB84111F11E2798E5' }],
  defaultInputs: { state: 'D4BF5D30E0B452AEB84111F11E2798E5' },
  presets: [
    { name: 'FIPS 197 Round 1 Column Mix', description: 'D4 BF 5D 30 → 04 66 81 E5', values: { state: 'D4BF5D30E0B452AEB84111F11E2798E5' } },
    { name: 'Simple Basis Test (01 00 00 00)', description: 'Column [01,00,00,00] directly reveals matrix multipliers 02 01 01 03', values: { state: '01000000020000000300000000000000' } },
  ],
  generateExample: () => ({ state: 'DB135345F20A225C01010101C6C6C6C6' }),
  legend: AES_LEGEND,
  validate: (inputs) => {
    const err = validateHex32(inputs.state, 'State');
    const errors: Record<string, string> = err ? { state: err } : {};
    return { valid: !err, errors };
  },
  execute: (inputs) => {
    const sHex = (inputs.state || '').replace(/\s+/g, '').toUpperCase();
    const beforeMat = bytesToStateMatrix(hexToByteArray(sHex));
    const afterFull = aesMixColumns(beforeMat);
    const workMat = beforeMat.map((r) => [...r]);
    const steps: ExecutionStep[] = [];

    for (let col = 0; col < 4; col++) {
      for (let r = 0; r < 4; r++) workMat[r][col] = afterFull[r][col];
      const s = [beforeMat[0][col], beforeMat[1][col], beforeMat[2][col], beforeMat[3][col]];
      const o = [afterFull[0][col], afterFull[1][col], afterFull[2][col], afterFull[3][col]];
      const sHexArr = s.map((b) => b.toString(16).toUpperCase().padStart(2, '0'));
      const oHexArr = o.map((b) => b.toString(16).toUpperCase().padStart(2, '0'));

      const row0Calc = `(2·${sHexArr[0]}=${aesGmul(2, s[0]).toString(16).toUpperCase().padStart(2, '0')}) ⊕ (3·${sHexArr[1]}=${aesGmul(3, s[1]).toString(16).toUpperCase().padStart(2, '0')}) ⊕ ${sHexArr[2]} ⊕ ${sHexArr[3]} = ${oHexArr[0]}`;

      steps.push({
        index: steps.length,
        phase: `Column ${col}`,
        operation: `Mix Column ${col} in GF(2⁸)`,
        title: `Column ${col}: [${sHexArr.join(', ')}]ᵀ → [${oHexArr.join(', ')}]ᵀ`,
        explanation: `Multiply column ${col} by the fixed MDS matrix in GF(2⁸). Row 0 calculation: ${row0Calc}.`,
        pseudocodeLine: [2, 3, 4],
        stateBefore: { col, inputCol: sHexArr.join(' ') },
        stateAfter: { col, outputCol: oHexArr.join(' ') },
        activeInputs: { col, bytes: sHexArr.join(' ') },
        derivedValues: { row0Equation: row0Calc, outputCol: oHexArr.join(' ') },
        changedElements: [`col-${col}`],
        relations: [],
        auxiliary: [
          { label: `Row 0 GF(2⁸) Dot Product`, value: row0Calc, highlight: true },
          { label: `Column ${col} Result`, value: `[${oHexArr.join(' ')}]ᵀ` },
        ],
        visual: {
          kind: 'aes-state',
          variant: 'mixcolumns',
          round: 1,
          totalRounds: 1,
          beforeMatrix: stateMatrixToHexGrid(beforeMat),
          afterMatrix: stateMatrixToHexGrid(workMat),
          activeCells: [0, 1, 2, 3].map((row) => ({ row, col, role: 'target' as const })),
          formula: row0Calc,
        },
      });
    }

    return {
      steps,
      summary: {
        inputSummary: sHex,
        outputSummary: byteArrayToHex(stateMatrixToBytes(afterFull)),
        metrics: [
          { label: 'MDS Branch Number', value: '5' },
          { label: 'Output State', value: byteArrayToHex(stateMatrixToBytes(afterFull)) },
        ],
      },
    };
  },
  supporting: {
    theory: 'MixColumns treats each 4-byte column as a degree-3 polynomial over GF(2⁸) and multiplies it modulo x⁴+1 by c(x)=03x³+01x²+01x+02, achieving an optimal MDS branch number of 5.',
    terminology: [
      { term: 'xtime (· 0x02)', definition: 'Left-shift byte by 1; if high bit was 1, XOR with 0x1B.' },
    ],
    pseudocode: [
      '1. For c = 0 to 3:',
      '2.   s0\' = (2*s0) XOR (3*s1) XOR s2 XOR s3',
      '3.   s1\' = s0 XOR (2*s1) XOR (3*s2) XOR s3',
      '4.   s2\' = s0 XOR s1 XOR (2*s2) XOR (3*s3); s3\' = (3*s0) XOR s1 XOR s2 XOR (2*s3)',
    ],
    observations: ['Addition in GF(2⁸) is simply bitwise XOR—no carries!'],
    commonMistakes: ['Forgetting to reduce modulo 0x1B when multiplying by 0x02 overflows 8 bits.'],
    complexity: '4 columns × 4 GF(2⁸) dot products.',
    securityStatus: 'Optimal linear diffusion layer in FIPS 197 AES.',
  },
};

// 11. AES ADDROUNDKEY
export const aesAddRoundKeySpec: AlgorithmSpec = {
  slug: 'aes-addroundkey',
  name: 'AES AddRoundKey',
  unitId: 'unit-2',
  unitTitle: 'Unit 2: Block Cipher and Data Encryption Standards',
  category: 'AES',
  order: 11,
  purpose: 'Combines the 4×4 state matrix with the 4×4 round key matrix via bytewise XOR—the only step directly introducing key bits.',
  fields: [
    { key: 'state', label: '16-Byte State Matrix (32 hex)', type: 'text', placeholder: '00112233445566778899AABBCCDDEEFF' },
    { key: 'roundKey', label: '16-Byte Round Key (32 hex)', type: 'text', placeholder: '000102030405060708090A0B0C0D0E0F' },
  ],
  defaultInputs: {
    state: '00112233445566778899AABBCCDDEEFF',
    roundKey: '000102030405060708090A0B0C0D0E0F',
  },
  presets: [
    {
      name: 'Simple Sequential XOR (FIPS C.1)',
      description: 'Easy mental check: 00⊕00=00, 11⊕01=10, 22⊕02=20',
      values: {
        state: '00112233445566778899AABBCCDDEEFF',
        roundKey: '000102030405060708090A0B0C0D0E0F',
      },
    },
    {
      name: 'FIPS 197 Round 1 End',
      description: 'MixColumns output XOR Round Key K₁',
      values: {
        state: '046681E5E0CB199A48F8D37A2806264C',
        roundKey: 'A0FAFE1788542CB123A339392A6C7605',
      },
    },
  ],
  generateExample: () => ({
    state: '3243F6A8885A308D313198A2E0370734',
    roundKey: '2B7E151628AED2A6ABF7158809CF4F3C',
  }),
  legend: AES_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    const sErr = validateHex32(inputs.state, 'State');
    const kErr = validateHex32(inputs.roundKey, 'Round Key');
    if (sErr) errors.state = sErr;
    if (kErr) errors.roundKey = kErr;
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const sHex = (inputs.state || '').replace(/\s+/g, '').toUpperCase();
    const kHex = (inputs.roundKey || '').replace(/\s+/g, '').toUpperCase();
    const sMat = bytesToStateMatrix(hexToByteArray(sHex));
    const kMat = bytesToStateMatrix(hexToByteArray(kHex));
    const outFull = aesAddRoundKey(sMat, kMat);
    const workMat = sMat.map((r) => [...r]);
    const steps: ExecutionStep[] = [];

    for (let col = 0; col < 4; col++) {
      for (let r = 0; r < 4; r++) workMat[r][col] = outFull[r][col];
      const sCol = [0, 1, 2, 3].map((r) => sMat[r][col].toString(16).toUpperCase().padStart(2, '0'));
      const kCol = [0, 1, 2, 3].map((r) => kMat[r][col].toString(16).toUpperCase().padStart(2, '0'));
      const oCol = [0, 1, 2, 3].map((r) => outFull[r][col].toString(16).toUpperCase().padStart(2, '0'));

      steps.push({
        index: steps.length,
        phase: `Column ${col}`,
        operation: `XOR Column ${col} with K[:,${col}]`,
        title: `Column ${col}: [${sCol.join(' ')}] ⊕ [${kCol.join(' ')}] = [${oCol.join(' ')}]`,
        explanation: `Each byte in column ${col} is XORed with the matching byte in round key column ${col}. Since XOR is its own inverse, AddRoundKey is identical in encryption and decryption.`,
        pseudocodeLine: [2, 3],
        stateBefore: { stateCol: sCol.join(' '), keyCol: kCol.join(' ') },
        stateAfter: { outputCol: oCol.join(' ') },
        activeInputs: { stateCol: sCol.join(' '), keyCol: kCol.join(' ') },
        derivedValues: { outputCol: oCol.join(' ') },
        changedElements: [`col-${col}`],
        relations: [],
        auxiliary: [{ label: `Column ${col} XOR`, value: `${sCol.join(' ')} ⊕ ${kCol.join(' ')} = ${oCol.join(' ')}`, highlight: true }],
        visual: {
          kind: 'aes-state',
          variant: 'addroundkey',
          round: 1,
          totalRounds: 1,
          beforeMatrix: stateMatrixToHexGrid(sMat),
          afterMatrix: stateMatrixToHexGrid(workMat),
          keyMatrix: stateMatrixToHexGrid(kMat),
          activeCells: [0, 1, 2, 3].map((row) => ({ row, col, role: 'target' as const })),
          formula: `State[:,${col}] ← State[:,${col}] ⊕ RoundKey[:,${col}]`,
        },
      });
    }

    return {
      steps,
      summary: {
        inputSummary: `State ⊕ Key`,
        outputSummary: byteArrayToHex(stateMatrixToBytes(outFull)),
        metrics: [
          { label: 'Self-Inverse', value: 'Yes (XOR)' },
          { label: 'Output State', value: byteArrayToHex(stateMatrixToBytes(outFull)) },
        ],
      },
    };
  },
  supporting: {
    theory: 'AddRoundKey adds (XORs) each byte of the 128-bit round key to the corresponding byte of the 4×4 AES state matrix.',
    terminology: [{ term: 'Key Whitening', definition: 'Initial AddRoundKey before Round 1 prevents an attacker from stripping the first round without knowing K₀.' }],
    pseudocode: ['1. For c = 0 to 3:', '2.   For r = 0 to 3:', '3.     state[r][c] <- state[r][c] XOR roundKey[r][c]'],
    observations: ['AddRoundKey is its own inverse: applying it twice with the same round key restores the original state.'],
    commonMistakes: ['Applying integer addition mod 256 instead of bitwise XOR (addition in GF(2⁸)).'],
    complexity: '16 bytewise XOR operations (O(1)).',
    securityStatus: 'Core key-mixing primitive in FIPS 197 AES.',
  },
};

export const UNIT2_AES_ALGORITHMS: AlgorithmSpec[] = [
  aesFullSpec,
  aesKeyExpansionSpec,
  aesSubBytesSpec,
  aesShiftRowsSpec,
  aesMixColumnsSpec,
  aesAddRoundKeySpec,
];
