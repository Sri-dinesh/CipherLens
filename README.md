# CipherLens — Interactive Information Security Algorithm Visualizer

CipherLens is a visualization-first educational platform covering **56 Information Security and Cryptography algorithms and protocols** across **5 university curriculum units**. Every module runs 100% locally in the browser with validated user inputs, deterministic step-by-step execution traces, multiple levels of inspection detail, and local study persistence (`localStorage`).

## Curriculum Coverage (56 Modules)

- **Unit 1 — Introduction to Information Security (16):**
  - *Classical Encryption Techniques (11):* Caesar, Monoalphabetic, Playfair, Hill (2×2 mod 26), Polyalphabetic (Autokey), Vigenère, Vernam, One-Time Pad, Rail Fence, Row Transposition, Product Cipher
  - *Symmetric Cipher Modes (5):* ECB, CBC, CFB, OFB, CTR (using an invertible 32-bit 4-round Feistel cipher)
- **Unit 2 — Block Cipher and Data Encryption Standards (12):**
  - *DES (5):* DES Overview, DES Key Generation (PC-1/PC-2), DES Encryption, DES Decryption, DES Round Function (Feistel / E-table / 8 S-boxes / P-box)
  - *AES (6):* AES-128 Full Encryption, Key Expansion (44 words), SubBytes, ShiftRows, MixColumns in GF(2⁸), AddRoundKey
  - *Other Block Ciphers (1):* Blowfish Algorithm (16-round Feistel + P-array / S-box F)
- **Unit 3 — Number Theory and Public-Key Cryptography (9):**
  - *Number Theory (7):* Euclidean Algorithm, Extended Euclidean Algorithm, Fermat’s Little Theorem, Euler’s Theorem, Chinese Remainder Theorem (CRT), Trial Division Primality Test, Fermat Primality Test (including Carmichael 561 trap)
  - *Public-Key Cryptography (2):* RSA Algorithm (`BigInt` keygen & `modPow`), Diffie-Hellman Key Exchange
- **Unit 4 — Hash Functions and Digital Signatures (9):**
  - *Hash Functions (6):* Simple Hash (XOR-based), Simple Hash (Addition-based), CBC-Based Hash Function, SHA-1, SHA-256, SHA-512 (exact FIPS 180-4 compression)
  - *Digital Signatures (3):* RSA Digital Signature Algorithm, Digital Signature Standard (DSS), Digital Signature Algorithm (DSA)
- **Unit 5 — Key Management, Distribution and Network Security (10):**
  - *Key Distribution (6):* Symmetric Key Distribution via Symmetric Encryption (KDC), Symmetric Key Distribution via Asymmetric Encryption, Public Announcement, Publicly Available Directory, Public-Key Authority, Public-Key Certificates
  - *Certificates and Network Security (3):* X.509 Certificate Authentication Protocol, SSL Handshake Protocol, TLS Handshake Protocol
  - *Email Security (1):* Pretty Good Privacy (PGP) Algorithm

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Testing & Verification

```bash
# Run deterministic algorithm & local persistence unit tests
npm test

# Lint and production build (statically builds all 56 algorithm routes)
npm run lint
npm run build
```

## Architecture Overview

- `lib/algorithms/types.ts`: Deterministic `ExecutionStep`, `ExecutionOutput`, `AlgorithmSpec`, and typed `VisualPayload` discriminated union.
- `lib/algorithms/crypto-primitives.ts`, `sha-primitives.ts`, `number-helpers.ts`: Exact FIPS 46-3 DES, FIPS 197 AES-128, FIPS 180-4 SHA-1/SHA-256/SHA-512, Blowfish, and `BigInt` modular arithmetic primitives.
- `lib/algorithms/unit1-*.ts` ... `unit5-protocols.ts`: Pure computation and input validation for all 56 modules.
- `lib/algorithms/registry.ts`: Canonical ordered registry (`ALL_ALGORITHMS`, `CURRICULUM_UNITS`).
- `components/visualizer/`: `AlgorithmWorkspace`, `PlaybackBar`, `StateInspector`, and lazy-loaded specialized renderers (`CipherGridRenderer`, `BlockModeRenderer`, `FeistelDesRenderer`, `AesStateRenderer`, `NumberTheoryRenderer`, `HashPipelineRenderer`, `SignatureFlowRenderer`, `ProtocolSequenceRenderer`).
- `lib/storage.ts` & `components/providers/LearningProvider.tsx`: Versioned `localStorage` persistence for theme, bookmarks, recently viewed modules, completion markers, notes, custom inputs, and playback preferences.

## Adding a New Algorithm

1. Define an `AlgorithmSpec` object matching `lib/algorithms/types.ts` (validation, presets, optional `generateExample`, `execute` producing deterministic `ExecutionStep[]` mapped to one of the 8 `VisualPayload` types, and concise supporting reference).
2. Append it to the appropriate unit file and ensure `registry.ts` includes it in `ALL_ALGORITHMS`.
3. Add a unit test verifying its validation, preset execution, and cryptographic/mathematical invariants in `lib/algorithms/__tests__/algorithms.test.ts`.
