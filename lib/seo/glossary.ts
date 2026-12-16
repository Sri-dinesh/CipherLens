export interface GlossaryEntry {
  id: string;
  term: string;
  shortDefinition: string;
  details: string;
  unitId: 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5';
  relatedAlgorithms: string[];
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'substitution-cipher',
    term: 'Substitution Cipher',
    shortDefinition: 'A classical cipher method that replaces plaintext letters or groups of letters with other symbols according to a key.',
    details:
      'Monoalphabetic substitutions preserve single-letter frequencies and fall quickly to frequency analysis, while polyalphabetic ciphers like Vigenère vary the substitution across key positions.',
    unitId: 'unit-1',
    relatedAlgorithms: ['caesar-cipher', 'monoalphabetic-cipher', 'playfair-cipher', 'vigenere-cipher'],
  },
  {
    id: 'transposition-cipher',
    term: 'Transposition Cipher',
    shortDefinition: 'An encryption technique that keeps the original symbols unchanged while rearranging their positions.',
    details:
      'Unlike substitution ciphers, transposition alters positional order rather than symbol identity. Modern block ciphers combine substitution and transposition (confusion and diffusion) across multiple rounds.',
    unitId: 'unit-1',
    relatedAlgorithms: ['rail-fence-cipher', 'row-transposition-cipher', 'product-cipher'],
  },
  {
    id: 'block-cipher-mode',
    term: 'Block Cipher Mode of Operation',
    shortDefinition: 'A procedure that enables a fixed-width block cipher such as AES or DES to encrypt messages longer than one block securely.',
    details:
      'Modes such as CBC, CFB, OFB, and CTR add initialization vectors or nonces so identical plaintext blocks produce distinct ciphertext blocks across a message.',
    unitId: 'unit-1',
    relatedAlgorithms: ['ecb-mode', 'cbc-mode', 'cfb-mode', 'ofb-mode', 'ctr-mode'],
  },
  {
    id: 'initialization-vector',
    term: 'Initialization Vector (IV) / Nonce',
    shortDefinition: 'A random or unique starting value combined with the first block or counter so repeated plaintexts do not encrypt identically.',
    details:
      'An IV must be unpredictable in CBC and CFB modes, and a nonce must never be reused under the same key in CTR or OFB stream modes.',
    unitId: 'unit-1',
    relatedAlgorithms: ['cbc-mode', 'cfb-mode', 'ofb-mode', 'ctr-mode'],
  },
  {
    id: 'xor-operation',
    term: 'Bitwise XOR (⊕)',
    shortDefinition: 'Addition modulo 2 on individual bits, returning 1 when two bits differ and 0 when they match.',
    details:
      'XOR is central to stream ciphers, block cipher modes, Feistel networks, and AES AddRoundKey because applying the same mask twice cancels out cleanly: (A ⊕ K) ⊕ K = A.',
    unitId: 'unit-1',
    relatedAlgorithms: ['vernam-cipher', 'one-time-pad', 'aes-addroundkey', 'ctr-mode'],
  },
  {
    id: 'feistel-network',
    term: 'Feistel Network',
    shortDefinition: 'A symmetric cipher structure that splits each block into left and right halves and updates one half per round using a round function.',
    details:
      'Because only half the block changes per round using a key-dependent F-function, decryption uses the exact same circuit in reverse subkey order without requiring F to be mathematically invertible.',
    unitId: 'unit-2',
    relatedAlgorithms: ['des', 'des-round-function', 'des-decryption', 'blowfish'],
  },
  {
    id: 'spn-network',
    term: 'Substitution–Permutation Network (SPN)',
    shortDefinition: 'A block cipher architecture that applies invertible substitution layers (S-boxes) and linear diffusion layers across every bit of the state per round.',
    details:
      'AES uses an SPN design with SubBytes for non-linearity, ShiftRows and MixColumns for diffusion, and AddRoundKey for key mixing.',
    unitId: 'unit-2',
    relatedAlgorithms: ['aes', 'aes-subbytes', 'aes-shiftrows', 'aes-mixcolumns', 'product-cipher'],
  },
  {
    id: 's-box',
    term: 'Substitution Box (S-Box)',
    shortDefinition: 'A non-linear lookup table that replaces fixed bit patterns with different outputs to provide Shannon confusion.',
    details:
      'DES maps 6-bit slices through eight distinct S-boxes into 4-bit outputs; AES derives its single 16×16 S-box algebraically from multiplicative inverses in GF(2^8) followed by an affine map.',
    unitId: 'unit-2',
    relatedAlgorithms: ['des-round-function', 'aes-subbytes', 'blowfish'],
  },
  {
    id: 'galois-field',
    term: 'Finite Field GF(2^8)',
    shortDefinition: 'An algebraic field of 256 byte elements where addition is XOR and multiplication reduces modulo an irreducible polynomial.',
    details:
      'AES treats each byte as a degree-7 polynomial modulo x^8 + x^4 + x^3 + x + 1 (0x11B) during SubBytes inversion and MixColumns matrix multiplication.',
    unitId: 'unit-2',
    relatedAlgorithms: ['aes-mixcolumns', 'aes-subbytes', 'aes'],
  },
  {
    id: 'modular-arithmetic',
    term: 'Modular Arithmetic',
    shortDefinition: 'Integer arithmetic performed over remainders modulo a positive integer n.',
    details:
      'Modular exponentiation and modular multiplicative inverses underpin classical Hill matrices as well as modern public-key primitives such as RSA, Diffie-Hellman, and DSA.',
    unitId: 'unit-3',
    relatedAlgorithms: ['caesar-cipher', 'hill-cipher', 'euclidean-algorithm', 'extended-euclidean-algorithm', 'rsa-algorithm'],
  },
  {
    id: 'euclidean-gcd',
    term: 'Greatest Common Divisor (GCD) & Extended Euclid',
    shortDefinition: 'The largest integer dividing two numbers, computed via repeated remainders to also find modular inverses.',
    details:
      'Extended Euclidean back-substitution finds integers x and y satisfying ax + by = gcd(a, b), which directly computes RSA private key d ≡ e^(-1) mod φ(n).',
    unitId: 'unit-3',
    relatedAlgorithms: ['euclidean-algorithm', 'extended-euclidean-algorithm', 'rsa-algorithm'],
  },
  {
    id: 'totient-function',
    term: "Euler's Totient Function φ(n)",
    shortDefinition: 'The count of integers in 1..n that are coprime to n.',
    details:
      'For an RSA modulus n = p × q with distinct primes p and q, φ(n) = (p - 1)(q - 1). Euler’s theorem ensures m^(ed) ≡ m mod n whenever ed ≡ 1 mod φ(n).',
    unitId: 'unit-3',
    relatedAlgorithms: ['eulers-theorem', 'fermats-little-theorem', 'rsa-algorithm'],
  },
  {
    id: 'primality-testing',
    term: 'Primality Testing',
    shortDefinition: 'Determining whether an integer is prime or composite using deterministic divisors or probabilistic modular exponentiation.',
    details:
      'Trial division tests factors up to √n, while Fermat primality checks a^(n-1) ≡ 1 mod n and reveals why Carmichael numbers such as 561 fool naive Fermat tests.',
    unitId: 'unit-3',
    relatedAlgorithms: ['trial-division-primality', 'fermat-primality-test', 'rsa-algorithm'],
  },
  {
    id: 'asymmetric-cryptography',
    term: 'Public-Key (Asymmetric) Cryptography',
    shortDefinition: 'Cryptographic systems using mathematically linked public and private keys instead of a single shared secret.',
    details:
      'Public keys can be distributed openly to encrypt messages or verify signatures, while private keys remain secret to decrypt or generate signatures.',
    unitId: 'unit-3',
    relatedAlgorithms: ['rsa-algorithm', 'diffie-hellman', 'rsa-signature', 'pgp'],
  },
  {
    id: 'avalanche-effect',
    term: 'Avalanche Effect',
    shortDefinition: 'The property where flipping a single input bit causes roughly half of the output bits of a cipher or hash digest to flip.',
    details:
      'Strong cryptographic hash functions like SHA-256 and block ciphers like AES exhibit strong avalanche behavior across compression or cipher rounds.',
    unitId: 'unit-4',
    relatedAlgorithms: ['sha-256', 'sha-512', 'aes'],
  },
  {
    id: 'collision-resistance',
    term: 'Collision Resistance',
    shortDefinition: 'Infeasibility of finding two distinct inputs that hash to the same fixed-length digest.',
    details:
      'Cryptographic protocols rely on collision-resistant digests such as SHA-256 and SHA-512; older digests such as SHA-1 have practical collision attacks and are deprecated.',
    unitId: 'unit-4',
    relatedAlgorithms: ['sha-1', 'sha-256', 'sha-512', 'rsa-signature'],
  },
  {
    id: 'merkle-damgard',
    term: 'Merkle–Damgård Construction',
    shortDefinition: 'An iterative hash structure that pads a message into fixed blocks and feeds each block with the previous chaining state into a compression function.',
    details:
      'SHA-1, SHA-256, and SHA-512 use Merkle–Damgård padding with a 1-bit marker, zero padding, and big-endian message length encoding.',
    unitId: 'unit-4',
    relatedAlgorithms: ['cbc-hash', 'sha-1', 'sha-256', 'sha-512'],
  },
  {
    id: 'digital-signature',
    term: 'Digital Signature',
    shortDefinition: 'A cryptographic tag produced with a signer’s private key over a message digest, verifiable by anyone holding the public key.',
    details:
      'Digital signatures verify authenticity, integrity, and non-repudiation across software updates, certificates, and authenticated handshakes.',
    unitId: 'unit-4',
    relatedAlgorithms: ['rsa-signature', 'dss', 'dsa'],
  },
  {
    id: 'key-distribution-center',
    term: 'Key Distribution Center (KDC)',
    shortDefinition: 'A trusted central authority that shares long-term master keys with participants and issues short-lived session keys.',
    details:
      'Symmetric KDC protocols reduce pairwise secret management from O(n²) keys to O(n) master keys while protecting requests with nonces against replay.',
    unitId: 'unit-5',
    relatedAlgorithms: ['sym-key-dist-sym', 'sym-key-dist-asym'],
  },
  {
    id: 'x509-certificate',
    term: 'X.509 Public-Key Certificate',
    shortDefinition: 'A structured document binding a subject identity to a public key and signed by a trusted Certificate Authority (CA).',
    details:
      'Browsers and TLS clients verify X.509 certificate chains, validity windows, and revocation status before trusting a server public key.',
    unitId: 'unit-5',
    relatedAlgorithms: ['pub-key-certificates', 'x509-authentication', 'tls-handshake'],
  },
  {
    id: 'public-key-infrastructure',
    term: 'Public Key Infrastructure (PKI)',
    shortDefinition: 'The policies, Certificate Authorities, certificates, and verification protocols that establish trust in public keys at internet scale.',
    details:
      'PKI solves the man-in-the-middle impersonation problem inherent in unauthenticated public-key announcements.',
    unitId: 'unit-5',
    relatedAlgorithms: ['pub-key-public-announcement', 'pub-key-authority', 'pub-key-certificates', 'x509-authentication'],
  },
  {
    id: 'session-key',
    term: 'Session Key',
    shortDefinition: 'An ephemeral symmetric key negotiated or encrypted for a single communication session and discarded afterward.',
    details:
      'Protocols such as TLS and PGP combine asymmetric key agreement or wrapping with fast symmetric encryption (such as AES) using a fresh session key.',
    unitId: 'unit-5',
    relatedAlgorithms: ['diffie-hellman', 'ssl-handshake', 'tls-handshake', 'pgp'],
  },
  {
    id: 'frequency-analysis',
    term: 'Frequency Analysis',
    shortDefinition: 'Cryptanalysis exploiting predictable letter or digraph frequency distributions in natural-language plaintexts.',
    details:
      'Monoalphabetic substitutions preserve exact letter frequency profiles (E, T, A, O, I, N in English), enabling key recovery without brute force.',
    unitId: 'unit-1',
    relatedAlgorithms: ['caesar-cipher', 'monoalphabetic-cipher', 'playfair-cipher', 'vigenere-cipher'],
  },
];

const GLOSSARY_BY_ID = new Map(GLOSSARY_ENTRIES.map((g) => [g.id, g]));

export function getGlossaryById(id: string): GlossaryEntry | undefined {
  return GLOSSARY_BY_ID.get(id);
}
