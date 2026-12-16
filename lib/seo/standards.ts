import { UnitId } from '@/lib/algorithms/types';

export interface AlgorithmReferenceMeta {
  standards: { title: string; reference: string }[];
  prerequisites: string[];
  related: string[];
  glossaryTerms: string[];
}

const DEFAULT_UNIT_REFERENCES: Record<
  UnitId,
  { standards: { title: string; reference: string }[]; glossaryTerms: string[] }
> = {
  'unit-1': {
    standards: [
      {
        title: 'NIST SP 800-38A',
        reference: 'Recommendation for Block Cipher Modes of Operation (ECB, CBC, CFB, OFB, CTR)',
      },
      {
        title: 'Classic Cryptography Foundations',
        reference: 'William Stallings, Cryptography and Network Security: Principles and Practice',
      },
    ],
    glossaryTerms: ['substitution-cipher', 'transposition-cipher', 'initialization-vector', 'xor-operation'],
  },
  'unit-2': {
    standards: [
      {
        title: 'NIST FIPS 46-3 (Withdrawn)',
        reference: 'Data Encryption Standard (DES) — legacy 56-bit Feistel cipher specification',
      },
      {
        title: 'NIST FIPS 197',
        reference: 'Advanced Encryption Standard (AES) — Rijndael 128-bit block cipher',
      },
    ],
    glossaryTerms: ['feistel-network', 's-box', 'galois-field', 'spn-network'],
  },
  'unit-3': {
    standards: [
      {
        title: 'RFC 8017 (PKCS #1 v2.2)',
        reference: 'RSA Cryptography Specifications Version 2.2',
      },
      {
        title: 'RFC 2631 / RFC 7919',
        reference: 'Diffie-Hellman Key Agreement Method',
      },
    ],
    glossaryTerms: ['modular-arithmetic', 'euclidean-gcd', 'totient-function', 'asymmetric-cryptography'],
  },
  'unit-4': {
    standards: [
      {
        title: 'NIST FIPS 180-4',
        reference: 'Secure Hash Standard (SHA-1, SHA-224, SHA-256, SHA-384, SHA-512)',
      },
      {
        title: 'NIST FIPS 186-4 / 186-5',
        reference: 'Digital Signature Standard (DSS / DSA)',
      },
    ],
    glossaryTerms: ['avalanche-effect', 'collision-resistance', 'digital-signature', 'merkle-damgard'],
  },
  'unit-5': {
    standards: [
      {
        title: 'RFC 5280',
        reference: 'Internet X.509 Public Key Infrastructure Certificate and CRL Profile',
      },
      {
        title: 'RFC 5246 & RFC 8446',
        reference: 'Transport Layer Security (TLS 1.2 / TLS 1.3) Protocol',
      },
      {
        title: 'RFC 4880',
        reference: 'OpenPGP Message Format',
      },
    ],
    glossaryTerms: ['key-distribution-center', 'x509-certificate', 'session-key', 'public-key-infrastructure'],
  },
};

