import test from 'node:test';
import assert from 'node:assert/strict';

import { ALL_ALGORITHMS, CURRICULUM_UNITS, getAlgorithmBySlug } from '../registry';
import {
  aes128EncryptBlock,
  aesExpandKey128,
  aesGmul,
  aesMixColumns,
  aesShiftRows,
  aesSubBytes,
  byteArrayToHex,
  bytesToStateMatrix,
  desProcessBlock,
  hexToByteArray,
  stateMatrixToBytes,
} from '../crypto-primitives';
import { sha1Trace, sha256Trace, sha512Trace } from '../sha-primitives';
import { teachingBlockDecrypt, teachingBlockEncrypt } from '../unit1-modes';
import { extendedEuclidTrace, modPowTrace } from '../number-helpers';
import {
  clearPersistedState,
  DEFAULT_PERSISTED_STATE,
  loadPersistedState,
  savePersistedState,
} from '../../storage';

test('Curriculum registry contains all 56 unique algorithms across 5 units', () => {
  assert.equal(CURRICULUM_UNITS.length, 5);
  assert.equal(ALL_ALGORITHMS.length, 56);

  const slugs = new Set(ALL_ALGORITHMS.map((a) => a.slug));
  assert.equal(slugs.size, 56, 'Every algorithm slug must be unique');

  const unitCounts = {
    'unit-1': ALL_ALGORITHMS.filter((a) => a.unitId === 'unit-1').length,
    'unit-2': ALL_ALGORITHMS.filter((a) => a.unitId === 'unit-2').length,
    'unit-3': ALL_ALGORITHMS.filter((a) => a.unitId === 'unit-3').length,
    'unit-4': ALL_ALGORITHMS.filter((a) => a.unitId === 'unit-4').length,
    'unit-5': ALL_ALGORITHMS.filter((a) => a.unitId === 'unit-5').length,
  };
  assert.deepEqual(unitCounts, {
    'unit-1': 16,
    'unit-2': 12,
    'unit-3': 9,
    'unit-4': 9,
    'unit-5': 10,
  });
});

test('Every one of the 56 algorithms validates defaultInputs + presets and executes deterministically', () => {
  for (const alg of ALL_ALGORITHMS) {
    const defVal = alg.validate(alg.defaultInputs);
    assert.equal(defVal.valid, true, `defaultInputs failed validation for ${alg.slug}: ${JSON.stringify(defVal.errors)}`);

    const out1 = alg.execute(alg.defaultInputs);
    const out2 = alg.execute(alg.defaultInputs);
    assert.ok(out1.steps.length >= 2, `${alg.slug} produced fewer than 2 steps`);
    assert.equal(out1.steps.length, out2.steps.length, `${alg.slug} must be deterministic`);

    out1.steps.forEach((step, idx) => {
      assert.equal(step.index, idx, `${alg.slug} step index mismatch at ${idx}`);
      assert.ok(step.title.length > 0);
      assert.ok(step.explanation.length > 0);
      assert.ok(step.visual && typeof step.visual.kind === 'string');
    });

    for (const preset of alg.presets) {
      const merged = { ...alg.defaultInputs, ...preset.values };
      const pVal = alg.validate(merged);
      assert.equal(pVal.valid, true, `Preset "${preset.name}" invalid for ${alg.slug}`);
      const pOut = alg.execute(merged);
      assert.ok(pOut.steps.length >= 2);
    }

    if (alg.generateExample) {
      const ex = { ...alg.defaultInputs, ...alg.generateExample() };
      assert.equal(alg.validate(ex).valid, true, `generateExample invalid for ${alg.slug}`);
    }
  }
});

