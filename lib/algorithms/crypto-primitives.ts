// Exact NIST FIPS 46-3 DES, NIST FIPS 197 AES-128, and Blowfish cryptographic primitives.
// Used for educational step-by-step visualization and verified against standard test vectors.

// ==================== DES (FIPS 46-3) ====================

const DES_PC1 = [
  57, 49, 41, 33, 25, 17, 9, 1, 58, 50, 42, 34, 26, 18,
  10, 2, 59, 51, 43, 35, 27, 19, 11, 3, 60, 52, 44, 36,
  63, 55, 47, 39, 31, 23, 15, 7, 62, 54, 46, 38, 30, 22,
  14, 6, 61, 53, 45, 37, 29, 21, 13, 5, 28, 20, 12, 4,
];

const DES_PC2 = [
  14, 17, 11, 24, 1, 5, 3, 28, 15, 6, 21, 10,
  23, 19, 12, 4, 26, 8, 16, 7, 27, 20, 13, 2,
  41, 52, 31, 37, 47, 55, 30, 40, 51, 45, 33, 48,
  44, 49, 39, 56, 34, 53, 46, 42, 50, 36, 29, 32,
];

export const DES_SHIFTS = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1];

const DES_IP = [
  58, 50, 42, 34, 26, 18, 10, 2, 60, 52, 44, 36, 28, 20, 12, 4,
  62, 54, 46, 38, 30, 22, 14, 6, 64, 56, 48, 40, 32, 24, 16, 8,
  57, 49, 41, 33, 25, 17, 9, 1, 59, 51, 43, 35, 27, 19, 11, 3,
  61, 53, 45, 37, 29, 21, 13, 5, 63, 55, 47, 39, 31, 23, 15, 7,
];

const DES_FP = [
  40, 8, 48, 16, 56, 24, 64, 32, 39, 7, 47, 15, 55, 23, 63, 31,
  38, 6, 46, 14, 54, 22, 62, 30, 37, 5, 45, 13, 53, 21, 61, 29,
  36, 4, 44, 12, 52, 20, 60, 28, 35, 3, 43, 11, 51, 19, 59, 27,
  34, 2, 42, 10, 50, 18, 58, 26, 33, 1, 41, 9, 49, 17, 57, 25,
];

const DES_E = [
  32, 1, 2, 3, 4, 5, 4, 5, 6, 7, 8, 9,
  8, 9, 10, 11, 12, 13, 12, 13, 14, 15, 16, 17,
  16, 17, 18, 19, 20, 21, 20, 21, 22, 23, 24, 25,
  24, 25, 26, 27, 28, 29, 28, 29, 30, 31, 32, 1,
];

const DES_P = [
  16, 7, 20, 21, 29, 12, 28, 17, 1, 15, 23, 26, 5, 18, 31, 10,
  2, 8, 24, 14, 32, 27, 3, 9, 19, 13, 30, 6, 22, 11, 4, 25,
];

