import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildObservatoryTrace,
  clampObservatoryShift,
  sanitizeObservatoryText,
} from '../observatoryEngine';

test('sanitizeObservatoryText strips non-letters and caps length at 8 uppercase chars', () => {
  assert.equal(sanitizeObservatoryText('Hello, World! 123'), 'HELLOWOR');
  assert.equal(sanitizeObservatoryText('abc'), 'ABC');
  assert.equal(sanitizeObservatoryText('12345'), '');
});

test('clampObservatoryShift enforces valid range 1..25', () => {
  assert.equal(clampObservatoryShift(0), 1);
  assert.equal(clampObservatoryShift(42), 25);
  assert.equal(clampObservatoryShift(Number.NaN), 3);
  assert.equal(clampObservatoryShift(3), 3);
});

test('buildObservatoryTrace produces accurate Caesar shift steps for HELLO (+3 -> KHOOR)', () => {
  const trace = buildObservatoryTrace('caesar', 'HELLO', 3);
  assert.equal(trace.valid, true);
  assert.equal(trace.normalizedInput, 'HELLO');
  assert.equal(trace.finalOutput, 'KHOOR');
  assert.equal(trace.steps.length, 5);
  assert.equal(trace.steps[0].inputDisplay, 'H (idx 7)');
  assert.equal(trace.steps[0].outputDisplay, 'K (idx 10)');
  assert.equal(trace.steps[4].ciphertextSoFar, 'KHOOR');
});

test('buildObservatoryTrace produces accurate XOR byte stream for CAT ^ KEY', () => {
  const trace = buildObservatoryTrace('xor', 'CAT', 3, 'KEY');
  assert.equal(trace.valid, true);
  assert.equal(trace.steps.length, 3);
  // 'C' (0x43) ^ 'K' (0x4B) = 0x08
  assert.equal(trace.steps[0].outputDisplay, '0x08');
  // 'A' (0x41) ^ 'E' (0x45) = 0x04
  assert.equal(trace.steps[1].outputDisplay, '0x04');
  // 'T' (0x54) ^ 'Y' (0x59) = 0x0D
  assert.equal(trace.steps[2].outputDisplay, '0x0D');
  assert.equal(trace.finalOutput, '08 04 0D');
});

test('buildObservatoryTrace validates empty input cleanly', () => {
  const trace = buildObservatoryTrace('caesar', '1234', 3);
  assert.equal(trace.valid, false);
  assert.ok(trace.error && trace.error.length > 0);
  assert.equal(trace.steps.length, 0);
});
