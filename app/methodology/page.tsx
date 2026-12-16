import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema } from '@/lib/seo/structuredData';

export const metadata: Metadata = buildPageMetadata({
  title: 'Visualization & Verification Methodology',
  description:
    'How CryptLens computes deterministic step-by-step traces using BigInt modular arithmetic, FIPS 46-3 DES, FIPS 197 AES-128, and FIPS 180-4 SHA primitives.',
  canonicalPath: '/methodology',
});

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-[920px] px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Methodology', path: '/methodology' },
        ])}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400"
      >
        <Link href="/" className="hover:text-[#0f3d33] dark:hover:text-[#d9a452]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#0f2922] dark:text-zinc-200">Methodology</span>
      </nav>

      <article className="mt-4 space-y-10">
        <header className="border-b border-stone-200 pb-8 dark:border-zinc-800">
          <p className="text-xs font-semibold text-[#8a5d19] dark:text-[#d9a452]">
            Correctness &amp; trace architecture
          </p>
          <h1
            className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            How every CryptLens step trace is computed and verified.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-zinc-300">
            Nothing shown on stage is a pre-recorded animation. Every time you edit plaintext, keys, moduli, or protocol parameters, CryptLens validates inputs and generates a fresh deterministic array of execution steps directly from mathematical primitives.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#0f2922] dark:text-zinc-50">
            1. Deterministic Execution Steps
          </h2>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            Each algorithm module exposes explicit input validation and an <code className="font-mono text-xs">execute(inputs)</code> pipeline returning typed <code className="font-mono text-xs">ExecutionStep[]</code> records. Every step pairs a plain-language explanation, active pseudocode line numbers, before/after state maps, and structured visual payload data so forward scrubbing, rewinding, and instant jumps always remain exact.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#0f2922] dark:text-zinc-50">
            2. Standard Cryptographic Test Vectors
          </h2>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            Core symmetric and hash primitives follow canonical published specifications:
          </p>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            <li>
              <strong>AES-128 &amp; Round Transforms (NIST FIPS 197):</strong> Byte substitution uses the multiplicative inverse in GF(2^8) modulo <code className="font-mono text-xs">0x11B</code> plus affine transform; MixColumns multiplies state columns over GF(2^8).
            </li>
            <li>
              <strong>DES (NIST FIPS 46-3):</strong> Full 64-bit initial/final permutations, PC-1/PC-2 key schedule shifts, E-expansion, all eight S-boxes (S1–S8), and 32-bit P-box permutation.
            </li>
            <li>
              <strong>SHA-1, SHA-256, SHA-512 (NIST FIPS 180-4):</strong> Complete Merkle–Damgård padding, message schedule expansion, bit rotations/shifts, and chaining addition verified against standard test digests such as <code className="font-mono text-xs">&quot;abc&quot;</code>.
            </li>
            <li>
              <strong>Number Theory &amp; Public-Key Math:</strong> Arbitrary-precision <code className="font-mono text-xs">BigInt</code> modular exponentiation, Extended Euclidean inverses, Chinese Remainder Theorem reconstruction, and RSA/DSA round-trip invariants.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#0f2922] dark:text-zinc-50">
            3. Intentional Pedagogical Scaling
          </h2>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            Where full production parameter sizes would obscure visual learning—for example 2048-bit RSA keys or multi-hundred-byte block traces—CryptLens scales operands to inspectable sizes (such as two-digit primes in RSA/Diffie–Hellman or an invertible 32-bit 4-round Feistel block cipher across ECB, CBC, CFB, OFB, and CTR modes) while preserving every mathematical property and chaining equation.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-4 border-t border-stone-200 pt-6 dark:border-zinc-800">
          <Link
            href="/sources"
            className="text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
          >
            Primary NIST &amp; RFC references
          </Link>
          <Link
            href="/glossary"
            className="text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
          >
            Cryptography glossary
          </Link>
          <Link
            href="/algorithms"
            className="text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
          >
            Browse all 56 modules
          </Link>
        </div>
      </article>
    </div>
  );
}