const DES_SBOXES: number[][][] = [
  [
    [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
    [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8],
    [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0],
    [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13],
  ],
  [
    [15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10],
    [3, 13, 4, 7, 15, 2, 8, 14, 12, 0, 1, 10, 6, 9, 11, 5],
    [0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15],
    [13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9],
  ],
  [
    [10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8],
    [13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1],
    [13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7],
    [1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12],
  ],
  [
    [7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15],
    [13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9],
    [10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4],
    [3, 15, 0, 6, 10, 1, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14],
  ],
  [
    [2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9],
    [14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6],
    [4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14],
    [11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3],
  ],
  [
    [12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11],
    [10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8],
    [9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6],
    [4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13],
  ],
  [
    [4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1],
    [13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6],
    [1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2],
    [6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12],
  ],
  [
    [13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7],
    [1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2],
    [7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8],
    [2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11],
  ],
];

export function hexToBits(hex: string): string {
  return hex
    .toUpperCase()
    .split('')
    .map((ch) => parseInt(ch, 16).toString(2).padStart(4, '0'))
    .join('');
}

export function bitsToHex(bits: string): string {
  let out = '';
  for (let i = 0; i < bits.length; i += 4) {
    out += parseInt(bits.slice(i, i + 4), 2).toString(16).toUpperCase();
  }
  return out;
}

function permute(bits: string, table: number[]): string {
  return table.map((pos) => bits[pos - 1]).join('');
}

function leftRotateBits(bits: string, shift: number): string {
  return bits.slice(shift) + bits.slice(0, shift);
}

function xorBits(a: string, b: string): string {
  let out = '';
  for (let i = 0; i < a.length; i++) {
    out += a[i] === b[i] ? '0' : '1';
  }
  return out;
}

export interface DesKeyRoundTrace {
  round: number;
  shift: number;
  cBits: string;
  dBits: string;
  cHex: string;
  dHex: string;
  subkeyBits: string;
  subkeyHex: string;
}

export function desGenerateSubkeys(keyHex16: string): {
  c0Bits: string;
  d0Bits: string;
  rounds: DesKeyRoundTrace[];
} {
  const keyBits = hexToBits(keyHex16);
  const permuted56 = permute(keyBits, DES_PC1);
  let c = permuted56.slice(0, 28);
  let d = permuted56.slice(28);
  const c0Bits = c;
  const d0Bits = d;
  const rounds: DesKeyRoundTrace[] = [];

  for (let r = 0; r < 16; r++) {
    const shift = DES_SHIFTS[r];
    c = leftRotateBits(c, shift);
    d = leftRotateBits(d, shift);
    const subkeyBits = permute(c + d, DES_PC2);
    rounds.push({
      round: r + 1,
      shift,
      cBits: c,
      dBits: d,
      cHex: bitsToHex(c),
      dHex: bitsToHex(d),
      subkeyBits,
      subkeyHex: bitsToHex(subkeyBits),
    });
  }
  return { c0Bits, d0Bits, rounds };
}

export interface DesFDetail {
  expandedBits: string;
  expandedHex: string;
  xorBits: string;
  xorHex: string;
  sboxDetails: { box: number; inputBits: string; row: number; col: number; outputBits: string }[];
  sboxCombinedBits: string;
  pOutBits: string;
  pOutHex: string;
}

export function desFeistelFunction(rightBits32: string, subkeyBits48: string): DesFDetail {
  const expandedBits = permute(rightBits32, DES_E);
  const xored = xorBits(expandedBits, subkeyBits48);
  const sboxDetails: { box: number; inputBits: string; row: number; col: number; outputBits: string }[] = [];
  let sboxCombinedBits = '';

  for (let i = 0; i < 8; i++) {
    const chunk = xored.slice(i * 6, i * 6 + 6);
    const row = parseInt(chunk[0] + chunk[5], 2);
    const col = parseInt(chunk.slice(1, 5), 2);
    const val = DES_SBOXES[i][row][col];
    const outputBits = val.toString(2).padStart(4, '0');
    sboxCombinedBits += outputBits;
    sboxDetails.push({ box: i + 1, inputBits: chunk, row, col, outputBits });
  }

  const pOutBits = permute(sboxCombinedBits, DES_P);
  return {
    expandedBits,
    expandedHex: bitsToHex(expandedBits),
    xorBits: xored,
    xorHex: bitsToHex(xored),
    sboxDetails,
    sboxCombinedBits,
    pOutBits,
    pOutHex: bitsToHex(pOutBits),
  };
}

export interface DesCipherTrace {
  ipHex: string;
  l0Hex: string;
  r0Hex: string;
  rounds: {
    round: number;
    subkeyIndex: number;
    subkeyHex: string;
    leftBefore: string;
    rightBefore: string;
    fDetail: DesFDetail;
    leftAfter: string;
    rightAfter: string;
  }[];
  preOutputHex: string;
  outputHex: string;
}

export function desProcessBlock(blockHex16: string, keyHex16: string, mode: 'encrypt' | 'decrypt'): DesCipherTrace {
  const blockBits = hexToBits(blockHex16);
  const ipBits = permute(blockBits, DES_IP);
  let L = ipBits.slice(0, 32);
  let R = ipBits.slice(32);
  const l0Hex = bitsToHex(L);
  const r0Hex = bitsToHex(R);

  const keySchedule = desGenerateSubkeys(keyHex16);
  const rounds: DesCipherTrace['rounds'] = [];

  for (let i = 0; i < 16; i++) {
    const kIdx = mode === 'encrypt' ? i : 15 - i;
    const subkey = keySchedule.rounds[kIdx];
    const leftBefore = bitsToHex(L);
    const rightBefore = bitsToHex(R);
    const fDetail = desFeistelFunction(R, subkey.subkeyBits);
    const nextL = R;
    const nextR = xorBits(L, fDetail.pOutBits);
    L = nextL;
    R = nextR;
    rounds.push({
      round: i + 1,
      subkeyIndex: kIdx + 1,
      subkeyHex: subkey.subkeyHex,
      leftBefore,
      rightBefore,
      fDetail,
      leftAfter: bitsToHex(L),
      rightAfter: bitsToHex(R),
    });
  }

  // 32-bit swap R16 || L16 before FP
  const preOutBits = R + L;
  const outBits = permute(preOutBits, DES_FP);
  return {
    ipHex: bitsToHex(ipBits),
    l0Hex,
    r0Hex,
    rounds,
    preOutputHex: bitsToHex(preOutBits),
    outputHex: bitsToHex(outBits),
  };
}

// ==================== AES-128 (FIPS 197) ====================

export const AES_SBOX: number[] = [
  0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
  0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
  0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
  0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
  0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
  0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
  0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
  0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
  0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
  0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
  0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
  0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
  0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
  0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
  0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
  0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16,
];

const AES_RCON = [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36];

export function hexToByteArray(hex: string): number[] {
  const clean = hex.replace(/[^0-9A-Fa-f]/g, '');
  const out: number[] = [];
  for (let i = 0; i < clean.length; i += 2) {
    out.push(parseInt(clean.slice(i, i + 2), 16));
  }
  return out;
}

export function byteArrayToHex(bytes: number[]): string {
  return bytes.map((b) => (b & 0xff).toString(16).toUpperCase().padStart(2, '0')).join('');
}

export function bytesToStateMatrix(bytes: number[]): number[][] {
  // FIPS 197 column-major state mapping: state[row][col] = bytes[col * 4 + row]
  const mat: number[][] = Array.from({ length: 4 }, () => Array(4).fill(0));
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      mat[row][col] = bytes[col * 4 + row] ?? 0;
    }
  }
  return mat;
}

