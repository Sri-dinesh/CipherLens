export type ObservatoryMode = 'caesar' | 'xor';

export interface ObservatoryToken {
  index: number;
  inputChar: string;
  inputNumeric: string;
  outputChar: string;
  outputNumeric: string;
  status: 'pending' | 'active' | 'done';
}

export interface ObservatoryStep {
  stepIndex: number;
  phaseLabel: string;
  title: string;
  explanation: string;
  activeTokenIndex: number;
  inputDisplay: string;
  operationFormula: string;
  intermediateState: string;
  outputDisplay: string;
  tokens: ObservatoryToken[];
  ciphertextSoFar: string;
}

export interface ObservatoryTrace {
  valid: boolean;
  error?: string;
  normalizedInput: string;
  normalizedParam: string;
  finalOutput: string;
  steps: ObservatoryStep[];
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function sanitizeObservatoryText(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 8);
}

export function clampObservatoryShift(rawShift: number): number {
  if (!Number.isFinite(rawShift)) return 3;
  const rounded = Math.round(rawShift);
  if (rounded < 1) return 1;
  if (rounded > 25) return 25;
  return rounded;
}

export function buildObservatoryTrace(
  mode: ObservatoryMode,
  rawText: string,
  shiftValue: number,
  xorKeyRaw = 'KEY'
): ObservatoryTrace {
  const cleanText = sanitizeObservatoryText(rawText);
  if (cleanText.length === 0) {
    return {
      valid: false,
      error: 'Enter 1 to 8 letters (A–Z) to watch each step.',
      normalizedInput: '',
      normalizedParam: String(clampObservatoryShift(shiftValue)),
      finalOutput: '',
      steps: [],
    };
  }

  if (mode === 'caesar') {
    const shift = clampObservatoryShift(shiftValue);
    const chars = cleanText.split('');
    const mapped = chars.map((ch, idx) => {
      const p = ALPHABET.indexOf(ch);
      const rawSum = p + shift;
      const c = rawSum % 26;
      const outChar = ALPHABET[c];
      return {
        index: idx,
        ch,
        p,
        rawSum,
        c,
        outChar,
      };
    });

    const finalOutput = mapped.map((m) => m.outChar).join('');
    const steps: ObservatoryStep[] = mapped.map((item, idx) => {
      const tokens: ObservatoryToken[] = mapped.map((tok, ti) => ({
        index: ti,
        inputChar: tok.ch,
        inputNumeric: String(tok.p).padStart(2, '0'),
        outputChar: ti <= idx ? tok.outChar : '·',
        outputNumeric: ti <= idx ? String(tok.c).padStart(2, '0') : '--',
        status: ti < idx ? 'done' : ti === idx ? 'active' : 'pending',
      }));

      return {
        stepIndex: idx,
        phaseLabel: `Step ${idx + 1} of ${mapped.length}`,
        title: `Shift '${item.ch}' (${item.p}) → '${item.outChar}' (${item.c})`,
        explanation: `Map letter '${item.ch}' at index ${item.p}, add key +${shift} to get ${item.rawSum}, then reduce mod 26 to index ${item.c} ('${item.outChar}').`,
        activeTokenIndex: idx,
        inputDisplay: `${item.ch} (idx ${item.p})`,
        operationFormula: `(${item.p} + ${shift}) mod 26`,
        intermediateState: `${item.rawSum} mod 26 = ${item.c}`,
        outputDisplay: `${item.outChar} (idx ${item.c})`,
        tokens,
        ciphertextSoFar: mapped
          .slice(0, idx + 1)
          .map((m) => m.outChar)
          .join(''),
      };
    });

    return {
      valid: true,
      normalizedInput: cleanText,
      normalizedParam: `+${shift}`,
      finalOutput,
      steps,
    };
  }

  // XOR / Vernam-style bit-mask demonstration (real ASCII XOR byte-by-byte)
  const cleanKey = sanitizeObservatoryText(xorKeyRaw) || 'KEY';
  const chars = cleanText.split('');
  const mapped = chars.map((ch, idx) => {
    const keyChar = cleanKey[idx % cleanKey.length];
    const pCode = ch.charCodeAt(0);
    const kCode = keyChar.charCodeAt(0);
    const xCode = pCode ^ kCode;
    const hexOut = xCode.toString(16).toUpperCase().padStart(2, '0');
    const pBin = pCode.toString(2).padStart(8, '0');
    const kBin = kCode.toString(2).padStart(8, '0');
    const xBin = xCode.toString(2).padStart(8, '0');
    return {
      index: idx,
      ch,
      keyChar,
      pCode,
      kCode,
      xCode,
      hexOut,
      pBin,
      kBin,
      xBin,
    };
  });

  const finalOutput = mapped.map((m) => m.hexOut).join(' ');
  const steps: ObservatoryStep[] = mapped.map((item, idx) => {
    const tokens: ObservatoryToken[] = mapped.map((tok, ti) => ({
      index: ti,
      inputChar: tok.ch,
      inputNumeric: `0x${tok.pCode.toString(16).toUpperCase()}`,
      outputChar: ti <= idx ? tok.hexOut : '--',
      outputNumeric: ti <= idx ? `⊕${tok.keyChar}` : '--',
      status: ti < idx ? 'done' : ti === idx ? 'active' : 'pending',
    }));

    return {
      stepIndex: idx,
      phaseLabel: `Byte ${idx + 1} of ${mapped.length}`,
      title: `'${item.ch}' ⊕ '${item.keyChar}' → 0x${item.hexOut}`,
      explanation: `ASCII '${item.ch}' (${item.pBin}) is XORed bit-by-bit with key '${item.keyChar}' (${item.kBin}), yielding ${item.xBin} (0x${item.hexOut}).`,
      activeTokenIndex: idx,
      inputDisplay: `${item.ch} (0x${item.pCode.toString(16).toUpperCase()})`,
      operationFormula: `${item.pBin.slice(4)} ⊕ ${item.kBin.slice(4)} (K='${item.keyChar}')`,
      intermediateState: `${item.xBin}₂`,
      outputDisplay: `0x${item.hexOut}`,
      tokens,
      ciphertextSoFar: mapped
        .slice(0, idx + 1)
        .map((m) => m.hexOut)
        .join(' '),
    };
  });

  return {
    valid: true,
    normalizedInput: cleanText,
    normalizedParam: cleanKey,
    finalOutput,
    steps,
  };
}
