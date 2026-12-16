// Exact NIST FIPS 180-4 SHA-1, SHA-256, and SHA-512 implementations with step snapshots.

function rotr32(x: number, n: number): number {
  return ((x >>> n) | (x << (32 - n))) >>> 0;
}

function rotl32(x: number, n: number): number {
  return ((x << n) | (x >>> (32 - n))) >>> 0;
}

export function hex32(n: number): string {
  return (n >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

export function hex64(n: bigint): string {
  return (n & 0xffffffffffffffffn).toString(16).toUpperCase().padStart(16, '0');
}

function utf8Bytes(str: string): number[] {
  const bytes = new TextEncoder().encode(str);
  return Array.from(bytes);
}

export function countBitDiff(hexA: string, hexB: string): number {
  let diff = 0;
  for (let i = 0; i < Math.min(hexA.length, hexB.length); i++) {
    const xor = parseInt(hexA[i], 16) ^ parseInt(hexB[i], 16);
    diff += ((xor >> 3) & 1) + ((xor >> 2) & 1) + ((xor >> 1) & 1) + (xor & 1);
  }
  return diff;
}

// ==================== SHA-1 (FIPS 180-4) ====================

export interface ShaRoundSnapshot {
  t: number;
  wt: string;
  kt: string;
  funcName: string;
  funcResult: string;
  regsBefore: string[];
  regsAfter: string[];
}

export function sha1Trace(message: string): {
  paddedBlocksHex: string[];
  digestHex: string;
  roundsSample: ShaRoundSnapshot[];
  finalRegs: string[];
} {
  const bytes = utf8Bytes(message);
  const bitLen = BigInt(bytes.length * 8);
  const padded = [...bytes, 0x80];
  while ((padded.length % 64) !== 56) padded.push(0);
  for (let i = 7; i >= 0; i--) {
    padded.push(Number((bitLen >> BigInt(i * 8)) & 0xffn));
  }

  const paddedBlocksHex: string[] = [];
  for (let b = 0; b < padded.length; b += 64) {
    paddedBlocksHex.push(padded.slice(b, b + 64).map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join(''));
  }

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;

  const roundsSample: ShaRoundSnapshot[] = [];

  for (let offset = 0; offset < padded.length; offset += 64) {
    const w = new Array<number>(80).fill(0);
    for (let i = 0; i < 16; i++) {
      const idx = offset + i * 4;
      w[i] = ((padded[idx] << 24) | (padded[idx + 1] << 16) | (padded[idx + 2] << 8) | padded[idx + 3]) >>> 0;
    }
    for (let t = 16; t < 80; t++) {
      w[t] = rotl32(w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16], 1);
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;

    for (let t = 0; t < 80; t++) {
      let f = 0;
      let k = 0;
      let funcName = '';
      if (t < 20) {
        f = ((b & c) | (~b & d)) >>> 0;
        k = 0x5a827999;
        funcName = 'Ch(b,c,d)';
      } else if (t < 40) {
        f = (b ^ c ^ d) >>> 0;
        k = 0x6ed9eba1;
        funcName = 'Parity(b,c,d)';
      } else if (t < 60) {
        f = ((b & c) | (b & d) | (c & d)) >>> 0;
        k = 0x8f1bbcdc;
        funcName = 'Maj(b,c,d)';
      } else {
        f = (b ^ c ^ d) >>> 0;
        k = 0xca62c1d6;
        funcName = 'Parity(b,c,d)';
      }

      const regsBefore = [hex32(a), hex32(b), hex32(c), hex32(d), hex32(e)];
      const temp = (rotl32(a, 5) + f + e + k + w[t]) >>> 0;
      e = d;
      d = c;
      c = rotl32(b, 30);
      b = a;
      a = temp;
      const regsAfter = [hex32(a), hex32(b), hex32(c), hex32(d), hex32(e)];

      if (offset === 0 && (t < 4 || t === 19 || t === 20 || t === 39 || t === 40 || t === 59 || t === 60 || t === 79)) {
        roundsSample.push({
          t,
          wt: hex32(w[t]),
          kt: hex32(k),
          funcName,
          funcResult: hex32(f),
          regsBefore,
          regsAfter,
        });
      }
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
  }

  const finalRegs = [hex32(h0), hex32(h1), hex32(h2), hex32(h3), hex32(h4)];
  return {
    paddedBlocksHex,
    digestHex: finalRegs.join('').toLowerCase(),
    roundsSample,
    finalRegs,
  };
}

// ==================== SHA-256 (FIPS 180-4) ====================

const SHA256_K = [
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
];

export function sha256Trace(message: string): {
  paddedBlocksHex: string[];
  digestHex: string;
  roundsSample: ShaRoundSnapshot[];
  finalRegs: string[];
} {
  const bytes = utf8Bytes(message);
  const bitLen = BigInt(bytes.length * 8);
  const padded = [...bytes, 0x80];
  while ((padded.length % 64) !== 56) padded.push(0);
  for (let i = 7; i >= 0; i--) {
    padded.push(Number((bitLen >> BigInt(i * 8)) & 0xffn));
  }

  const paddedBlocksHex: string[] = [];
  for (let b = 0; b < padded.length; b += 64) {
    paddedBlocksHex.push(padded.slice(b, b + 64).map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join(''));
  }

  let h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const roundsSample: ShaRoundSnapshot[] = [];

  for (let offset = 0; offset < padded.length; offset += 64) {
    const w = new Array<number>(64).fill(0);
    for (let i = 0; i < 16; i++) {
      const idx = offset + i * 4;
      w[i] = ((padded[idx] << 24) | (padded[idx + 1] << 16) | (padded[idx + 2] << 8) | padded[idx + 3]) >>> 0;
    }
    for (let t = 16; t < 64; t++) {
      const s0 = (rotr32(w[t - 15], 7) ^ rotr32(w[t - 15], 18) ^ (w[t - 15] >>> 3)) >>> 0;
      const s1 = (rotr32(w[t - 2], 17) ^ rotr32(w[t - 2], 19) ^ (w[t - 2] >>> 10)) >>> 0;
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, hh] = h;

    for (let t = 0; t < 64; t++) {
      const regsBefore = [a, b, c, d, e, f, g, hh].map(hex32);
      const S1 = (rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const temp1 = (hh + S1 + ch + SHA256_K[t] + w[t]) >>> 0;
      const S0 = (rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const temp2 = (S0 + maj) >>> 0;

      hh = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
      const regsAfter = [a, b, c, d, e, f, g, hh].map(hex32);

      if (offset === 0 && (t < 4 || t === 15 || t === 16 || t === 31 || t === 47 || t === 63)) {
        roundsSample.push({
          t,
          wt: hex32(w[t]),
          kt: hex32(SHA256_K[t]),
          funcName: 'Ch(e,f,g) / Maj(a,b,c)',
          funcResult: `${hex32(ch)} / ${hex32(maj)}`,
          regsBefore,
          regsAfter,
        });
      }
    }

    h = [
      (h[0] + a) >>> 0,
      (h[1] + b) >>> 0,
      (h[2] + c) >>> 0,
      (h[3] + d) >>> 0,
      (h[4] + e) >>> 0,
      (h[5] + f) >>> 0,
      (h[6] + g) >>> 0,
      (h[7] + hh) >>> 0,
    ];
  }

  const finalRegs = h.map(hex32);
  return {
    paddedBlocksHex,
    digestHex: finalRegs.join('').toLowerCase(),
    roundsSample,
    finalRegs,
  };
}

// ==================== SHA-512 (FIPS 180-4, BigInt 64-bit) ====================

const MASK64 = 0xffffffffffffffffn;

function rotr64(x: bigint, n: number): bigint {
  const v = x & MASK64;
  return ((v >> BigInt(n)) | (v << BigInt(64 - n))) & MASK64;
}

const SHA512_K = [
  0x428a2f98d728ae22n,0x7137449123ef65cdn,0xb5c0fbcfec4d3b2fn,0xe9b5dba58189dbbcn,
  0x3956c25bf348b538n,0x59f111f1b605d019n,0x923f82a4af194f9bn,0xab1c5ed5da6d8118n,
  0xd807aa98a3030242n,0x12835b0145706fben,0x243185be4ee4b28cn,0x550c7dc3d5ffb4e2n,
  0x72be5d74f27b896fn,0x80deb1fe3b1696b1n,0x9bdc06a725c71235n,0xc19bf174cf692694n,
  0xe49b69c19ef14ad2n,0xefbe4786384f25e3n,0x0fc19dc68b8cd5b5n,0x240ca1cc77ac9c65n,
  0x2de92c6f592b0275n,0x4a7484aa6ea6e483n,0x5cb0a9dcbd41fbd4n,0x76f988da831153b5n,
  0x983e5152ee66dfabn,0xa831c66d2db43210n,0xb00327c898fb213fn,0xbf597fc7beef0ee4n,
  0xc6e00bf33da88fc2n,0xd5a79147930aa725n,0x06ca6351e003826fn,0x142929670a0e6e70n,
  0x27b70a8546d22ffcn,0x2e1b21385c26c926n,0x4d2c6dfc5ac42aedn,0x53380d139d95b3dfn,
  0x650a73548baf63den,0x766a0abb3c77b2a8n,0x81c2c92e47edaee6n,0x92722c851482353bn,
  0xa2bfe8a14cf10364n,0xa81a664bbc423001n,0xc24b8b70d0f89791n,0xc76c51a30654be30n,
  0xd192e819d6ef5218n,0xd69906245565a910n,0xf40e35855771202an,0x106aa07032bbd1b8n,
  0x19a4c116b8d2d0c8n,0x1e376c085141ab53n,0x2748774cdf8eeb99n,0x34b0bcb5e19b48a8n,
  0x391c0cb3c5c95a63n,0x4ed8aa4ae3418acbn,0x5b9cca4f7763e373n,0x682e6ff3d6b2b8a3n,
  0x748f82ee5defb2fcn,0x78a5636f43172f60n,0x84c87814a1f0ab72n,0x8cc702081a6439ecn,
  0x90befffa23631e28n,0xa4506cebde82bde9n,0xbef9a3f7b2c67915n,0xc67178f2e372532bn,
  0xca273eceea26619cn,0xd186b8c721c0c207n,0xeada7dd6cde0eb1en,0xf57d4f7fee6ed178n,
  0x06f067aa72176fban,0x0a637dc5a2c898a6n,0x113f9804bef90daen,0x1b710b35131c471bn,
  0x28db77f523047d84n,0x32caab7b40c72493n,0x3c9ebe0a15c9bebcn,0x431d67c49c100d4cn,
  0x4cc5d4becb3e42b6n,0x597f299cfc657e2an,0x5fcb6fab3ad6faecn,0x6c44198c4a475817n,
];

export function sha512Trace(message: string): {
  paddedBlocksHex: string[];
  digestHex: string;
  roundsSample: ShaRoundSnapshot[];
  finalRegs: string[];
} {
  const bytes = utf8Bytes(message);
  const bitLen = BigInt(bytes.length * 8);
  const padded = [...bytes, 0x80];
  while ((padded.length % 128) !== 112) padded.push(0);
  // 128-bit big-endian length
  for (let i = 15; i >= 0; i--) {
    padded.push(i < 8 ? Number((bitLen >> BigInt(i * 8)) & 0xffn) : 0);
  }

  const paddedBlocksHex: string[] = [];
  for (let b = 0; b < padded.length; b += 128) {
    paddedBlocksHex.push(padded.slice(b, b + 128).map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join(''));
  }

  let h: bigint[] = [
    0x6a09e667f3bcc908n,
    0xbb67ae8584caa73bn,
    0x3c6ef372fe94f82bn,
    0xa54ff53a5f1d36f1n,
    0x510e527fade682d1n,
    0x9b05688c2b3e6c1fn,
    0x1f83d9abfb41bd6bn,
    0x5be0cd19137e2179n,
  ];
  const roundsSample: ShaRoundSnapshot[] = [];

  for (let offset = 0; offset < padded.length; offset += 128) {
    const w = new Array<bigint>(80).fill(0n);
    for (let i = 0; i < 16; i++) {
      let val = 0n;
      for (let j = 0; j < 8; j++) {
        val = (val << 8n) | BigInt(padded[offset + i * 8 + j]);
      }
      w[i] = val;
    }
    for (let t = 16; t < 80; t++) {
      const s0 = (rotr64(w[t - 15], 1) ^ rotr64(w[t - 15], 8) ^ (w[t - 15] >> 7n)) & MASK64;
      const s1 = (rotr64(w[t - 2], 19) ^ rotr64(w[t - 2], 61) ^ (w[t - 2] >> 6n)) & MASK64;
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) & MASK64;
    }

    let [a, b, c, d, e, f, g, hh] = h;
    for (let t = 0; t < 80; t++) {
      const regsBefore = [a, b, c, d, e, f, g, hh].map(hex64);
      const S1 = (rotr64(e, 14) ^ rotr64(e, 18) ^ rotr64(e, 41)) & MASK64;
      const ch = ((e & f) ^ ((~e & MASK64) & g)) & MASK64;
      const temp1 = (hh + S1 + ch + SHA512_K[t] + w[t]) & MASK64;
      const S0 = (rotr64(a, 28) ^ rotr64(a, 34) ^ rotr64(a, 39)) & MASK64;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) & MASK64;
      const temp2 = (S0 + maj) & MASK64;

      hh = g;
      g = f;
      f = e;
      e = (d + temp1) & MASK64;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) & MASK64;
      const regsAfter = [a, b, c, d, e, f, g, hh].map(hex64);

      if (offset === 0 && (t < 3 || t === 15 || t === 16 || t === 39 || t === 79)) {
        roundsSample.push({
          t,
          wt: hex64(w[t]),
          kt: hex64(SHA512_K[t]),
          funcName: '64-bit Ch / Maj',
          funcResult: hex64(ch),
          regsBefore,
          regsAfter,
        });
      }
    }

    h = [
      (h[0] + a) & MASK64,
      (h[1] + b) & MASK64,
      (h[2] + c) & MASK64,
      (h[3] + d) & MASK64,
      (h[4] + e) & MASK64,
      (h[5] + f) & MASK64,
      (h[6] + g) & MASK64,
      (h[7] + hh) & MASK64,
    ];
  }

  const finalRegs = h.map(hex64);
  return {
    paddedBlocksHex,
    digestHex: finalRegs.join('').toLowerCase(),
    roundsSample,
    finalRegs,
  };
}