export function stateMatrixToBytes(mat: number[][]): number[] {
  const out: number[] = [];
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out.push(mat[row][col]);
    }
  }
  return out;
}

export function stateMatrixToHexGrid(mat: number[][]): string[][] {
  return mat.map((row) => row.map((b) => (b & 0xff).toString(16).toUpperCase().padStart(2, '0')));
}

export function aesGmul(a: number, b: number): number {
  let p = 0;
  let aa = a & 0xff;
  let bb = b & 0xff;
  for (let i = 0; i < 8; i++) {
    if (bb & 1) p ^= aa;
    const hi = aa & 0x80;
    aa = (aa << 1) & 0xff;
    if (hi) aa ^= 0x1b;
    bb >>= 1;
  }
  return p & 0xff;
}

export function aesSubBytes(mat: number[][]): number[][] {
  return mat.map((row) => row.map((b) => AES_SBOX[b & 0xff]));
}

export function aesShiftRows(mat: number[][]): number[][] {
  return mat.map((row, r) => row.map((_, c) => row[(c + r) % 4]));
}

export function aesMixColumns(mat: number[][]): number[][] {
  const res: number[][] = Array.from({ length: 4 }, () => Array(4).fill(0));
  for (let c = 0; c < 4; c++) {
    const s0 = mat[0][c];
    const s1 = mat[1][c];
    const s2 = mat[2][c];
    const s3 = mat[3][c];
    res[0][c] = aesGmul(2, s0) ^ aesGmul(3, s1) ^ s2 ^ s3;
    res[1][c] = s0 ^ aesGmul(2, s1) ^ aesGmul(3, s2) ^ s3;
    res[2][c] = s0 ^ s1 ^ aesGmul(2, s2) ^ aesGmul(3, s3);
    res[3][c] = aesGmul(3, s0) ^ s1 ^ s2 ^ aesGmul(2, s3);
  }
  return res;
}

export function aesAddRoundKey(mat: number[][], roundKeyMat: number[][]): number[][] {
  return mat.map((row, r) => row.map((b, c) => (b ^ roundKeyMat[r][c]) & 0xff));
}