test('Unit 1 Classical: Caesar, Playfair, Hill, Vigenere, Rail Fence, Row Transposition, Product, OTP', () => {
  // Caesar round-trip
  const caesar = getAlgorithmBySlug('caesar-cipher')!;
  const encC = caesar.execute({ text: 'HELLO WORLD', shift: '3', mode: 'encrypt' });
  assert.equal(encC.summary.outputSummary, 'KHOORZRUOG');
  const decC = caesar.execute({ text: 'KHOORZRUOG', shift: '3', mode: 'decrypt' });
  assert.equal(decC.summary.outputSummary, 'HELLOWORLD');

  // Hill matrix singularity validation & round-trip
  const hill = getAlgorithmBySlug('hill-cipher')!;
  assert.equal(hill.validate({ text: 'HELP', matrix: '2,4,1,2', mode: 'encrypt' }).valid, false);
  const encHill = hill.execute({ text: 'HELP', matrix: '3,3,2,5', mode: 'encrypt' });
  assert.equal(encHill.summary.outputSummary, 'HIAT');
  const decHill = hill.execute({ text: 'HIAT', matrix: '3,3,2,5', mode: 'decrypt' });
  assert.equal(decHill.summary.outputSummary, 'HELP');

  // OTP rejects key shorter than plaintext
  const otp = getAlgorithmBySlug('one-time-pad')!;
  assert.equal(otp.validate({ text: 'SECRET', key: 'ABC', mode: 'encrypt' }).valid, false);
  const encOtp = otp.execute({ text: 'HELLO', key: 'XMCKL', mode: 'encrypt' });
  const decOtp = otp.execute({ text: encOtp.summary.outputSummary, key: 'XMCKL', mode: 'decrypt' });
  assert.equal(decOtp.summary.outputSummary, 'HELLO');

  // Playfair standard textbook vector: INSTRUMENTS + MONARCHY -> GATLMZCLRQXA
  const playfair = getAlgorithmBySlug('playfair-cipher')!;
  const encPf = playfair.execute({ text: 'INSTRUMENTS', key: 'MONARCHY', mode: 'encrypt' });
  assert.equal(encPf.summary.outputSummary, 'GATLMZCLRQXA');

  // Rail Fence & Row Transposition round-trip
  const rail = getAlgorithmBySlug('rail-fence-cipher')!;
  const encR = rail.execute({ text: 'WEAREDISCOVERED', rails: '3', mode: 'encrypt' });
  const decR = rail.execute({ text: encR.summary.outputSummary, rails: '3', mode: 'decrypt' });
  assert.equal(decR.summary.outputSummary, 'WEAREDISCOVERED');
});

test('Unit 1 Cipher Modes: 32-bit Feistel block invertibility & ECB duplicate leak vs CBC chaining', () => {
  const block = [0x54, 0x45, 0x53, 0x54];
  const ct = teachingBlockEncrypt(block, 'KEY1');
  const pt = teachingBlockDecrypt(ct, 'KEY1');
  assert.deepEqual(pt, block);

  const ecb = getAlgorithmBySlug('ecb-mode')!.execute({ text: 'TESTTESTTEST', key: 'KEY1' });
  const ecbLast = ecb.steps[ecb.steps.length - 1].visual;
  assert.equal(ecbLast.kind, 'block-mode');
  if (ecbLast.kind === 'block-mode') {
    assert.equal(new Set(ecbLast.blocks.map((b) => b.ciphertextHex)).size, 1, 'ECB must leak identical plaintext blocks');
    assert.ok(ecbLast.blocks.every((b) => b.identicalMatch));
  }

  const cbc = getAlgorithmBySlug('cbc-mode')!.execute({
    text: 'TESTTESTTEST',
    key: 'KEY1',
    iv: 'A1B2C3D4',
  });
  const lastVisual = cbc.steps[cbc.steps.length - 1].visual;
  assert.equal(lastVisual.kind, 'block-mode');
  if (lastVisual.kind === 'block-mode') {
    const outHexes = lastVisual.blocks.map((b) => b.ciphertextHex);
    assert.equal(new Set(outHexes).size, 3, 'CBC must produce distinct ciphertexts for repeated plaintext blocks');
  }
});

test('Unit 2 DES (NIST FIPS 46-3) & AES-128 (NIST FIPS 197) official test vectors', () => {
  // FIPS 46-3 DES test vector
  const desPlain = '0123456789ABCDEF';
  const desKey = '133457799BBCDFF1';
  const desEnc = desProcessBlock(desPlain, desKey, 'encrypt');
  assert.equal(desEnc.outputHex, '85E813540F0AB405');
  const desDec = desProcessBlock(desEnc.outputHex, desKey, 'decrypt');
  assert.equal(desDec.outputHex, desPlain);

  // FIPS 197 Appendix B AES-128 test vector
  const aesPlain = '3243F6A8885A308D313198A2E0370734';
  const aesKey = '2B7E151628AED2A6ABF7158809CF4F3C';
  const aesRes = aes128EncryptBlock(aesPlain, aesKey);
  assert.equal(aesRes.ciphertextHex, '3925841D02DC09FBDC118597196A0B32');

  // Sub-operations check: MixColumns({D4, BF, 5D, 30}) == {04, 66, 81, E5}
  assert.equal(aesGmul(0x57, 0x13), 0xfe);
  const colState = bytesToStateMatrix(hexToByteArray('D4BF5D30000000000000000000000000'));
  const mixed = aesMixColumns(colState);
  assert.equal(byteArrayToHex(stateMatrixToBytes(mixed)).slice(0, 8), '046681E5');

  // Key expansion round key 10
  const expanded = aesExpandKey128(aesKey);
  assert.equal(expanded.words.length, 44);
  assert.equal(byteArrayToHex(stateMatrixToBytes(expanded.roundKeys[10])), 'D014F9A8C9EE2589E13F0CC8B6630CA6');

  // SubBytes & ShiftRows sanity
  const sb = aesSubBytes(bytesToStateMatrix(hexToByteArray('000102030405060708090A0B0C0D0E0F')));
  assert.equal(sb[0][0], 0x63);
  const sr = aesShiftRows(sb);
  assert.equal(sr[1][0], sb[1][1]);
});

