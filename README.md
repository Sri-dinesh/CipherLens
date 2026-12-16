# CryptLens — Interactive Information Security Algorithm Visualizer

CryptLens is a visualization-first educational platform covering **56 Information Security and Cryptography algorithms and protocols** across **5 university curriculum units**. Every module runs 100% locally in the browser with validated user inputs, deterministic step-by-step execution traces, multiple levels of inspection detail, and local study persistence (`localStorage`).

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
# Run algorithm, landing observatory, and SEO/discovery test suites
npm test

# Lint and production build (statically generates all unit, guide, and 56 algorithm routes)
npm run lint
npm run build
```

## SEO, Discovery & Environment Configuration

CryptLens serves canonical URLs anchored to `https://cryptlens.vercel.app` (`lib/seo/siteConfig.ts`). All 67 indexable routes (homepage, catalog, 5 unit hubs, all 56 algorithm visualizers, glossary, methodology, sources, and about) output `index, follow` metadata, `<link rel="canonical">`, Schema.org JSON-LD, OpenGraph/Twitter social cards, and Google Search Console verification metadata (`IxhpEchCtN13IET3Rco_2tzGFES6y4ta28iAQgLYIxU`). Preview/staging branches marked with `VERCEL_ENV=preview` or `NEXT_PUBLIC_APP_ENV=preview` emit `noindex` and `Disallow: /` so staging URLs never compete with production.

### Environment Variables

See `.env.example`:

- `NEXT_PUBLIC_SITE_URL`: Canonical origin (defaults to `https://cryptlens.vercel.app`).
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`: Overrides default Google Search Console token if rotated.
- `NEXT_PUBLIC_BING_SITE_VERIFICATION`: Optional Bing Webmaster Tools verification token.
- `INDEXNOW_KEY` and `INDEXNOW_ADMIN_SECRET`: Optional credentials for manual post-deploy submissions via `POST /api/indexnow` (never called automatically on build or page load).

### Search Discovery Routes

- `/sitemap.xml`: All 67 canonical indexable URLs (homepage, catalog, 5 unit pages, 56 algorithm labs, glossary, methodology, sources, about).
- `/robots.txt`: `Allow: /` with explicit `Sitemap: https://cryptlens.vercel.app/sitemap.xml`.
- `/feed.xml`: Valid RSS 2.0 feed covering every page, unit hub, and all 56 algorithm labs.
- `/llms.txt` & `/llms-full.txt`: Registry-derived Markdown directory and full educational reference across all 56 algorithms and glossary terms.
- `/opengraph-image`, `/algorithms/[slug]/opengraph-image`, `/icon`, `/apple-icon`, `/manifest.webmanifest`: Generated social cards, icons, and Web App Manifest.

### Search Engine Submission (Owner Actions After Deploy)

1. Verify `https://cryptlens.vercel.app/` in **Google Search Console** using the embedded HTML verification meta tag and submit `https://cryptlens.vercel.app/sitemap.xml` and `https://cryptlens.vercel.app/feed.xml`.
2. Verify in **Bing Webmaster Tools** (or import directly from Google Search Console) and submit `https://cryptlens.vercel.app/sitemap.xml`.
3. Optionally configure `INDEXNOW_KEY` + `INDEXNOW_ADMIN_SECRET` in production and host `<INDEXNOW_KEY>.txt` under `public/` before calling `POST /api/indexnow` manually after releases.

## Maintaining Content & Ethical Growth

### Adding Algorithms or Editorial Pages

1. Define an `AlgorithmSpec` object matching `lib/algorithms/types.ts` and register it in `lib/algorithms/registry.ts`.
2. Add primary NIST/RFC references, prerequisites, and glossary links in `lib/seo/standards.ts` (and new glossary entries in `lib/seo/glossary.ts` when needed).
3. Update `EDITORIAL_DATES.curriculumVerified` in `lib/seo/siteConfig.ts` only when substantial content changes—never generate automated build-time `lastmod` stamps across unchanged pages.
4. Add unit tests in `lib/algorithms/__tests__/algorithms.test.ts` and verify `npm test`, `npm run lint`, and `npm run build`.

### Post-Deploy Validation Checklist

- Verify `200 OK` on `/`, `/algorithms`, `/units/unit-1`..`/units/unit-5`, `/algorithms/caesar-cipher`, `/glossary`, `/about`, `/methodology`, `/sources`, `/sitemap.xml`, `/robots.txt`, `/feed.xml`, `/llms.txt`, and `/llms-full.txt`, plus `404` on `/algorithms/non-existent`.
- Confirm raw initial HTML (with JavaScript disabled or via `curl`) contains `<meta name="google-site-verification" content="IxhpEchCtN13IET3Rco_2tzGFES6y4ta28iAQgLYIxU" />`, unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, single `<h1>`, worked examples, and JSON-LD `<script type="application/ld+json">`.
- Validate Schema.org JSON-LD in Schema Markup Validator / Google Rich Results Test and preview OpenGraph cards.
- Check Core Web Vitals (LCP, INP, CLS) in Lighthouse / PageSpeed Insights across desktop and mobile (`320px`–`390px`).
- Share legitimately with university CS/InfoSec educators, teaching assistants, and course resource lists; maintain accurate test vectors and act promptly on technical corrections.
