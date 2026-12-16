import { AlgorithmSpec, UnitId } from './types';
import { UNIT1_CLASSICAL_ALGORITHMS } from './unit1-classical';
import { UNIT1_MODE_ALGORITHMS } from './unit1-modes';
import { UNIT2_AES_ALGORITHMS } from './unit2-aes';
import { UNIT2_DES_AND_OTHER_ALGORITHMS } from './unit2-des';
import { UNIT3_ALGORITHMS } from './unit3-number-theory';
import { UNIT4_ALGORITHMS } from './unit4-hash-signatures';
import { UNIT5_ALGORITHMS } from './unit5-protocols';

export interface UnitDefinition {
  id: UnitId;
  shortTitle: string;
  title: string;
  summary: string;
  categories: string[];
}

export const CURRICULUM_UNITS: UnitDefinition[] = [
  {
    id: 'unit-1',
    shortTitle: 'Unit 1',
    title: 'Unit 1: Introduction to Information Security',
    summary: 'Classical substitution/transposition ciphers and symmetric block cipher modes of operation.',
    categories: ['Classical Encryption Techniques', 'Symmetric Cipher Modes'],
  },
  {
    id: 'unit-2',
    shortTitle: 'Unit 2',
    title: 'Unit 2: Block Cipher and Data Encryption Standards',
    summary: 'Feistel architecture in DES and Blowfish alongside the SPN state transformations of AES.',
    categories: ['DES', 'AES', 'Other Block Ciphers'],
  },
  {
    id: 'unit-3',
    shortTitle: 'Unit 3',
    title: 'Unit 3: Number Theory and Public-Key Cryptography',
    summary: 'Modular arithmetic theorems, primality tests, RSA encryption, and Diffie-Hellman key agreement.',
    categories: ['Number Theory', 'Public-Key Cryptography'],
  },
  {
    id: 'unit-4',
    shortTitle: 'Unit 4',
    title: 'Unit 4: Hash Functions and Digital Signatures',
    summary: 'Compression hash designs, SHA-1/256/512 pipelines, and RSA/DSS/DSA digital signatures.',
    categories: ['Hash Functions', 'Digital Signatures'],
  },
  {
    id: 'unit-5',
    shortTitle: 'Unit 5',
    title: 'Unit 5: Key Management, Distribution and Network Security',
    summary: 'KDC and public-key distribution models, X.509 authentication, SSL/TLS handshakes, and PGP.',
    categories: ['Key Distribution', 'Certificates and Network Security', 'Email Security'],
  },
];

// Combine and sort each unit cleanly so order matches the syllabus 1-to-1
const UNIT2_SORTED = [...UNIT2_DES_AND_OTHER_ALGORITHMS, ...UNIT2_AES_ALGORITHMS].sort((a, b) => {
  const catOrder = ['DES', 'AES', 'Other Block Ciphers'];
  const ca = catOrder.indexOf(a.category);
  const cb = catOrder.indexOf(b.category);
  if (ca !== cb) return ca - cb;
  return a.order - b.order;
});

export const ALL_ALGORITHMS: AlgorithmSpec[] = [
  ...UNIT1_CLASSICAL_ALGORITHMS,
  ...UNIT1_MODE_ALGORITHMS,
  ...UNIT2_SORTED,
  ...UNIT3_ALGORITHMS,
  ...UNIT4_ALGORITHMS,
  ...UNIT5_ALGORITHMS,
];

const BY_SLUG = new Map<string, AlgorithmSpec>(ALL_ALGORITHMS.map((a) => [a.slug, a]));

export function getAlgorithmBySlug(slug: string): AlgorithmSpec | undefined {
  return BY_SLUG.get(slug);
}

export function getAlgorithmsByUnit(unitId: UnitId): AlgorithmSpec[] {
  return ALL_ALGORITHMS.filter((a) => a.unitId === unitId);
}

export function getAdjacentAlgorithms(slug: string): {
  prev: AlgorithmSpec | null;
  next: AlgorithmSpec | null;
} {
  const idx = ALL_ALGORITHMS.findIndex((a) => a.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ALL_ALGORITHMS[idx - 1] : null,
    next: idx < ALL_ALGORITHMS.length - 1 ? ALL_ALGORITHMS[idx + 1] : null,
  };
}
