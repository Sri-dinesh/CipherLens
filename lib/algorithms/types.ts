export type UnitId = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5';

export type DetailLevel = 'overview' | 'round' | 'operation' | 'inspector';

export interface InputFieldSpec {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea';
  placeholder?: string;
  helperText?: string;
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
}

export interface AlgorithmPreset {
  name: string;
  description: string;
  values: Record<string, string>;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface RelationLink {
  from: string;
  to: string;
  label?: string;
}

export interface AuxiliaryItem {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface CipherGridVisual {
  kind: 'cipher-grid';
  mode: 'substitution' | 'playfair' | 'hill' | 'poly' | 'transposition' | 'product';
  inputTokens: { id: string; label: string; sub?: string; state?: 'idle' | 'active' | 'done' }[];
  outputTokens: { id: string; label: string; sub?: string; state?: 'idle' | 'active' | 'done' }[];
  grid?: {
    title: string;
    headers?: string[];
    rowHeaders?: string[];
    cells: {
      id: string;
      value: string;
      sub?: string;
      highlight?: 'primary' | 'secondary' | 'result' | 'muted';
    }[][];
  };
  secondaryGrid?: {
    title: string;
    cells: { id: string; value: string; highlight?: 'primary' | 'secondary' | 'result' | 'muted' }[][];
  };
  formula?: string;
}

export interface BlockModeVisual {
  kind: 'block-mode';
  modeName: 'ECB' | 'CBC' | 'CFB' | 'OFB' | 'CTR';
  ivOrNonce: string;
  keyHex: string;
  blocks: {
    index: number;
    plaintextHex: string;
    plaintextAscii: string;
    inputToCipher: string;
    cipherOutput: string;
    ciphertextHex: string;
    feedbackValue?: string;
    counterValue?: string;
    state: 'pending' | 'active' | 'completed';
    identicalMatch?: boolean;
  }[];
  activeStage: 'init' | 'xor-in' | 'cipher' | 'xor-out' | 'feedback' | 'done';
  formula: string;
}

export interface FeistelDesVisual {
  kind: 'feistel-des';
  variant: 'des' | 'des-keygen' | 'des-encrypt' | 'des-decrypt' | 'des-round' | 'blowfish';
  roundNumber: number;
  totalRounds: number;
  leftHex: string;
  rightHex: string;
  nextLeftHex: string;
  nextRightHex: string;
  subkeyHex: string;
  expandedRight?: string;
  xorWithSubkey?: string;
  sboxOutputs?: { box: number; inputBits: string; row: number; col: number; outputBits: string; active: boolean }[];
  pBoxOutput?: string;
  keyHalves?: { c: string; d: string; shift: number };
  subkeysList?: { round: number; key: string; active: boolean }[];
  blowfishNote?: string;
}

export interface AesStateVisual {
  kind: 'aes-state';
  variant: 'aes' | 'aes-key-expansion' | 'subbytes' | 'shiftrows' | 'mixcolumns' | 'addroundkey';
  round: number;
  totalRounds: number;
  beforeMatrix: string[][];
  afterMatrix: string[][];
  keyMatrix?: string[][];
  activeCells: { row: number; col: number; role: 'source' | 'target' | 'key' }[];
  keyWords?: { index: number; hex: string; note?: string; active?: boolean }[];
  formula?: string;
  sboxLookup?: { inputByte: string; row: string; col: string; outputByte: string };
}

export interface NumberTheoryVisual {
  kind: 'number-theory';
  variant: 'euclid' | 'ext-euclid' | 'fermat-lt' | 'euler' | 'crt' | 'trial-div' | 'fermat-prime' | 'rsa' | 'dh';
  headers: string[];
  rows: { cells: string[]; active?: boolean; result?: boolean }[];
  parties?: {
    name: string;
    role: string;
    values: { label: string; value: string; secret?: boolean }[];
    active?: boolean;
  }[];
  equation?: string;
  verdict?: { label: string; status: 'verified' | 'composite' | 'info' };
}

export interface HashPipelineVisual {
  kind: 'hash-pipeline';
  variant: 'xor-hash' | 'add-hash' | 'cbc-hash' | 'sha-1' | 'sha-256' | 'sha-512';
  blocks: { index: number; hex: string; active: boolean }[];
  registers: { name: string; before: string; after: string; changed: boolean }[];
  roundDetail?: {
    t: number;
    wt: string;
    kt?: string;
    funcName: string;
    funcResult: string;
  };
  digestHex: string;
  avalancheComparison?: {
    flippedDigest: string;
    bitDiffCount: number;
    totalBits: number;
  };
}

export interface SignatureFlowVisual {
  kind: 'signature-flow';
  scheme: 'RSA-Sig' | 'DSS' | 'DSA';
  stage: 'keygen' | 'hash' | 'sign' | 'transmit' | 'verify' | 'result';
  signerValues: { label: string; value: string; highlight?: boolean }[];
  channelPayload: { label: string; value: string }[];
  verifierValues: { label: string; value: string; highlight?: boolean }[];
  verified?: boolean;
  formula: string;
}

export interface ProtocolSequenceVisual {
  kind: 'protocol-sequence';
  actors: { id: string; name: string; role: string; stateItems: { label: string; value: string }[] }[];
  messages: {
    id: string;
    stepIndex: number;
    from: string;
    to: string;
    label: string;
    payload: string;
    encryptedWith?: string;
    status: 'sent' | 'active' | 'pending';
  }[];
  securityNote?: string;
}

export type VisualPayload =
  | CipherGridVisual
  | BlockModeVisual
  | FeistelDesVisual
  | AesStateVisual
  | NumberTheoryVisual
  | HashPipelineVisual
  | SignatureFlowVisual
  | ProtocolSequenceVisual;

export interface ExecutionStep {
  index: number;
  phase: string;
  operation: string;
  title: string;
  explanation: string;
  pseudocodeLine: number | number[];
  stateBefore: Record<string, string | number>;
  stateAfter: Record<string, string | number>;
  activeInputs: Record<string, string | number>;
  derivedValues: Record<string, string | number>;
  changedElements: string[];
  relations: RelationLink[];
  auxiliary: AuxiliaryItem[];
  visual: VisualPayload;
}

export interface ExecutionOutput {
  steps: ExecutionStep[];
  summary: {
    inputSummary: string;
    outputSummary: string;
    metrics: { label: string; value: string }[];
  };
}

export interface AlgorithmSupportingContent {
  theory: string;
  terminology: { term: string; definition: string }[];
  pseudocode: string[];
  observations: string[];
  commonMistakes: string[];
  complexity: string;
  securityStatus: string;
}

export interface AlgorithmSpec {
  slug: string;
  name: string;
  unitId: UnitId;
  unitTitle: string;
  category: string;
  order: number;
  purpose: string;
  legacyWarning?: string;
  fields: InputFieldSpec[];
  defaultInputs: Record<string, string>;
  presets: AlgorithmPreset[];
  legend: { colorClass: string; symbol: string; label: string }[];
  validate: (inputs: Record<string, string>) => ValidationResult;
  execute: (inputs: Record<string, string>) => ExecutionOutput;
  generateExample?: () => Record<string, string>;
  supporting: AlgorithmSupportingContent;
}
