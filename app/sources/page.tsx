import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema } from '@/lib/seo/structuredData';

export const metadata: Metadata = buildPageMetadata({
  title: 'Standards Sources, Editorial Approach & Corrections',
  description:
    'Authoritative NIST FIPS, SP 800-38A, and IETF RFC specifications referenced by CryptLens, alongside teaching distinctions and how to report technical corrections.',
  canonicalPath: '/sources',
});

const PRIMARY_STANDARDS = [
  {
    code: 'NIST SP 800-38A',
    title: 'Recommendation for Block Cipher Modes of Operation',
    coverage: 'Unit 1 — Electronic Codebook (ECB), CBC, CFB, OFB, and CTR modes.',
    unitPath: '/units/unit-1',
  },
  {
    code: 'NIST FIPS 46-3 (Withdrawn)',
    title: 'Data Encryption Standard (DES)',
    coverage: 'Unit 2 — Historical 64-bit Feistel cipher, PC-1/PC-2 key schedule, and 8 S-boxes.',
    unitPath: '/units/unit-2',
  },
  {
    code: 'NIST FIPS 197',
    title: 'Advanced Encryption Standard (AES)',
    coverage: 'Unit 2 — AES-128 Key Expansion, SubBytes, ShiftRows, MixColumns in GF(2^8), and AddRoundKey.',
    unitPath: '/units/unit-2',
  },
  {
    code: 'RFC 8017 & RFC 2631',
    title: 'PKCS #1 v2.2 (RSA) & Diffie-Hellman Key Agreement',
    coverage: 'Unit 3 — RSA key generation, modular exponentiation, and cyclic group key exchange.',
    unitPath: '/units/unit-3',
  },
  {
    code: 'NIST FIPS 180-4 & FIPS 186-4',
    title: 'Secure Hash Standard (SHS) & Digital Signature Standard (DSS)',
    coverage: 'Unit 4 — SHA-1 (historical), SHA-256, SHA-512 compression, RSA signatures, and DSA.',
    unitPath: '/units/unit-4',
  },
  {
    code: 'RFC 5280, RFC 5246 / 8446, RFC 4880',
    title: 'X.509 PKI Profile, TLS Protocols, and OpenPGP',
    coverage: 'Unit 5 — Certificate chains, authenticated handshakes, KDC models, and PGP.',
    unitPath: '/units/unit-5',
  },
];

export default function SourcesPage() {
  return (
    <div className="mx-auto max-w-[920px] px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Sources & Editorial Policy', path: '/sources' },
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
        <span className="font-medium text-[#0f2922] dark:text-zinc-200">
          Sources &amp; Editorial Approach
        </span>
      </nav>

      <article className="mt-4 space-y-10">
        <header className="border-b border-stone-200 pb-8 dark:border-zinc-800">
          <p className="text-xs font-semibold text-[#8a5d19] dark:text-[#d9a452]">
            Primary standards &amp; transparency
          </p>
          <h1
            className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Primary References, Security Notices &amp; Corrections
          </h1>
          <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-zinc-300">
            CryptLens derives its algorithm walkthroughs from publicly standardized NIST publications, IETF RFCs, and established university cryptography curricula.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#0f2922] dark:text-zinc-50">
            Primary Technical Standards Referenced
          </h2>
          <ul className="divide-y divide-stone-200 border-y border-stone-200 dark:divide-zinc-800 dark:border-zinc-800">
            {PRIMARY_STANDARDS.map((item) => (
              <li key={item.code} className="py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#8a5d19] dark:text-[#d9a452]">
                    {item.code}
                  </span>
                  <Link
                    href={item.unitPath}
                    className="text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
                  >
                    Open curriculum unit
                  </Link>
                </div>
                <h3 className="mt-1 text-base font-semibold text-[#0f2922] dark:text-zinc-100">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                  {item.coverage}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#0f2922] dark:text-zinc-50">
            Distinguishing Historical Study from Production Security
          </h2>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            A standard Information Security syllabus covers both foundational algorithms that are cryptographically broken today (such as Caesar, Playfair, Hill, DES, SHA-1, and SSL 3.0) and modern primitives (such as AES, SHA-256/512, and TLS). Every legacy module on CryptLens displays an explicit security warning explaining why it was superseded and what replaced it.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#0f2922] dark:text-zinc-50">
            Reporting Technical Errors &amp; Clarifications
          </h2>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            If you spot an off-by-one indexing detail, a standard citation error, an ambiguous step explanation, or a visual discrepancy in any algorithm module, please document the algorithm slug, input values, and step index when reporting an issue to the CryptLens maintainers. Every reported calculation discrepancy is tested against automated invariants before updating the registry.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-4 border-t border-stone-200 pt-6 dark:border-zinc-800">
          <Link
            href="/methodology"
            className="text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
          >
            Verification methodology
          </Link>
          <Link
            href="/about"
            className="text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
          >
            About CryptLens
          </Link>
          <Link
            href="/algorithms"
            className="text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
          >
            Full algorithm catalog
          </Link>
        </div>
      </article>
    </div>
  );
}