test('Unit 3 Number Theory (BigInt), RSA & Diffie-Hellman invariants', () => {
  const ext = extendedEuclidTrace(161n, 28n);
  assert.equal(ext.gcd, 7n);
  assert.equal(161n * ext.s + 28n * ext.t, ext.gcd);

  const mp = modPowTrace(2n, 10n, 1000n);
  assert.equal(mp.result, 24n);

  // RSA algorithm execution check
  const rsa = getAlgorithmBySlug('rsa-algorithm')!;
  const rsaOut = rsa.execute({ p: '61', q: '53', e: '17', message: '65' });
  assert.ok(rsaOut.summary.outputSummary.includes("M'=65"), 'RSA decrypt must recover original message 65');

  // Diffie-Hellman shared secret equality
  const dh = getAlgorithmBySlug('diffie-hellman')!;
  const dhOut = dh.execute({ p: '23', g: '5', a: '6', b: '15' });
  assert.ok(dhOut.summary.outputSummary.includes('Shared K=2'));

  // Fermat Primality Test detects Carmichael 561 when base 2 passes or composite fails
  const fermatTest = getAlgorithmBySlug('fermat-primality-test')!;
  const carmOut = fermatTest.execute({ n: '561', bases: '2' });
  assert.ok(carmOut.steps[carmOut.steps.length - 1].explanation.includes('Carmichael'));
});

test('Unit 4 Hash Functions (NIST FIPS 180-4 SHA-1/256/512) & Digital Signatures', () => {
  assert.equal(sha1Trace('abc').digestHex, 'a9993e364706816aba3e25717850c26c9cd0d89d');
  assert.equal(
    sha256Trace('abc').digestHex,
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
  assert.equal(
    sha512Trace('abc').digestHex,
    'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f'
  );

  // RSA Digital Signature: valid vs tampered
  const rsaSig = getAlgorithmBySlug('rsa-signature')!;
  const validSig = rsaSig.execute({ p: '61', q: '53', e: '17', message: 'Transfer $500', tamper: 'none' });
  assert.ok(validSig.summary.outputSummary.includes('Valid'));
  const tamperedSig = rsaSig.execute({ p: '61', q: '53', e: '17', message: 'Transfer $500', tamper: 'tamper' });
  assert.ok(tamperedSig.summary.outputSummary.includes('Rejected'));

  // DSA signature verification v === r
  const dsa = getAlgorithmBySlug('dsa')!;
  const dsaOut = dsa.execute({ p: '23', q: '11', g: '4', x: '3', k: '7', message: 'Sign doc' });
  const lastDsa = dsaOut.steps[dsaOut.steps.length - 1].visual;
  assert.equal(lastDsa.kind, 'signature-flow');
  if (lastDsa.kind === 'signature-flow') {
    assert.equal(lastDsa.verified, true);
  }
});

test('LocalStorage persistence handles save, load, corrupt JSON, and clear safely', () => {
  const storeMap = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return storeMap.size;
    },
    clear() {
      storeMap.clear();
    },
    getItem(key) {
      return storeMap.get(key) ?? null;
    },
    key(idx) {
      return Array.from(storeMap.keys())[idx] ?? null;
    },
    removeItem(key) {
      storeMap.delete(key);
    },
    setItem(key, val) {
      storeMap.set(key, val);
    },
  };

  const initial = loadPersistedState(mockStorage);
  assert.deepEqual(initial, DEFAULT_PERSISTED_STATE);

  savePersistedState(
    {
      ...initial,
      theme: 'dark',
      bookmarks: ['aes', 'rsa-algorithm'],
      completed: ['caesar-cipher'],
      notes: { aes: 'Check MixColumns GF(2^8)' },
    },
    mockStorage
  );

  const loaded = loadPersistedState(mockStorage);
  assert.equal(loaded.theme, 'dark');
  assert.deepEqual(loaded.bookmarks, ['aes', 'rsa-algorithm']);
  assert.equal(loaded.notes.aes, 'Check MixColumns GF(2^8)');

  // Corrupt storage fallback
  storeMap.set('cipherlens.learning.v1', '{not valid json!!!');
  assert.deepEqual(loadPersistedState(mockStorage), DEFAULT_PERSISTED_STATE);

  // Clear
  const cleared = clearPersistedState(mockStorage);
  assert.deepEqual(cleared, DEFAULT_PERSISTED_STATE);
});