const PER_ALGORITHM_OVERRIDES: Record<string, Partial<AlgorithmReferenceMeta>> = {
  'caesar-cipher': {
    prerequisites: [],
    related: ['monoalphabetic-cipher', 'vigenere-cipher', 'polyalphabetic-cipher'],
    glossaryTerms: ['substitution-cipher', 'modular-arithmetic'],
  },
  'monoalphabetic-cipher': {
    prerequisites: ['caesar-cipher'],
    related: ['playfair-cipher', 'vigenere-cipher'],
    glossaryTerms: ['substitution-cipher', 'frequency-analysis'],
  },
  'playfair-cipher': {
    prerequisites: ['monoalphabetic-cipher'],
    related: ['hill-cipher', 'vigenere-cipher'],
    glossaryTerms: ['substitution-cipher', 'frequency-analysis'],
  },
  'hill-cipher': {
    prerequisites: ['caesar-cipher'],
    related: ['playfair-cipher', 'extended-euclidean-algorithm'],
    glossaryTerms: ['modular-arithmetic', 'substitution-cipher'],
  },
  'polyalphabetic-cipher': {
    prerequisites: ['caesar-cipher'],
    related: ['vigenere-cipher', 'vernam-cipher'],
    glossaryTerms: ['substitution-cipher', 'frequency-analysis'],
  },
  'vigenere-cipher': {
    prerequisites: ['caesar-cipher', 'polyalphabetic-cipher'],
    related: ['vernam-cipher', 'one-time-pad'],
    glossaryTerms: ['substitution-cipher', 'modular-arithmetic', 'frequency-analysis'],
  },
  'vernam-cipher': {
    prerequisites: ['vigenere-cipher'],
    related: ['one-time-pad', 'ctr-mode'],
    glossaryTerms: ['xor-operation', 'substitution-cipher'],
  },
  'one-time-pad': {
    prerequisites: ['vernam-cipher'],
    related: ['vernam-cipher', 'ofb-mode'],
    glossaryTerms: ['xor-operation'],
  },
  'rail-fence-cipher': {
    prerequisites: [],
    related: ['row-transposition-cipher', 'product-cipher'],
    glossaryTerms: ['transposition-cipher'],
  },
  'row-transposition-cipher': {
    prerequisites: ['rail-fence-cipher'],
    related: ['product-cipher', 'rail-fence-cipher'],
    glossaryTerms: ['transposition-cipher'],
  },
  'product-cipher': {
    prerequisites: ['caesar-cipher', 'row-transposition-cipher'],
    related: ['des', 'aes'],
    glossaryTerms: ['substitution-cipher', 'transposition-cipher', 'spn-network'],
  },
  'ecb-mode': {
    standards: [
      { title: 'NIST SP 800-38A (§6.1)', reference: 'Electronic Codebook (ECB) confidentiality mode' },
    ],
    prerequisites: ['product-cipher'],
    related: ['cbc-mode', 'ctr-mode'],
    glossaryTerms: ['block-cipher-mode', 'xor-operation'],
  },
  'cbc-mode': {
    standards: [
      { title: 'NIST SP 800-38A (§6.2)', reference: 'Cipher Block Chaining (CBC) confidentiality mode' },
    ],
    prerequisites: ['ecb-mode'],
    related: ['cfb-mode', 'cbc-hash'],
    glossaryTerms: ['block-cipher-mode', 'initialization-vector', 'xor-operation'],
  },
  'cfb-mode': {
    standards: [
      { title: 'NIST SP 800-38A (§6.3)', reference: 'Cipher Feedback (CFB) mode of operation' },
    ],
    prerequisites: ['cbc-mode'],
    related: ['ofb-mode', 'ctr-mode'],
    glossaryTerms: ['block-cipher-mode', 'initialization-vector', 'xor-operation'],
  },
  'ofb-mode': {
    standards: [
      { title: 'NIST SP 800-38A (§6.4)', reference: 'Output Feedback (OFB) synchronous keystream mode' },
    ],
    prerequisites: ['cfb-mode'],
    related: ['ctr-mode', 'one-time-pad'],
    glossaryTerms: ['block-cipher-mode', 'initialization-vector', 'xor-operation'],
  },
  'ctr-mode': {
    standards: [
      { title: 'NIST SP 800-38A (§6.5)', reference: 'Counter (CTR) parallelizable stream-cipher mode' },
    ],
    prerequisites: ['ecb-mode', 'ofb-mode'],
    related: ['cbc-mode', 'aes'],
    glossaryTerms: ['block-cipher-mode', 'initialization-vector', 'xor-operation'],
  },
  des: {
    standards: [
      { title: 'NIST FIPS 46-3', reference: 'Data Encryption Standard (64-bit block, 56-bit effective key)' },
    ],
    prerequisites: ['product-cipher'],
    related: ['des-key-generation', 'des-round-function', 'aes'],
    glossaryTerms: ['feistel-network', 's-box'],
  },
  'des-key-generation': {
    standards: [{ title: 'NIST FIPS 46-3 (§2)', reference: 'DES Key Schedule (PC-1, left rotations, PC-2)' }],
    prerequisites: ['des'],
    related: ['des-encryption', 'des-decryption'],
    glossaryTerms: ['feistel-network'],
  },
  'des-encryption': {
    standards: [{ title: 'NIST FIPS 46-3 (§1)', reference: '16-round DES Feistel encryption pipeline' }],
    prerequisites: ['des-key-generation', 'des-round-function'],
    related: ['des-decryption', 'aes'],
    glossaryTerms: ['feistel-network', 's-box'],
  },
  'des-decryption': {
    standards: [{ title: 'NIST FIPS 46-3 (§1)', reference: 'DES decryption using reversed subkeys K16..K1' }],
    prerequisites: ['des-encryption'],
    related: ['des-encryption', 'des-key-generation'],
    glossaryTerms: ['feistel-network'],
  },
  'des-round-function': {
    standards: [{ title: 'NIST FIPS 46-3 (Appendix)', reference: 'Expansion E, S-boxes S1–S8, and P permutation' }],
    prerequisites: ['des'],
    related: ['des-encryption', 'blowfish'],
    glossaryTerms: ['feistel-network', 's-box', 'xor-operation'],
  },
  aes: {
    standards: [{ title: 'NIST FIPS 197 (§5.1)', reference: 'Advanced Encryption Standard 10-round SPN cipher' }],
    prerequisites: ['aes-subbytes', 'aes-shiftrows', 'aes-mixcolumns', 'aes-addroundkey'],
    related: ['aes-key-expansion', 'cbc-mode', 'ctr-mode'],
    glossaryTerms: ['spn-network', 's-box', 'galois-field'],
  },
  'aes-key-expansion': {
    standards: [{ title: 'NIST FIPS 197 (§5.2)', reference: 'Key Expansion (RotWord, SubWord, Rcon)' }],
    prerequisites: ['aes-subbytes'],
    related: ['aes', 'aes-addroundkey'],
    glossaryTerms: ['spn-network', 's-box'],
  },
  'aes-subbytes': {
    standards: [{ title: 'NIST FIPS 197 (§5.1.1)', reference: 'Non-linear byte substitution in GF(2^8)' }],
    prerequisites: [],
    related: ['aes-shiftrows', 'aes-mixcolumns', 'aes'],
    glossaryTerms: ['s-box', 'galois-field', 'spn-network'],
  },
  'aes-shiftrows': {
    standards: [{ title: 'NIST FIPS 197 (§5.1.2)', reference: 'Cyclical row-wise diffusion permutation' }],
    prerequisites: ['aes-subbytes'],
    related: ['aes-mixcolumns', 'aes'],
    glossaryTerms: ['spn-network'],
  },
  'aes-mixcolumns': {
    standards: [{ title: 'NIST FIPS 197 (§5.1.3)', reference: 'Column mixing over GF(2^8) polynomial modulus 0x11B' }],
    prerequisites: ['aes-shiftrows'],
    related: ['aes-addroundkey', 'aes'],
    glossaryTerms: ['galois-field', 'spn-network'],
  },
  'aes-addroundkey': {
    standards: [{ title: 'NIST FIPS 197 (§5.1.4)', reference: 'Bitwise XOR of state matrix and 128-bit round key' }],
    prerequisites: ['aes-mixcolumns', 'aes-key-expansion'],
    related: ['aes'],
    glossaryTerms: ['xor-operation', 'spn-network'],
  },
  blowfish: {
    standards: [{ title: 'Bruce Schneier (1993)', reference: 'Fast Software Encryption — 64-bit block Feistel cipher' }],
    prerequisites: ['des-round-function'],
    related: ['des', 'aes'],
    glossaryTerms: ['feistel-network', 's-box', 'xor-operation'],
  },
  'euclidean-algorithm': {
    prerequisites: [],
    related: ['extended-euclidean-algorithm', 'rsa-algorithm'],
    glossaryTerms: ['euclidean-gcd', 'modular-arithmetic'],
  },
  'extended-euclidean-algorithm': {
    prerequisites: ['euclidean-algorithm'],
    related: ['rsa-algorithm', 'chinese-remainder-theorem'],
    glossaryTerms: ['euclidean-gcd', 'modular-arithmetic'],
  },
  'fermats-little-theorem': {
    prerequisites: ['euclidean-algorithm'],
    related: ['eulers-theorem', 'fermat-primality-test'],
    glossaryTerms: ['modular-arithmetic'],
  },
  'eulers-theorem': {
    prerequisites: ['fermats-little-theorem', 'euclidean-algorithm'],
    related: ['rsa-algorithm', 'diffie-hellman'],
    glossaryTerms: ['totient-function', 'modular-arithmetic'],
  },
  'chinese-remainder-theorem': {
    prerequisites: ['extended-euclidean-algorithm'],
    related: ['rsa-algorithm', 'eulers-theorem'],
    glossaryTerms: ['modular-arithmetic'],
  },
  'trial-division-primality': {
    prerequisites: [],
    related: ['fermat-primality-test', 'rsa-algorithm'],
    glossaryTerms: ['primality-testing'],
  },
  'fermat-primality-test': {
    prerequisites: ['fermats-little-theorem', 'trial-division-primality'],
    related: ['rsa-algorithm', 'eulers-theorem'],
    glossaryTerms: ['primality-testing', 'modular-arithmetic'],
  },
  'rsa-algorithm': {
    standards: [{ title: 'RFC 8017 (PKCS #1 v2.2)', reference: 'RSA public-key encryption and modular exponentiation' }],
    prerequisites: ['extended-euclidean-algorithm', 'eulers-theorem'],
    related: ['rsa-signature', 'diffie-hellman', 'pub-key-certificates'],
    glossaryTerms: ['asymmetric-cryptography', 'totient-function', 'modular-arithmetic'],
  },
  'diffie-hellman': {
    standards: [{ title: 'Diffie & Hellman (1976) / RFC 2631', reference: 'Discrete-logarithm key agreement over a cyclic group' }],
    prerequisites: ['fermats-little-theorem'],
    related: ['rsa-algorithm', 'tls-handshake', 'pub-key-public-announcement'],
    glossaryTerms: ['asymmetric-cryptography', 'modular-arithmetic', 'session-key'],
  },
  'sha-1': {
    standards: [{ title: 'NIST FIPS 180-4 (§6.1)', reference: 'SHA-1 160-bit legacy cryptographic hash (collision-broken)' }],
    prerequisites: ['cbc-hash'],
    related: ['sha-256', 'dss'],
    glossaryTerms: ['avalanche-effect', 'collision-resistance', 'merkle-damgard'],
  },
  'sha-256': {
    standards: [{ title: 'NIST FIPS 180-4 (§6.2)', reference: 'SHA-256 256-bit Merkle-Damgard cryptographic hash' }],
    prerequisites: ['sha-1'],
    related: ['sha-512', 'rsa-signature', 'tls-handshake'],
    glossaryTerms: ['avalanche-effect', 'collision-resistance', 'merkle-damgard'],
  },
  'sha-512': {
    standards: [{ title: 'NIST FIPS 180-4 (§6.4)', reference: 'SHA-512 64-bit word compression function' }],
    prerequisites: ['sha-256'],
    related: ['sha-256'],
    glossaryTerms: ['avalanche-effect', 'collision-resistance', 'merkle-damgard'],
  },
  'rsa-signature': {
    standards: [{ title: 'RFC 8017 (§8)', reference: 'RSA signing and verification over message digests' }],
    prerequisites: ['rsa-algorithm', 'sha-256'],
    related: ['dss', 'x509-authentication', 'pgp'],
    glossaryTerms: ['digital-signature', 'asymmetric-cryptography', 'collision-resistance'],
  },
  dss: {
    standards: [{ title: 'NIST FIPS 186-4', reference: 'Digital Signature Standard framework' }],
    prerequisites: ['sha-256'],
    related: ['dsa', 'rsa-signature'],
    glossaryTerms: ['digital-signature', 'collision-resistance'],
  },
  dsa: {
    standards: [{ title: 'NIST FIPS 186-4 (§4)', reference: 'Discrete-logarithm signature generation and verification (r, s)' }],
    prerequisites: ['dss', 'extended-euclidean-algorithm'],
    related: ['diffie-hellman', 'rsa-signature'],
    glossaryTerms: ['digital-signature', 'modular-arithmetic'],
  },
  'x509-authentication': {
    standards: [{ title: 'RFC 5280 / ITU-T X.509', reference: 'Public Key Infrastructure certificates and chain verification' }],
    prerequisites: ['pub-key-certificates', 'rsa-signature'],
    related: ['ssl-handshake', 'tls-handshake'],
    glossaryTerms: ['x509-certificate', 'public-key-infrastructure', 'digital-signature'],
  },
  'ssl-handshake': {
    standards: [{ title: 'RFC 6101 (Historical)', reference: 'SSL 3.0 handshake protocol (deprecated in favor of TLS)' }],
    prerequisites: ['x509-authentication', 'rsa-algorithm'],
    related: ['tls-handshake', 'x509-authentication'],
    glossaryTerms: ['session-key', 'x509-certificate', 'asymmetric-cryptography'],
  },
  'tls-handshake': {
    standards: [{ title: 'RFC 5246 (TLS 1.2) / RFC 8446 (TLS 1.3)', reference: 'Authenticated key exchange and cipher negotiation' }],
    prerequisites: ['diffie-hellman', 'x509-authentication', 'sha-256'],
    related: ['ssl-handshake', 'pgp', 'ctr-mode'],
    glossaryTerms: ['session-key', 'x509-certificate', 'public-key-infrastructure'],
  },
  pgp: {
    standards: [{ title: 'RFC 4880', reference: 'OpenPGP hybrid encryption, compression, and detached signatures' }],
    prerequisites: ['rsa-signature', 'aes', 'sha-256'],
    related: ['tls-handshake', 'pub-key-certificates'],
    glossaryTerms: ['session-key', 'digital-signature', 'asymmetric-cryptography'],
  },
};

export function getAlgorithmReferenceMeta(slug: string, unitId: UnitId): AlgorithmReferenceMeta {
  const unitDefaults = DEFAULT_UNIT_REFERENCES[unitId];
  const override = PER_ALGORITHM_OVERRIDES[slug];
  return {
    standards: override?.standards ?? unitDefaults.standards,
    prerequisites: override?.prerequisites ?? [],
    related: override?.related ?? [],
    glossaryTerms: override?.glossaryTerms ?? unitDefaults.glossaryTerms,
  };
}