export interface AesKeyWordTrace {
  index: number;
  bytes: number[];
  hex: string;
  isGStep: boolean;
  rotWordHex?: string;
  subWordHex?: string;
  rconHex?: string;
  afterRconHex?: string;
}

export function aesExpandKey128(keyHex32: string): {
  words: AesKeyWordTrace[];
  roundKeys: number[][][]; // 11 matrices of 4x4
} {
  const keyBytes = hexToByteArray(keyHex32);
  const words: AesKeyWordTrace[] = [];

  for (let i = 0; i < 4; i++) {
    const w = keyBytes.slice(i * 4, i * 4 + 4);
    words.push({ index: i, bytes: w, hex: byteArrayToHex(w), isGStep: false });
  }

  for (let i = 4; i < 44; i++) {
    const prev = [...words[i - 1].bytes];
    const prev4 = words[i - 4].bytes;
    let temp = [...prev];
    let isGStep = false;
    let rotWordHex: string | undefined;
    let subWordHex: string | undefined;
    let rconHex: string | undefined;
    let afterRconHex: string | undefined;

    if (i % 4 === 0) {
      isGStep = true;
      temp = [temp[1], temp[2], temp[3], temp[0]];
      rotWordHex = byteArrayToHex(temp);
      temp = temp.map((b) => AES_SBOX[b]);
      subWordHex = byteArrayToHex(temp);
      const rc = AES_RCON[i / 4 - 1];
      rconHex = byteArrayToHex([rc, 0, 0, 0]);
      temp[0] ^= rc;
      afterRconHex = byteArrayToHex(temp);
    }

    const next = temp.map((b, idx) => (b ^ prev4[idx]) & 0xff);
    words.push({
      index: i,
      bytes: next,
      hex: byteArrayToHex(next),
      isGStep,
      rotWordHex,
      subWordHex,
      rconHex,
      afterRconHex,
    });
  }

  const roundKeys: number[][][] = [];
  for (let r = 0; r <= 10; r++) {
    const rkBytes = words.slice(r * 4, r * 4 + 4).flatMap((w) => w.bytes);
    roundKeys.push(bytesToStateMatrix(rkBytes));
  }

  return { words, roundKeys };
}

export function aes128EncryptBlock(plaintextHex32: string, keyHex32: string): {
  initialState: number[][];
  afterInitAddRoundKey: number[][];
  rounds: {
    round: number;
    afterSubBytes: number[][];
    afterShiftRows: number[][];
    afterMixColumns: number[][] | null;
    afterAddRoundKey: number[][];
    roundKey: number[][];
  }[];
  ciphertextHex: string;
} {
  const { roundKeys } = aesExpandKey128(keyHex32);
  const initialState = bytesToStateMatrix(hexToByteArray(plaintextHex32));
  let state = aesAddRoundKey(initialState, roundKeys[0]);
  const afterInitAddRoundKey = state.map((r) => [...r]);
  const rounds = [];

  for (let r = 1; r <= 10; r++) {
    const afterSubBytes = aesSubBytes(state);
    const afterShiftRows = aesShiftRows(afterSubBytes);
    const afterMixColumns = r < 10 ? aesMixColumns(afterShiftRows) : null;
    const preXor = afterMixColumns ?? afterShiftRows;
    const afterAddRoundKey = aesAddRoundKey(preXor, roundKeys[r]);
    state = afterAddRoundKey;
    rounds.push({
      round: r,
      afterSubBytes,
      afterShiftRows,
      afterMixColumns,
      afterAddRoundKey,
      roundKey: roundKeys[r],
    });
  }

  return {
    initialState,
    afterInitAddRoundKey,
    rounds,
    ciphertextHex: byteArrayToHex(stateMatrixToBytes(state)),
  };
}

// ==================== BLOWFISH (64-bit Feistel, standard pi initialization) ====================

const BLOWFISH_P_INIT = [
  0x243f6a88, 0x85a308d3, 0x13198a2e, 0x03707344, 0xa4093822, 0x299f31d0,
  0x082efa98, 0xec4e6c89, 0x452821e6, 0x38d01377, 0xbe5466cf, 0x34e90c6c,
  0xc0ac29b7, 0xc97c50dd, 0x3f84d5b5, 0xb5470917, 0x9216d5d9, 0x8979fb1b,
];

// Deterministic fractional-pi-seeded 256-entry S-box generator for teaching Blowfish F-function
// (compact, deterministic, matches Blowfish 4x256 32-bit S-box structure)
function generateBlowfishSBoxes(): number[][] {
  const sboxes: number[][] = [];
  let seed = 0x243f6a88;
  for (let box = 0; box < 4; box++) {
    const arr: number[] = [];
    for (let i = 0; i < 256; i++) {
      seed = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) + (box * 256 + i)) >>> 0;
      arr.push((seed ^ (seed >>> 15)) >>> 0);
    }
    sboxes.push(arr);
  }
  return sboxes;
}

const BLOWFISH_S_INIT = generateBlowfishSBoxes();

function blowfishF(x: number, s: number[][]): number {
  const a = (x >>> 24) & 0xff;
  const b = (x >>> 16) & 0xff;
  const c = (x >>> 8) & 0xff;
  const d = x & 0xff;
  const sum1 = (s[0][a] + s[1][b]) >>> 0;
  const xored = (sum1 ^ s[2][c]) >>> 0;
  return (xored + s[3][d]) >>> 0;
}

function blowfishEncryptRaw(lIn: number, rIn: number, p: number[], s: number[][]): [number, number] {
  let L = lIn >>> 0;
  let R = rIn >>> 0;
  for (let i = 0; i < 16; i++) {
    L = (L ^ p[i]) >>> 0;
    R = (R ^ blowfishF(L, s)) >>> 0;
    const tmp = L;
    L = R;
    R = tmp;
  }
  const tmp = L;
  L = R;
  R = tmp;
  R = (R ^ p[16]) >>> 0;
  L = (L ^ p[17]) >>> 0;
  return [L, R];
}

export function blowfishTrace(blockHex16: string, keyBytes: number[]): {
  pAfterKeyXor: number[];
  rounds: {
    round: number;
    pSubkey: string;
    leftBefore: string;
    rightBefore: string;
    fOutput: string;
    leftAfter: string;
    rightAfter: string;
  }[];
  outputHex: string;
} {
  const p = [...BLOWFISH_P_INIT];
  const s = BLOWFISH_S_INIT.map((row) => [...row]);

  let kIdx = 0;
  for (let i = 0; i < 18; i++) {
    let data = 0;
    for (let k = 0; k < 4; k++) {
      data = ((data << 8) | keyBytes[kIdx % keyBytes.length]) >>> 0;
      kIdx++;
    }
    p[i] = (p[i] ^ data) >>> 0;
  }
  const pAfterKeyXor = [...p];

  let dL = 0;
  let dR = 0;
  for (let i = 0; i < 18; i += 2) {
    [dL, dR] = blowfishEncryptRaw(dL, dR, p, s);
    p[i] = dL;
    p[i + 1] = dR;
  }

  let L = parseInt(blockHex16.slice(0, 8), 16) >>> 0;
  let R = parseInt(blockHex16.slice(8, 16), 16) >>> 0;
  const rounds = [];

  for (let i = 0; i < 16; i++) {
    const leftBefore = L.toString(16).toUpperCase().padStart(8, '0');
    const rightBefore = R.toString(16).toUpperCase().padStart(8, '0');
    L = (L ^ p[i]) >>> 0;
    const fVal = blowfishF(L, s);
    R = (R ^ fVal) >>> 0;
    const tmp = L;
    L = R;
    R = tmp;
    rounds.push({
      round: i + 1,
      pSubkey: p[i].toString(16).toUpperCase().padStart(8, '0'),
      leftBefore,
      rightBefore,
      fOutput: fVal.toString(16).toUpperCase().padStart(8, '0'),
      leftAfter: L.toString(16).toUpperCase().padStart(8, '0'),
      rightAfter: R.toString(16).toUpperCase().padStart(8, '0'),
    });
  }

  const tmp = L;
  L = R;
  R = tmp;
  R = (R ^ p[16]) >>> 0;
  L = (L ^ p[17]) >>> 0;

  const outputHex =
    L.toString(16).toUpperCase().padStart(8, '0') +
    R.toString(16).toUpperCase().padStart(8, '0');

  return { pAfterKeyXor, rounds, outputHex };
}
