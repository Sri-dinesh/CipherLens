import { sha256Trace } from './sha-primitives';
import { AlgorithmSpec, ExecutionStep } from './types';

const PROTO_LEGEND = [
  { colorClass: 'bg-sky-600 text-white', symbol: 'MSG', label: 'Active protocol message in flight' },
  { colorClass: 'bg-amber-500 text-white', symbol: 'CRYPTO', label: 'Encrypted / signed payload' },
  { colorClass: 'bg-emerald-600 text-white', symbol: 'STATE', label: 'Verified key / authenticated state' },
];

function shortHash(text: string): string {
  return sha256Trace(text).digestHex.slice(0, 12).toUpperCase();
}

function makeProtocolActors(
  actors: { id: string; name: string; role: string; stateItems: { label: string; value: string }[] }[]
) {
  return actors;
}

// 1. SYMMETRIC KEY DISTRIBUTION USING SYMMETRIC ENCRYPTION (KDC)
export const symKeyDistSymSpec: AlgorithmSpec = {
  slug: 'sym-key-dist-sym',
  name: 'Symmetric Key Distribution Using Symmetric Encryption',
  unitId: 'unit-5',
  unitTitle: 'Unit 5: Key Management, Distribution and Network Security',
  category: 'Key Distribution',
  order: 1,
  purpose: 'Uses a trusted Key Distribution Center (KDC) sharing master keys K_a and K_b to issue a fresh session key K_s with replay-preventing nonces.',
  fields: [
    { key: 'initiator', label: 'Initiator ID', type: 'text', placeholder: 'Alice' },
    { key: 'responder', label: 'Responder ID', type: 'text', placeholder: 'Bob' },
    { key: 'nonce1', label: 'Nonce N₁', type: 'text', placeholder: '8472' },
    { key: 'nonce2', label: 'Nonce N₂', type: 'text', placeholder: '5190' },
  ],
  defaultInputs: { initiator: 'Alice', responder: 'Bob', nonce1: '8472', nonce2: '5190' },
  presets: [
    { name: 'Alice → Bob via KDC', description: 'Standard 5-message KDC protocol', values: { initiator: 'Alice', responder: 'Bob', nonce1: '8472', nonce2: '5190' } },
    { name: 'Client → Server KDC', description: 'Workstation requesting FileServer session key', values: { initiator: 'ClientA', responder: 'FileSrv', nonce1: '1049', nonce2: '9921' } },
  ],
  generateExample: () => ({ initiator: 'NodeA', responder: 'NodeB', nonce1: '3918', nonce2: '7264' }),
  legend: PROTO_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.initiator || '').trim()) errors.initiator = 'Enter initiator ID.';
    if (!(inputs.responder || '').trim()) errors.responder = 'Enter responder ID.';
    if (!(inputs.nonce1 || '').trim()) errors.nonce1 = 'Enter nonce N₁.';
    if (!(inputs.nonce2 || '').trim()) errors.nonce2 = 'Enter nonce N₂.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const A = (inputs.initiator || 'Alice').trim();
    const B = (inputs.responder || 'Bob').trim();
    const N1 = (inputs.nonce1 || '8472').trim();
    const N2 = (inputs.nonce2 || '5190').trim();
    const Ks = 'KS_' + shortHash(`${A}:${B}:${N1}`).slice(0, 8);
    const ticketB = `E(K_b, [${Ks} || ${A}]) = 0x${shortHash(`${Ks}:${B}`)}`;

    const msgs = [
      { id: 'm1', stepIndex: 0, from: 'A', to: 'KDC', label: '1. Session Key Request', payload: `${A} || ${B} || N₁=${N1}` },
      { id: 'm2', stepIndex: 1, from: 'KDC', to: 'A', label: '2. Encrypted Session Key & Ticket', payload: `E(K_a, [${Ks} || ${B} || ${N1} || Ticket_B])`, encryptedWith: 'K_a' },
      { id: 'm3', stepIndex: 2, from: 'A', to: 'B', label: '3. Forward Ticket to Responder', payload: ticketB, encryptedWith: 'K_b' },
      { id: 'm4', stepIndex: 3, from: 'B', to: 'A', label: '4. Nonce Challenge', payload: `E(${Ks}, N₂=${N2})`, encryptedWith: Ks },
      { id: 'm5', stepIndex: 4, from: 'A', to: 'B', label: '5. Challenge Response', payload: `E(${Ks}, f(N₂)=${Number(N2) ? Number(N2) + 1 : N2 + '+1'})`, encryptedWith: Ks },
    ];

    const steps: ExecutionStep[] = [
      {
        index: 0,
        phase: 'Message 1: Request',
        operation: `${A} → KDC`,
        title: `${A} requests a session key to talk with ${B} (Nonce N₁=${N1})`,
        explanation: `${A} sends plaintext IDs and fresh nonce N₁=${N1} to the trusted KDC so she can verify the reply is fresh (not replayed).`,
        pseudocodeLine: 1,
        stateBefore: { A_sessionKey: 'None', B_sessionKey: 'None' },
        stateAfter: { requestSent: `${A} || ${B} || ${N1}` },
        activeInputs: { A, B, N1 },
        derivedValues: {},
        changedElements: ['m1'],
        relations: [{ from: 'A', to: 'KDC', label: 'Request' }],
        auxiliary: [{ label: 'Master Keys', value: 'K_a shared with A; K_b shared with B', highlight: true }],
        visual: {
          kind: 'protocol-sequence',
          actors: makeProtocolActors([
            { id: 'A', name: A, role: 'Initiator', stateItems: [{ label: 'Master Key', value: 'K_a' }, { label: 'Nonce', value: N1 }] },
            { id: 'KDC', name: 'KDC', role: 'Trusted Third Party', stateItems: [{ label: 'Keys Held', value: 'K_a, K_b' }] },
            { id: 'B', name: B, role: 'Responder', stateItems: [{ label: 'Master Key', value: 'K_b' }] },
          ]),
          messages: msgs.map((m, i) => ({ ...m, status: i === 0 ? 'active' : 'pending' })),
        },
      },
      {
        index: 1,
        phase: 'Message 2: KDC Issues Key',
        operation: `KDC → ${A}`,
        title: `KDC generates fresh K_s=${Ks} and replies encrypted under K_a`,
        explanation: `KDC generates session key ${Ks}. It encrypts [K_s, ${B}, N₁, Ticket_B] under K_a so only ${A} can read it, while embedding Ticket_B = E(K_b, [K_s || ${A}]) for ${B}.`,
        pseudocodeLine: 2,
        stateBefore: { A_sessionKey: 'None' },
        stateAfter: { A_sessionKey: Ks, ticketHeld: 'Yes' },
        activeInputs: { Ks },
        derivedValues: { Ks, ticketB },
        changedElements: ['m2', 'A'],
        relations: [{ from: 'KDC', to: 'A', label: 'E(K_a, ...)' }],
        auxiliary: [{ label: 'Generated K_s', value: Ks, highlight: true }],
        visual: {
          kind: 'protocol-sequence',
          actors: makeProtocolActors([
            { id: 'A', name: A, role: 'Initiator', stateItems: [{ label: 'Master Key', value: 'K_a' }, { label: 'Session K_s', value: Ks }, { label: 'Ticket_B', value: 'Received' }] },
            { id: 'KDC', name: 'KDC', role: 'Trusted Third Party', stateItems: [{ label: 'Generated', value: Ks }] },
            { id: 'B', name: B, role: 'Responder', stateItems: [{ label: 'Master Key', value: 'K_b' }] },
          ]),
          messages: msgs.map((m, i) => ({ ...m, status: i < 1 ? 'sent' : i === 1 ? 'active' : 'pending' })),
        },
      },
      {
        index: 2,
        phase: 'Message 3: Ticket Delivery',
        operation: `${A} → ${B}`,
        title: `${A} forwards encrypted Ticket_B to ${B}`,
        explanation: `${B} decrypts Ticket_B using his master key K_b to extract K_s = ${Ks} and verify that KDC bound it to initiator ${A}.`,
        pseudocodeLine: 3,
        stateBefore: { B_sessionKey: 'None' },
        stateAfter: { B_sessionKey: Ks },
        activeInputs: {},
        derivedValues: { B_receivedKey: Ks },
        changedElements: ['m3', 'B'],
        relations: [{ from: 'A', to: 'B', label: 'Ticket_B' }],
        auxiliary: [{ label: `${B} Decrypts Ticket`, value: `Obtains K_s = ${Ks}`, highlight: true }],
        visual: {
          kind: 'protocol-sequence',
          actors: makeProtocolActors([
            { id: 'A', name: A, role: 'Initiator', stateItems: [{ label: 'Session K_s', value: Ks }] },
            { id: 'KDC', name: 'KDC', role: 'Offline now', stateItems: [{ label: 'Issued', value: Ks }] },
            { id: 'B', name: B, role: 'Responder', stateItems: [{ label: 'Session K_s', value: Ks }, { label: 'Peer ID', value: A }] },
          ]),
          messages: msgs.map((m, i) => ({ ...m, status: i < 2 ? 'sent' : i === 2 ? 'active' : 'pending' })),
        },
      },
      {
        index: 3,
        phase: 'Message 4: Freshness Challenge',
        operation: `${B} → ${A}`,
        title: `${B} sends encrypted nonce challenge E(${Ks}, N₂=${N2})`,
        explanation: `To ensure Message 3 is not a replay of an old ticket, ${B} challenges ${A} with a fresh nonce N₂ encrypted under K_s.`,
        pseudocodeLine: 4,
        stateBefore: { challengeState: 'Pending' },
        stateAfter: { challengeSent: N2 },
        activeInputs: { N2 },
        derivedValues: {},
        changedElements: ['m4'],
        relations: [{ from: 'B', to: 'A', label: `E(K_s, N₂)` }],
        auxiliary: [{ label: 'Challenge Nonce', value: N2, highlight: true }],
        visual: {
          kind: 'protocol-sequence',
          actors: makeProtocolActors([
            { id: 'A', name: A, role: 'Initiator', stateItems: [{ label: 'Session K_s', value: Ks }, { label: 'Decrypted N₂', value: N2 }] },
            { id: 'KDC', name: 'KDC', role: 'Idle', stateItems: [{ label: 'Issued', value: Ks }] },
            { id: 'B', name: B, role: 'Responder', stateItems: [{ label: 'Session K_s', value: Ks }, { label: 'Sent N₂', value: N2 }] },
          ]),
          messages: msgs.map((m, i) => ({ ...m, status: i < 3 ? 'sent' : i === 3 ? 'active' : 'pending' })),
        },
      },
      {
        index: 4,
        phase: 'Message 5: Mutual Verification',
        operation: `${A} → ${B}`,
        title: `${A} returns E(${Ks}, f(N₂)) — Mutual key confirmation complete`,
        explanation: `${A} decrypts N₂, applies f(N₂), and re-encrypts under ${Ks}. ${B} verifies f(N₂), proving ${A} possesses the live session key ${Ks}.`,
        pseudocodeLine: 5,
        stateBefore: { verified: 'False' },
        stateAfter: { verified: 'True', sharedSessionKey: Ks },
        activeInputs: {},
        derivedValues: { sessionKey: Ks },
        changedElements: ['m5'],
        relations: [{ from: 'A', to: 'B', label: `E(K_s, f(N₂))` }],
        auxiliary: [{ label: 'Established Session Key', value: Ks, highlight: true }],
        visual: {
          kind: 'protocol-sequence',
          actors: makeProtocolActors([
            { id: 'A', name: A, role: 'Authenticated', stateItems: [{ label: 'Session K_s', value: Ks }, { label: 'Status', value: 'Verified ✓' }] },
            { id: 'KDC', name: 'KDC', role: 'Done', stateItems: [{ label: 'Issued', value: Ks }] },
            { id: 'B', name: B, role: 'Authenticated', stateItems: [{ label: 'Session K_s', value: Ks }, { label: 'Status', value: 'Verified ✓' }] },
          ]),
          messages: msgs.map((m, i) => ({ ...m, status: i < 4 ? 'sent' : 'active' })),
          securityNote: `Both ${A} and ${B} now share authenticated session key ${Ks}.`,
        },
      },
    ];

    return {
      steps,
      summary: {
        inputSummary: `${A} ↔ ${B} via KDC`,
        outputSummary: `Session Key ${Ks} verified`,
        metrics: [
          { label: 'Messages Exchanged', value: '5' },
          { label: 'Session Key', value: Ks },
        ],
      },
    };
  },
  supporting: {
    theory: 'Instead of N(N-1)/2 pairwise shared keys, a KDC reduces symmetric key management to N master keys (one per user) and distributes ephemeral session keys on demand (basis of Kerberos).',
    terminology: [{ term: 'Ticket', definition: 'Encrypted bundle containing session key and client identity, decryptable only by the target server.' }],
    pseudocode: [
      '1. A -> KDC: ID_A || ID_B || N1',
      '2. KDC -> A: E(Ka, [Ks || ID_B || N1 || E(Kb, [Ks || ID_A])])',
      '3. A -> B: E(Kb, [Ks || ID_A])',
      '4. B -> A: E(Ks, N2)',
      '5. A -> B: E(Ks, f(N2))',
    ],
    observations: ['In classic Needham-Schroeder, adding timestamps or a pre-challenge prevents old compromised session-key replays (Denning-Sacco fix).'],
    commonMistakes: ['Omitting N₁ in Message 2 or Message 4/5 handshake—leaving the protocol open to replay attacks.'],
    complexity: '5 protocol messages; O(N) master keys stored at KDC.',
    securityStatus: 'Foundation of Kerberos v5 (which adds timestamps to tickets).',
  },
};

// 2. SYMMETRIC KEY DISTRIBUTION USING ASYMMETRIC ENCRYPTION
export const symKeyDistAsymSpec: AlgorithmSpec = {
  slug: 'sym-key-dist-asym',
  name: 'Symmetric Key Distribution Using Asymmetric Encryption',
  unitId: 'unit-5',
  unitTitle: 'Unit 5: Key Management, Distribution and Network Security',
  category: 'Key Distribution',
  order: 2,
  purpose: 'Combines asymmetric confidentiality and authentication to securely transport a symmetric session key K_s without a central KDC.',
  fields: [
    { key: 'initiator', label: 'Initiator (A)', type: 'text', placeholder: 'Alice' },
    { key: 'responder', label: 'Responder (B)', type: 'text', placeholder: 'Bob' },
    { key: 'sessionKey', label: 'Proposed Session Key K_s', type: 'text', placeholder: 'AES-K128-9F4A' },
  ],
  defaultInputs: { initiator: 'Alice', responder: 'Bob', sessionKey: 'AES-K128-9F4A' },
  presets: [
    { name: 'Authenticated Key Transport', description: 'Challenge-response + double-wrapped K_s', values: { initiator: 'Alice', responder: 'Bob', sessionKey: 'AES-K128-9F4A' } },
  ],
  generateExample: () => ({ initiator: 'Client', responder: 'Gateway', sessionKey: 'SESS-7B2C' }),
  legend: PROTO_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.initiator || '').trim()) errors.initiator = 'Enter initiator.';
    if (!(inputs.responder || '').trim()) errors.responder = 'Enter responder.';
    if (!(inputs.sessionKey || '').trim()) errors.sessionKey = 'Enter session key.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const A = (inputs.initiator || 'Alice').trim();
    const B = (inputs.responder || 'Bob').trim();
    const Ks = (inputs.sessionKey || 'AES-K128-9F4A').trim();
    const N1 = shortHash(A).slice(0, 4);
    const N2 = shortHash(B).slice(0, 4);

    const msgs = [
      { id: 'm1', stepIndex: 0, from: 'A', to: 'B', label: '1. Initiate & Challenge', payload: `E(PU_B, [N₁=${N1} || ${A}])`, encryptedWith: 'PU_B' },
      { id: 'm2', stepIndex: 1, from: 'B', to: 'A', label: '2. Mutual Nonce Response', payload: `E(PU_A, [N₁=${N1} || N₂=${N2}])`, encryptedWith: 'PU_A' },
      { id: 'm3', stepIndex: 2, from: 'A', to: 'B', label: '3. Confirm Liveness', payload: `E(PU_B, N₂=${N2})`, encryptedWith: 'PU_B' },
      { id: 'm4', stepIndex: 3, from: 'A', to: 'B', label: '4. Sign & Encrypt Session Key', payload: `E(PU_B, E(PR_A, ${Ks}))`, encryptedWith: 'PR_A + PU_B' },
    ];

    const steps: ExecutionStep[] = msgs.map((m, idx) => ({
      index: idx,
      phase: `Step ${idx + 1}`,
      operation: m.label,
      title: m.label + `: ${m.payload}`,
      explanation:
        idx === 0
          ? `${A} encrypts fresh nonce N₁=${N1} and identity ${A} under ${B}'s public key PU_B.`
          : idx === 1
            ? `${B} proves ownership of PR_B by decrypting N₁, pairing it with fresh nonce N₂=${N2}, and encrypting under PU_A.`
            : idx === 2
              ? `${A} proves ownership of PR_A by returning N₂ encrypted under PU_B.`
              : `${A} signs session key K_s=${Ks} with private key PR_A (authenticity) and wraps it with PU_B (confidentiality). Only ${B} can unwrap and verify ${Ks}.`,
      pseudocodeLine: idx + 1,
      stateBefore: { step: idx },
      stateAfter: { [idx === 3 ? 'sharedKey' : 'nonceState']: idx === 3 ? Ks : 'Active' },
      activeInputs: { A, B, Ks },
      derivedValues: { payload: m.payload },
      changedElements: [m.id],
      relations: [{ from: m.from, to: m.to, label: m.encryptedWith }],
      auxiliary: [{ label: 'Cryptographic Layer', value: m.encryptedWith || '', highlight: true }],
      visual: {
        kind: 'protocol-sequence',
        actors: makeProtocolActors([
          {
            id: 'A',
            name: A,
            role: 'Sender',
            stateItems: [
              { label: 'Keys', value: 'PR_A, PU_B' },
              { label: 'Session Key', value: idx === 3 ? `${Ks} ✓` : Ks },
            ],
          },
          {
            id: 'B',
            name: B,
            role: 'Receiver',
            stateItems: [
              { label: 'Keys', value: 'PR_B, PU_A' },
              { label: 'Session Key', value: idx === 3 ? `${Ks} ✓` : 'Pending' },
            ],
          },
        ]),
        messages: msgs.map((item, j) => ({
          ...item,
          status: j < idx ? 'sent' : j === idx ? 'active' : 'pending',
        })),
        ...(idx === 3 ? { securityNote: `Both confidentiality (PU_B) and origin authentication (PR_A) achieved for ${Ks}.` } : {}),
      },
    }));

    return {
      steps,
      summary: {
        inputSummary: `${A} → ${B} (K_s=${Ks})`,
        outputSummary: `${Ks} authenticated & encrypted`,
        metrics: [
          { label: 'Messages', value: '4' },
          { label: 'Shared Key', value: Ks },
        ],
      },
    };
  },
  supporting: {
    theory: 'Public-key cryptography is too slow for bulk data, so systems use asymmetric encryption purely to exchange a fast symmetric session key K_s.',
    terminology: [{ term: 'Hybrid Encryption', definition: 'Asymmetric key encapsulation + symmetric bulk encryption.' }],
    pseudocode: [
      '1. A -> B: E(PU_B, [N1 || ID_A])',
      '2. B -> A: E(PU_A, [N1 || N2])',
      '3. A -> B: E(PU_B, N2)',
      '4. A -> B: E(PU_B, E(PR_A, Ks))',
    ],
    observations: ['Signing Ks before encrypting (Sign-then-Encrypt) ensures only B reads Ks and B knows it came from A.'],
    commonMistakes: ['Encrypting Ks with PU_B without authenticating the sender (allows anyone to forge session keys).'],
    complexity: '4 asymmetric operations total, followed by fast symmetric encryption.',
    securityStatus: 'Requires verified public keys (via Certificates/PKI) to prevent MITM.',
  },
};

// 3. PUBLIC-KEY DISTRIBUTION USING PUBLIC ANNOUNCEMENT
export const pubKeyAnnouncementSpec: AlgorithmSpec = {
  slug: 'pub-key-public-announcement',
  name: 'Public-Key Distribution Using Public Announcement',
  unitId: 'unit-5',
  unitTitle: 'Unit 5: Key Management, Distribution and Network Security',
  category: 'Key Distribution',
  order: 3,
  purpose: 'Illustrates broadcasting public keys openly—and demonstrates why unauthenticated announcements allow trivial impersonation attacks.',
  legacyWarning: 'Vulnerable to forgery: anyone can broadcast a fake public key claiming to be Alice.',
  fields: [
    { key: 'owner', label: 'Key Owner', type: 'text', placeholder: 'Alice' },
    { key: 'publicKey', label: 'Announced Public Key', type: 'text', placeholder: 'PU_Alice_91A4' },
    {
      key: 'attack',
      label: 'Simulation Scenario',
      type: 'select',
      options: [
        { label: 'Honest Broadcast Only', value: 'honest' },
        { label: 'Simulated Forgery Attack (Mallory)', value: 'forged' },
      ],
    },
  ],
  defaultInputs: { owner: 'Alice', publicKey: 'PU_Alice_91A4', attack: 'forged' },
  presets: [
    { name: 'Forgery Attack Demo', description: 'Shows Mallory spoofing Alice’s public announcement', values: { owner: 'Alice', publicKey: 'PU_Alice_91A4', attack: 'forged' } },
    { name: 'Honest Broadcast', description: 'Normal unauthenticated announcement', values: { owner: 'Alice', publicKey: 'PU_Alice_91A4', attack: 'honest' } },
  ],
  generateExample: () => ({ owner: 'Server1', publicKey: 'PU_SRV_44F0', attack: 'forged' }),
  legend: PROTO_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.owner || '').trim()) errors.owner = 'Enter key owner name.';
    if (!(inputs.publicKey || '').trim()) errors.publicKey = 'Enter public key identifier.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const owner = (inputs.owner || 'Alice').trim();
    const pu = (inputs.publicKey || 'PU_Alice').trim();
    const forged = inputs.attack === 'forged';
    const fakeKey = 'PU_Mallory_FAKE';

    const msgs = [
      { id: 'm1', stepIndex: 0, from: 'A', to: 'B', label: '1. Public Broadcast', payload: `Broadcast: "I am ${owner}, my key is ${pu}"` },
      ...(forged
        ? [
            { id: 'm2', stepIndex: 1, from: 'M', to: 'B', label: '2. Forged Broadcast (MITM)', payload: `Spoofed: "I am ${owner}, my key is ${fakeKey}"` },
            { id: 'm3', stepIndex: 2, from: 'B', to: 'A', label: '3. Victim Uses Forged Key', payload: `E(${fakeKey}, SecretData) — Intercepted by Mallory!`, encryptedWith: fakeKey },
          ]
        : [{ id: 'm2', stepIndex: 1, from: 'B', to: 'A', label: '2. Recipient Stores & Uses Key', payload: `E(${pu}, SecretData)`, encryptedWith: pu }]),
    ];

    const steps: ExecutionStep[] = msgs.map((m, idx) => ({
      index: idx,
      phase: `Step ${idx + 1}`,
      operation: m.label,
      title: m.label,
      explanation:
        idx === 0
          ? `${owner} posts public key ${pu} to a mailing list or webpage without any cryptographic signature binding ${owner} to ${pu}.`
          : forged && idx === 1
            ? `Attacker Mallory broadcasts a spoofed announcement claiming ${owner}'s key is ${fakeKey}. Recipients have no way to distinguish authentic from forged announcements!`
            : forged
              ? `Bob encrypts confidential data with ${fakeKey}, allowing Mallory to decrypt it with PR_Mallory and optionally re-encrypt under real ${pu}.`
              : `Bob stores ${pu} and encrypts messages for ${owner}.`,
      pseudocodeLine: idx + 1,
      stateBefore: { trustedKeyForOwner: idx === 0 ? 'None' : pu },
      stateAfter: { bobStores: forged && idx >= 1 ? fakeKey : pu },
      activeInputs: { owner, pu },
      derivedValues: {},
      changedElements: [m.id],
      relations: [{ from: m.from, to: m.to, label: m.label }],
      auxiliary: [{ label: 'Vulnerability', value: forged ? 'No origin binding → MITM succeeds!' : 'Unverified trust-on-first-use', highlight: true }],
      visual: {
        kind: 'protocol-sequence',
        actors: makeProtocolActors([
          { id: 'A', name: owner, role: 'Legitimate Owner', stateItems: [{ label: 'Real Key', value: pu }] },
          ...(forged ? [{ id: 'M', name: 'Mallory', role: 'Attacker', stateItems: [{ label: 'Fake Key', value: fakeKey }] }] : []),
          { id: 'B', name: 'Bob', role: 'Recipient', stateItems: [{ label: `Key for ${owner}`, value: idx === 0 ? pu : forged ? `${fakeKey} (COMPROMISED)` : pu }] },
        ]),
        messages: msgs.map((item, j) => ({ ...item, status: j < idx ? 'sent' : j === idx ? 'active' : 'pending' })),
        securityNote: forged ? `Warning: Bob's keyring was poisoned with ${fakeKey}! Certificates solve this flaw.` : undefined,
      },
    }));

    return {
      steps,
      summary: {
        inputSummary: `${owner} announces ${pu}`,
        outputSummary: forged ? `Compromised by Mallory (${fakeKey})` : `Bob stores ${pu}`,
        metrics: [
          { label: 'Authentication', value: 'None' },
          { label: 'MITM Risk', value: 'Critical' },
        ],
      },
    };
  },
  supporting: {
    theory: 'Public announcement is the simplest public-key distribution method: participants publish their public keys openly, but lack any mechanism to prove key ownership.',
    terminology: [{ term: 'Key Spoofing / Masquerade', definition: 'Attacker publishes their own public key under a victim’s identity.' }],
    pseudocode: ['1. A broadcasts (ID_A, PU_A)', '2. Any attacker M can also broadcast (ID_A, PU_M)', '3. B cannot verify authenticity without an authority or certificate'],
    observations: ['This vulnerability motivates Public-Key Directories, Authorities, and X.509 Certificates.'],
    commonMistakes: ['Assuming public keys do not need integrity/authenticity protection just because they are public.'],
    complexity: 'O(1) broadcast.',
    securityStatus: 'Insecure against active attackers without out-of-band fingerprint verification.',
  },
};

// 4. PUBLIC-KEY DISTRIBUTION USING PUBLICLY AVAILABLE DIRECTORY
export const pubKeyDirectorySpec: AlgorithmSpec = {
  slug: 'pub-key-public-directory',
  name: 'Public-Key Distribution Using Publicly Available Directory',
  unitId: 'unit-5',
  unitTitle: 'Unit 5: Key Management, Distribution and Network Security',
  category: 'Key Distribution',
  order: 4,
  purpose: 'Centralizes {ID, Public Key} records in a maintained directory that supports authenticated registration and public lookups.',
  legacyWarning: 'If the directory itself is compromised or communications with it are tampered with, forged keys can still be served.',
  fields: [
    { key: 'alice', label: 'User A', type: 'text', placeholder: 'Alice' },
    { key: 'bob', label: 'User B', type: 'text', placeholder: 'Bob' },
    { key: 'keyA', label: 'Alice Public Key', type: 'text', placeholder: 'PU_A_7C12' },
    { key: 'keyB', label: 'Bob Public Key', type: 'text', placeholder: 'PU_B_3E90' },
  ],
  defaultInputs: { alice: 'Alice', bob: 'Bob', keyA: 'PU_A_7C12', keyB: 'PU_B_3E90' },
  presets: [
    { name: 'Alice & Bob Directory Lookup', description: 'Register keys then query directory', values: { alice: 'Alice', bob: 'Bob', keyA: 'PU_A_7C12', keyB: 'PU_B_3E90' } },
  ],
  generateExample: () => ({ alice: 'Carol', bob: 'Dave', keyA: 'PU_C_11AA', keyB: 'PU_D_99FF' }),
  legend: PROTO_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.alice || '').trim()) errors.alice = 'Required.';
    if (!(inputs.bob || '').trim()) errors.bob = 'Required.';
    if (!(inputs.keyA || '').trim()) errors.keyA = 'Required.';
    if (!(inputs.keyB || '').trim()) errors.keyB = 'Required.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const A = inputs.alice!.trim();
    const B = inputs.bob!.trim();
    const kA = inputs.keyA!.trim();
    const kB = inputs.keyB!.trim();

    const msgs = [
      { id: 'm1', stepIndex: 0, from: 'A', to: 'DIR', label: '1. Register Key', payload: `AuthRegister(${A}, ${kA})` },
      { id: 'm2', stepIndex: 1, from: 'B', to: 'DIR', label: '2. Register Key', payload: `AuthRegister(${B}, ${kB})` },
      { id: 'm3', stepIndex: 2, from: 'A', to: 'DIR', label: `3. Query ${B}'s Key`, payload: `Lookup("${B}")` },
      { id: 'm4', stepIndex: 3, from: 'DIR', to: 'A', label: `4. Return ${kB}`, payload: `Directory Entry: {${B}: ${kB}}` },
    ];

    const steps: ExecutionStep[] = msgs.map((m, idx) => ({
      index: idx,
      phase: `Step ${idx + 1}`,
      operation: m.label,
      title: `${m.label}: ${m.payload}`,
      explanation:
        idx < 2
          ? `Users register their {ID, Public Key} in person or over authenticated channels with the Directory Administrator.`
          : idx === 2
            ? `${A} queries the publicly accessible Directory for ${B}'s current public key.`
            : `The Directory returns ${kB}. Note that because responses are not signed, tampering on the wire or directory compromise remains a bottleneck.`,
      pseudocodeLine: idx + 1,
      stateBefore: { directorySize: idx === 0 ? 0 : idx === 1 ? 1 : 2 },
      stateAfter: { directoryEntries: idx === 0 ? 1 : 2 },
      activeInputs: { A, B },
      derivedValues: {},
      changedElements: [m.id],
      relations: [{ from: m.from, to: m.to, label: m.label }],
      auxiliary: [{ label: 'Directory Bottleneck', value: 'Single point of trust & availability', highlight: true }],
      visual: {
        kind: 'protocol-sequence',
        actors: makeProtocolActors([
          { id: 'A', name: A, role: 'User A', stateItems: [{ label: 'Own Key', value: kA }, { label: `Knows ${B}`, value: idx >= 3 ? kB : 'No' }] },
          {
            id: 'DIR',
            name: 'Public Directory',
            role: 'Maintains {ID, PU}',
            stateItems: [
              { label: A, value: kA },
              { label: B, value: idx >= 1 ? kB : 'Pending' },
            ],
          },
          { id: 'B', name: B, role: 'User B', stateItems: [{ label: 'Own Key', value: kB }] },
        ]),
        messages: msgs.map((item, j) => ({ ...item, status: j < idx ? 'sent' : j === idx ? 'active' : 'pending' })),
      },
    }));

    return {
      steps,
      summary: {
        inputSummary: `${A} (${kA}), ${B} (${kB})`,
        outputSummary: `${A} retrieved ${kB} from Directory`,
        metrics: [{ label: 'Directory Entries', value: '2' }, { label: 'Messages', value: '4' }],
      },
    };
  },
  supporting: {
    theory: 'A publicly available directory stores verified {Name, Public Key} pairs maintained by a trusted organization, improving upon raw broadcasts by enforcing authenticated registration.',
    terminology: [{ term: 'Directory Bottleneck', definition: 'Every lookup hits the central directory, which must stay online and uncompromised.' }],
    pseudocode: ['1. Participants register {ID, PU} via authenticated channel', '2. A queries Directory for ID_B', '3. Directory returns PU_B'],
    observations: ['Still vulnerable if an adversary intercepts directory replies unless replies are digitally signed (Public-Key Authority).'],
    commonMistakes: ['Treating directory lookup as tamper-proof without cryptographic signatures on responses.'],
    complexity: 'O(N) directory storage; O(1) lookup.',
    securityStatus: 'Superseded by Public-Key Authorities and X.509 PKI Certificates.',
  },
};

// 5. PUBLIC-KEY DISTRIBUTION USING PUBLIC-KEY AUTHORITY
export const pubKeyAuthoritySpec: AlgorithmSpec = {
  slug: 'pub-key-authority',
  name: 'Public-Key Distribution Using Public-Key Authority',
  unitId: 'unit-5',
  unitTitle: 'Unit 5: Key Management, Distribution and Network Security',
  category: 'Key Distribution',
  order: 5,
  purpose: 'Adds signed responses (PR_auth) and timestamps to prevent directory tampering, guiding A and B through a 7-step mutual authentication flow.',
  fields: [
    { key: 'alice', label: 'Initiator (A)', type: 'text', placeholder: 'Alice' },
    { key: 'bob', label: 'Responder (B)', type: 'text', placeholder: 'Bob' },
    { key: 'timestamp', label: 'Timestamp T', type: 'text', placeholder: '2026-12-16T10:00Z' },
  ],
  defaultInputs: { alice: 'Alice', bob: 'Bob', timestamp: '2026-12-16T10:00Z' },
  presets: [{ name: 'Full 7-Message Authority Flow', description: 'Signed lookups + mutual nonce handshake', values: { alice: 'Alice', bob: 'Bob', timestamp: '2026-12-16T10:00Z' } }],
  generateExample: () => ({ alice: 'HostA', bob: 'HostB', timestamp: '2026-12-16T12:30Z' }),
  legend: PROTO_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.alice || '').trim()) errors.alice = 'Required.';
    if (!(inputs.bob || '').trim()) errors.bob = 'Required.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const A = inputs.alice!.trim();
    const B = inputs.bob!.trim();
    const T = (inputs.timestamp || 'T1').trim();
    const msgs = [
      { id: 'm1', stepIndex: 0, from: 'A', to: 'AUTH', label: `1. Request ${B}'s Key`, payload: `Request || ${B} || T₁=${T}` },
      { id: 'm2', stepIndex: 1, from: 'AUTH', to: 'A', label: `2. Signed Response`, payload: `E(PR_auth, [PU_B || Request || T₁])`, encryptedWith: 'PR_auth' },
      { id: 'm3', stepIndex: 2, from: 'A', to: 'B', label: `3. Challenge ${B}`, payload: `E(PU_B, [${A} || N₁])`, encryptedWith: 'PU_B' },
      { id: 'm4', stepIndex: 3, from: 'B', to: 'AUTH', label: `4. Request ${A}'s Key`, payload: `Request || ${A} || T₂` },
      { id: 'm5', stepIndex: 4, from: 'AUTH', to: 'B', label: `5. Signed Response`, payload: `E(PR_auth, [PU_A || Request || T₂])`, encryptedWith: 'PR_auth' },
      { id: 'm6', stepIndex: 5, from: 'B', to: 'A', label: `6. Mutual Challenge`, payload: `E(PU_A, [N₁ || N₂])`, encryptedWith: 'PU_A' },
      { id: 'm7', stepIndex: 6, from: 'A', to: 'B', label: `7. Final Confirmation`, payload: `E(PU_B, N₂)`, encryptedWith: 'PU_B' },
    ];

    const steps: ExecutionStep[] = msgs.map((m, idx) => ({
      index: idx,
      phase: `Message ${idx + 1}`,
      operation: m.label,
      title: `${m.label}: ${m.payload}`,
      explanation: `Authority signs responses with PR_auth (verifiable using pre-installed PU_auth) and includes timestamp ${T} to prevent stale key replays.`,
      pseudocodeLine: idx + 1,
      stateBefore: { msgIndex: idx },
      stateAfter: { lastMsg: m.label },
      activeInputs: { A, B, T },
      derivedValues: {},
      changedElements: [m.id],
      relations: [{ from: m.from, to: m.to, label: m.encryptedWith }],
      auxiliary: [{ label: 'Online Bottleneck', value: 'Authority must stay online for every new peer', highlight: true }],
      visual: {
        kind: 'protocol-sequence',
        actors: makeProtocolActors([
          { id: 'A', name: A, role: 'Initiator', stateItems: [{ label: 'Knows PU_auth', value: 'Yes' }, { label: `Knows PU_${B}`, value: idx >= 1 ? 'Signed ✓' : 'No' }] },
          { id: 'AUTH', name: 'Public-Key Authority', role: 'Signs with PR_auth', stateItems: [{ label: 'Keys', value: `PU_${A}, PU_${B}` }] },
          { id: 'B', name: B, role: 'Responder', stateItems: [{ label: 'Knows PU_auth', value: 'Yes' }, { label: `Knows PU_${A}`, value: idx >= 4 ? 'Signed ✓' : 'No' }] },
        ]),
        messages: msgs.map((item, j) => ({ ...item, status: j < idx ? 'sent' : j === idx ? 'active' : 'pending' })),
      },
    }));

    return {
      steps,
      summary: {
        inputSummary: `${A} ↔ ${B} via Public-Key Authority`,
        outputSummary: 'Both parties hold signed public keys & verified nonces',
        metrics: [{ label: 'Messages', value: '7' }, { label: 'Trust Anchor', value: 'PU_auth' }],
      },
    };
  },
  supporting: {
    theory: 'A Public-Key Authority eliminates message-tampering attacks against a directory by signing every key response with PR_auth and binding timestamps.',
    terminology: [{ term: 'Online Authority Bottleneck', definition: 'Authority must respond in real time for every pair of peers initiating communication.' }],
    pseudocode: ['1. A->Auth: Request(B, T1)', '2. Auth->A: Sign_Auth(PU_B, T1)', '3. A->B: Enc(PU_B, [A, N1])', '4. B->Auth->B: Fetch Sign_Auth(PU_A, T2)', '5. B->A->B: Mutual nonce verification (N1, N2)'],
    observations: ['Every participant only needs to pre-trust one public key: PU_auth.'],
    commonMistakes: ['Ignoring the scalability bottleneck—solved in the next protocol using offline Public-Key Certificates!'],
    complexity: '7 messages per fresh peer session.',
    securityStatus: 'Secure when Authority is online and uncompromised; replaced by offline Certificates.',
  },
};

// 6. PUBLIC-KEY DISTRIBUTION USING PUBLIC-KEY CERTIFICATES
export const pubKeyCertificatesSpec: AlgorithmSpec = {
  slug: 'pub-key-certificates',
  name: 'Public-Key Distribution Using Public-Key Certificates',
  unitId: 'unit-5',
  unitTitle: 'Unit 5: Key Management, Distribution and Network Security',
  category: 'Key Distribution',
  order: 6,
  purpose: 'Eliminates online authority bottlenecks by having a Certificate Authority (CA) pre-sign portable certificates C_A = Sign_CA(T, ID_A, PU_A).',
  fields: [
    { key: 'alice', label: 'Subject A', type: 'text', placeholder: 'Alice' },
    { key: 'bob', label: 'Subject B', type: 'text', placeholder: 'Bob' },
    { key: 'caName', label: 'Certificate Authority (CA)', type: 'text', placeholder: 'RootCA' },
  ],
  defaultInputs: { alice: 'Alice', bob: 'Bob', caName: 'RootCA' },
  presets: [{ name: 'Offline CA Certificate Exchange', description: 'CA signs once; Alice & Bob verify offline', values: { alice: 'Alice', bob: 'Bob', caName: 'RootCA' } }],
  generateExample: () => ({ alice: 'WebClient', bob: 'BankServer', caName: 'GlobalTrustCA' }),
  legend: PROTO_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.alice || '').trim()) errors.alice = 'Required.';
    if (!(inputs.bob || '').trim()) errors.bob = 'Required.';
    if (!(inputs.caName || '').trim()) errors.caName = 'Required.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const A = inputs.alice!.trim();
    const B = inputs.bob!.trim();
    const CA = inputs.caName!.trim();
    const certA = `C_${A} = E(PR_${CA}, [T || ${A} || PU_${A}])`;
    const certB = `C_${B} = E(PR_${CA}, [T || ${B} || PU_${B}])`;

    const msgs = [
      { id: 'm1', stepIndex: 0, from: 'A', to: 'CA', label: '1. Submit Public Key', payload: `PU_${A} (Identity verified out-of-band)` },
      { id: 'm2', stepIndex: 1, from: 'CA', to: 'A', label: `2. Issue Signed C_${A}`, payload: certA, encryptedWith: `PR_${CA}` },
      { id: 'm3', stepIndex: 2, from: 'CA', to: 'B', label: `3. Issue Signed C_${B}`, payload: certB, encryptedWith: `PR_${CA}` },
      { id: 'm4', stepIndex: 3, from: 'A', to: 'B', label: `4. Direct Cert Exchange`, payload: `${certA} ↔ ${certB} (CA is offline!)`, encryptedWith: `Verify via PU_${CA}` },
    ];

    const steps: ExecutionStep[] = msgs.map((m, idx) => ({
      index: idx,
      phase: idx < 3 ? 'Enrollment (One-Time)' : 'Peer Verification (Offline CA)',
      operation: m.label,
      title: m.label,
      explanation:
        idx < 3
          ? `${CA} verifies subject identity and signs a portable certificate binding ID, public key, and validity timestamp using PR_${CA}.`
          : `${A} and ${B} exchange certificates directly and verify each other's public key locally using pre-trusted PU_${CA}—zero real-time CA traffic!`,
      pseudocodeLine: idx + 1,
      stateBefore: { phase: idx < 3 ? 'Enrollment' : 'Peer Exchange' },
      stateAfter: { verifiedOffline: idx === 3 ? 'True' : 'Pending' },
      activeInputs: { A, B, CA },
      derivedValues: {},
      changedElements: [m.id],
      relations: [{ from: m.from, to: m.to, label: m.label }],
      auxiliary: [{ label: 'Key Advantage', value: 'CA does NOT need to be online during sessions', highlight: true }],
      visual: {
        kind: 'protocol-sequence',
        actors: makeProtocolActors([
          { id: 'A', name: A, role: 'Subject A', stateItems: [{ label: 'Holds Cert', value: idx >= 1 ? `C_${A}` : 'No' }, { label: `Trusts ${B}`, value: idx >= 3 ? 'Verified ✓' : 'No' }] },
          { id: 'CA', name: CA, role: 'Offline CA', stateItems: [{ label: 'Signing Key', value: `PR_${CA}` }, { label: 'Public Trust', value: `PU_${CA}` }] },
          { id: 'B', name: B, role: 'Subject B', stateItems: [{ label: 'Holds Cert', value: idx >= 2 ? `C_${B}` : 'No' }, { label: `Trusts ${A}`, value: idx >= 3 ? 'Verified ✓' : 'No' }] },
        ]),
        messages: msgs.map((item, j) => ({ ...item, status: j < idx ? 'sent' : j === idx ? 'active' : 'pending' })),
        securityNote: idx === 3 ? `Direct verification complete without contacting ${CA}!` : undefined,
      },
    }));

    return {
      steps,
      summary: {
        inputSummary: `${A}, ${B}, CA=${CA}`,
        outputSummary: `Portable certificates C_${A}, C_${B} verified offline`,
        metrics: [{ label: 'Online CA Needed?', value: 'No (Verification is local)' }, { label: 'Basis For', value: 'X.509 / HTTPS PKI' }],
      },
    };
  },
  supporting: {
    theory: 'Public-key certificates bind an identity and public key with a CA’s digital signature so any relying party holding PU_CA can verify keys offline.',
    terminology: [{ term: 'Certificate Authority (CA)', definition: 'Trusted issuer signing certificates with PR_CA; root PU_CA is embedded in OS/browser trust stores.' }],
    pseudocode: ['1. Subject proves identity and submits PU to CA', '2. CA signs Cert = Sign(PR_CA, [T, ID, PU])', '3. Peers exchange Certs directly and verify with PU_CA'],
    observations: ['Certificates scale to billions of HTTPS connections because CAs are not contacted per connection (aside from optional CRL/OCSP checks).'],
    commonMistakes: ['Ignoring certificate expiration timestamps T or revocation status.'],
    complexity: 'One-time CA signature; O(1) local verification.',
    securityStatus: 'Foundation of modern Internet PKI (X.509).',
  },
};

// 7. X.509 CERTIFICATE AUTHENTICATION PROTOCOL
export const x509AuthSpec: AlgorithmSpec = {
  slug: 'x509-authentication',
  name: 'X.509 Certificate Authentication Protocol',
  unitId: 'unit-5',
  unitTitle: 'Unit 5: Key Management, Distribution and Network Security',
  category: 'Certificates and Network Security',
  order: 7,
  purpose: 'Steps through ITU-T X.509 One-Way, Two-Way, and Three-Way authentication protocols using signed timestamps, nonces, and certificates.',
  fields: [
    {
      key: 'mode',
      label: 'Authentication Mode',
      type: 'select',
      options: [
        { label: 'One-Way Authentication (1 Message)', value: '1way' },
        { label: 'Two-Way Authentication (2 Messages)', value: '2way' },
        { label: 'Three-Way Authentication (3 Messages, No Clock Sync)', value: '3way' },
      ],
    },
    { key: 'alice', label: 'Party A', type: 'text', placeholder: 'Alice' },
    { key: 'bob', label: 'Party B', type: 'text', placeholder: 'Bob' },
  ],
  defaultInputs: { mode: '3way', alice: 'Alice', bob: 'Bob' },
  presets: [
    { name: 'Three-Way (Challenge-Response)', description: 'Avoids synchronized clock dependency via r_B', values: { mode: '3way', alice: 'Alice', bob: 'Bob' } },
    { name: 'Two-Way (Mutual Timestamps)', description: 'Both A and B verify identity & freshness', values: { mode: '2way', alice: 'Alice', bob: 'Bob' } },
    { name: 'One-Way (Store-and-Forward)', description: 'Single signed message A → B', values: { mode: '1way', alice: 'Alice', bob: 'Bob' } },
  ],
  generateExample: () => ({ mode: '2way', alice: 'ClientX', bob: 'ServerY' }),
  legend: PROTO_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.alice || '').trim()) errors.alice = 'Required.';
    if (!(inputs.bob || '').trim()) errors.bob = 'Required.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const A = inputs.alice!.trim();
    const B = inputs.bob!.trim();
    const mode = inputs.mode || '3way';
    const rA = 'rA_' + shortHash(A).slice(0, 4);
    const rB = 'rB_' + shortHash(B).slice(0, 4);

    const msgs = [
      {
        id: 'm1',
        stepIndex: 0,
        from: 'A',
        to: 'B',
        label: `1. ${A}{t_A, ${rA}, ${B}, sgnData, E(PU_B, sKey)}`,
        payload: `Signed by PR_${A} (t_A, nonce ${rA}, target ${B}) + Cert_${A}`,
        encryptedWith: `Sign(PR_${A})`,
      },
    ];
    if (mode === '2way' || mode === '3way') {
      msgs.push({
        id: 'm2',
        stepIndex: 1,
        from: 'B',
        to: 'A',
        label: `2. ${B}{t_B, ${rB}, ${A}, ${rA}, sgnData}`,
        payload: `Signed by PR_${B} echoing ${rA} + fresh nonce ${rB} + Cert_${B}`,
        encryptedWith: `Sign(PR_${B})`,
      });
    }
    if (mode === '3way') {
      msgs.push({
        id: 'm3',
        stepIndex: 2,
        from: 'A',
        to: 'B',
        label: `3. ${A}{${rB}}`,
        payload: `Signed by PR_${A} echoing ${B}'s nonce ${rB} (proves liveness without synced clocks!)`,
        encryptedWith: `Sign(PR_${A})`,
      });
    }

    const steps: ExecutionStep[] = msgs.map((m, idx) => ({
      index: idx,
      phase: `X.509 Message ${idx + 1}`,
      operation: m.label.split('{')[0],
      title: m.label,
      explanation:
        idx === 0
          ? `${A} establishes identity and message integrity to ${B} using signature A{...} and X.509 certificate chain.`
          : idx === 1
            ? `${B} authenticates back to ${A}, echoing ${A}'s nonce ${rA} and introducing ${B}'s fresh nonce ${rB}.`
            : `${A} echoes ${rB} signed with PR_${A}, allowing ${B} to verify freshness purely from nonces without synchronized clocks.`,
      pseudocodeLine: idx + 1,
      stateBefore: { mode },
      stateAfter: { messageSent: m.label },
      activeInputs: { A, B, mode },
      derivedValues: { rA, rB },
      changedElements: [m.id],
      relations: [{ from: m.from, to: m.to, label: m.encryptedWith }],
      auxiliary: [{ label: 'X.509 Notation A{X}', value: 'X appended with Hash(X) signed by PR_A', highlight: true }],
      visual: {
        kind: 'protocol-sequence',
        actors: makeProtocolActors([
          { id: 'A', name: A, role: 'Claimant / Initiator', stateItems: [{ label: 'Cert', value: `X.509(${A})` }, { label: 'Nonce', value: rA }] },
          { id: 'B', name: B, role: 'Verifier / Responder', stateItems: [{ label: 'Cert', value: `X.509(${B})` }, { label: 'Nonce', value: mode === '1way' ? 'N/A' : rB }] },
        ]),
        messages: msgs.map((item, j) => ({ ...item, status: j < idx ? 'sent' : j === idx ? 'active' : 'pending' })),
      },
    }));

    if (mode === '1way') {
      steps.push({
        index: 1,
        phase: 'X.509 Verification',
        operation: `${B} Verifies One-Way Token`,
        title: `${B} validates Cert_${A}, t_A, and nonce ${rA}`,
        explanation: `Without returning a reply, ${B} verifies ${A}'s signature using PU_${A}, confirms timestamp t_A and nonce ${rA} have not been replayed, and decrypts sKey using PR_${B}.`,
        pseudocodeLine: 2,
        stateBefore: { receivedToken: msgs[0].label },
        stateAfter: { verified: 'true', sessionKeyRecovered: 'sKey' },
        activeInputs: { A, B, mode },
        derivedValues: { rA },
        changedElements: ['B-verified'],
        relations: [{ from: 'B', to: 'B', label: `Verify(PU_${A}) & Decrypt(PR_${B})` }],
        auxiliary: [{ label: 'Replay Check', value: `Cache ${rA} until timestamp t_A expires`, highlight: true }],
        visual: {
          kind: 'protocol-sequence',
          actors: makeProtocolActors([
            { id: 'A', name: A, role: 'Claimant / Initiator', stateItems: [{ label: 'Cert', value: `X.509(${A})` }, { label: 'Status', value: 'Token Sent ✓' }] },
            { id: 'B', name: B, role: 'Verifier / Responder', stateItems: [{ label: 'Signature', value: `PU_${A} Valid ✓` }, { label: 'Session Key', value: 'sKey Recovered' }] },
          ]),
          messages: msgs.map((item) => ({ ...item, status: 'sent' as const })),
          securityNote: 'One-Way authentication completes without a return message, suited for store-and-forward messaging.',
        },
      });
    }

    return {
      steps,
      summary: {
        inputSummary: `${mode.toUpperCase()} (${A} ↔ ${B})`,
        outputSummary: `${msgs.length}-message X.509 authentication verified`,
        metrics: [{ label: 'Mode', value: mode }, { label: 'Clock Sync Needed?', value: mode === '3way' ? 'No' : 'Yes (t_A/t_B)' }],
      },
    };
  },
  supporting: {
    theory: 'ITU-T X.509 defines both certificate formats (v3 with extensions) and 1-way, 2-way, and 3-way public-key authentication procedures.',
    terminology: [{ term: 'X.509 Certificate Fields', definition: 'Version, Serial, Signature Alg, Issuer, Validity, Subject, SubjectPublicKeyInfo, Extensions, Signature.' }],
    pseudocode: ['1. 1-Way: A -> B: A{t_A, r_A, B, data}', '2. 2-Way: B -> A: B{t_B, r_B, A, r_A, data}', '3. 3-Way: A -> B: A{r_B}'],
    observations: ['Three-way authentication eliminates reliance on synchronized timestamps t_A, t_B by verifying echoed nonces.'],
    commonMistakes: ['Forgetting to verify the full CA signature chain and certificate validity dates.'],
    complexity: '1, 2, or 3 signed protocol messages.',
    securityStatus: 'X.509 v3 certificates remain the global standard for TLS/HTTPS.',
  },
};

// 8. SSL HANDSHAKE PROTOCOL
export const sslHandshakeSpec: AlgorithmSpec = {
  slug: 'ssl-handshake',
  name: 'SSL Handshake Protocol',
  unitId: 'unit-5',
  unitTitle: 'Unit 5: Key Management, Distribution and Network Security',
  category: 'Certificates and Network Security',
  order: 8,
  purpose: 'Demonstrates the 4-phase SSLv3/TLS 1.2 handshake negotiating cipher suites, verifying server certificates, and deriving the 48-byte Master Secret.',
  legacyWarning: 'SSLv2 and SSLv3 are deprecated due to POODLE and weak ciphers; modern deployments use TLS 1.2/1.3.',
  fields: [
    { key: 'client', label: 'Client Host', type: 'text', placeholder: 'Browser' },
    { key: 'server', label: 'Server Domain', type: 'text', placeholder: 'bank.example.edu' },
    {
      key: 'cipherSuite',
      label: 'Negotiated Cipher Suite',
      type: 'select',
      options: [
        { label: 'RSA_WITH_AES_128_CBC_SHA', value: 'RSA_WITH_AES_128_CBC_SHA' },
        { label: 'DHE_RSA_WITH_AES_128_GCM_SHA256', value: 'DHE_RSA_WITH_AES_128_GCM_SHA256' },
      ],
    },
  ],
  defaultInputs: { client: 'Browser', server: 'bank.example.edu', cipherSuite: 'RSA_WITH_AES_128_CBC_SHA' },
  presets: [
    { name: 'RSA Key Transport SSL', description: 'Classic 4-phase SSL handshake', values: { client: 'Browser', server: 'bank.example.edu', cipherSuite: 'RSA_WITH_AES_128_CBC_SHA' } },
    { name: 'Ephemeral DHE SSL/TLS 1.2', description: 'Adds ServerKeyExchange for Forward Secrecy', values: { client: 'Browser', server: 'api.example.edu', cipherSuite: 'DHE_RSA_WITH_AES_128_GCM_SHA256' } },
  ],
  generateExample: () => ({ client: 'StudentApp', server: 'portal.univ.edu', cipherSuite: 'RSA_WITH_AES_128_CBC_SHA' }),
  legend: PROTO_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.client || '').trim()) errors.client = 'Required.';
    if (!(inputs.server || '').trim()) errors.server = 'Required.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const C = inputs.client!.trim();
    const S = inputs.server!.trim();
    const suite = inputs.cipherSuite || 'RSA_WITH_AES_128_CBC_SHA';
    const cRand = shortHash(C).slice(0, 8);
    const sRand = shortHash(S).slice(0, 8);
    const masterSecret = shortHash(`${cRand}:${sRand}:${suite}`);

    const msgs = [
      { id: 'm1', stepIndex: 0, from: 'C', to: 'S', label: 'Phase 1a: ClientHello', payload: `Version=SSL3.0/TLS1.2, Random_C=${cRand}, CipherSuites=[${suite}, ...]` },
      { id: 'm2', stepIndex: 1, from: 'S', to: 'C', label: 'Phase 1b: ServerHello', payload: `Selected Suite=${suite}, Random_S=${sRand}, SessionID=7F2A` },
      { id: 'm3', stepIndex: 2, from: 'S', to: 'C', label: 'Phase 2: Certificate (+ ServerHelloDone)', payload: `X.509 Cert(${S}) ${suite.startsWith('DHE') ? '+ Signed DH Params' : ''} + ServerHelloDone` },
      { id: 'm4', stepIndex: 3, from: 'C', to: 'S', label: 'Phase 3: ClientKeyExchange + ChangeCipherSpec', payload: `PreMasterSecret encrypted with PU_${S} → MasterSecret=${masterSecret}`, encryptedWith: `PU_${S}` },
      { id: 'm5', stepIndex: 4, from: 'C', to: 'S', label: 'Phase 3b: Client Finished', payload: `Encrypted Hash(All Handshake Messages) under Session Keys`, encryptedWith: masterSecret },
      { id: 'm6', stepIndex: 5, from: 'S', to: 'C', label: 'Phase 4: Server ChangeCipherSpec & Finished', payload: `Switch to encrypted record layer + Encrypted Handshake MAC`, encryptedWith: masterSecret },
    ];

    const steps: ExecutionStep[] = msgs.map((m, idx) => ({
      index: idx,
      phase: m.label.split(':')[0],
      operation: m.label,
      title: m.label,
      explanation:
        idx === 0
          ? `${C} initiates connection with supported SSL/TLS version, random bytes Random_C=${cRand}, and candidate cipher suites.`
          : idx === 1
            ? `${S} locks in cipher suite ${suite} and returns Random_S=${sRand}.`
            : idx === 2
              ? `${S} proves identity via its CA-signed X.509 certificate and signals end of ServerHello phase.`
              : idx === 3
                ? `${C} generates the 48-byte PreMasterSecret, encrypts it under ${S}'s public key (or sends DH share), and both derive MasterSecret = PRF(PreMaster, Random_C, Random_S).`
                : idx === 4
                  ? `${C} switches to symmetric encryption (ChangeCipherSpec) and sends Finished MAC covering the entire handshake transcript.`
                  : `${S} switches to symmetric encryption and verifies/sends Finished. Application data now flows encrypted!`,
      pseudocodeLine: idx + 1,
      stateBefore: { phase: idx },
      stateAfter: { masterSecret: idx >= 3 ? masterSecret : 'Pending' },
      activeInputs: { C, S, suite },
      derivedValues: { masterSecret },
      changedElements: [m.id],
      relations: [{ from: m.from, to: m.to, label: m.encryptedWith }],
      auxiliary: [{ label: 'Master Secret', value: idx >= 3 ? `0x${masterSecret}` : 'Not yet derived', highlight: true }],
      visual: {
        kind: 'protocol-sequence',
        actors: makeProtocolActors([
          { id: 'C', name: C, role: 'SSL Client', stateItems: [{ label: 'Random_C', value: cRand }, { label: 'MasterSecret', value: idx >= 3 ? masterSecret : 'Pending' }] },
          { id: 'S', name: S, role: 'SSL Server', stateItems: [{ label: 'Random_S', value: sRand }, { label: 'CipherState', value: idx >= 5 ? 'Encrypted ✓' : 'Handshake' }] },
        ]),
        messages: msgs.map((item, j) => ({ ...item, status: j < idx ? 'sent' : j === idx ? 'active' : 'pending' })),
      },
    }));

    return {
      steps,
      summary: {
        inputSummary: `${C} → ${S} (${suite})`,
        outputSummary: `2-RTT Handshake Complete (MasterSecret ${masterSecret})`,
        metrics: [{ label: 'Round Trips', value: '2 RTT' }, { label: 'Master Secret', value: masterSecret }],
      },
    };
  },
  supporting: {
    theory: 'The SSL Handshake Protocol runs in four distinct phases over 2 round trips (2-RTT) to negotiate algorithms, authenticate the server via X.509 certificates, and derive symmetric read/write keys and MAC keys.',
    terminology: [{ term: 'ChangeCipherSpec', definition: 'Record signaling that all subsequent messages use the newly negotiated symmetric keys.' }],
    pseudocode: ['1. Phase 1: ClientHello <-> ServerHello', '2. Phase 2: Server Certificate -> ServerHelloDone', '3. Phase 3: ClientKeyExchange -> ChangeCipherSpec -> Finished', '4. Phase 4: Server ChangeCipherSpec -> Finished'],
    observations: ['Static RSA key transport lacks Forward Secrecy: leaking the server’s private key later decrypts past recorded traffic.'],
    commonMistakes: ['Confusing SSL/TLS 1.2 (2-RTT) with TLS 1.3 (1-RTT).'],
    complexity: '2 network round trips before application data.',
    securityStatus: 'SSLv3 is obsolete and banned (RFC 7568); use TLS 1.3.',
  },
};

// 9. TLS HANDSHAKE PROTOCOL (TLS 1.3)
export const tlsHandshakeSpec: AlgorithmSpec = {
  slug: 'tls-handshake',
  name: 'TLS Handshake Protocol',
  unitId: 'unit-5',
  unitTitle: 'Unit 5: Key Management, Distribution and Network Security',
  category: 'Certificates and Network Security',
  order: 9,
  purpose: 'Illustrates the modern TLS 1.3 1-RTT handshake with upfront ECDHE key_share, encrypted certificates, mandatory Forward Secrecy, and AEAD ciphers.',
  fields: [
    { key: 'client', label: 'Client', type: 'text', placeholder: 'Client' },
    { key: 'server', label: 'Server', type: 'text', placeholder: 'secure.example.org' },
    {
      key: 'aead',
      label: 'AEAD Cipher Suite',
      type: 'select',
      options: [
        { label: 'TLS_AES_256_GCM_SHA384', value: 'TLS_AES_256_GCM_SHA384' },
        { label: 'TLS_CHACHA20_POLY1305_SHA256', value: 'TLS_CHACHA20_POLY1305_SHA256' },
      ],
    },
  ],
  defaultInputs: { client: 'Client', server: 'secure.example.org', aead: 'TLS_AES_256_GCM_SHA384' },
  presets: [
    { name: 'TLS 1.3 1-RTT (AES-256-GCM)', description: 'Upfront key_share cuts handshake latency in half', values: { client: 'Client', server: 'secure.example.org', aead: 'TLS_AES_256_GCM_SHA384' } },
    { name: 'TLS 1.3 Mobile (ChaCha20-Poly1305)', description: 'High-speed mobile AEAD cipher suite', values: { client: 'MobileApp', server: 'api.example.org', aead: 'TLS_CHACHA20_POLY1305_SHA256' } },
  ],
  generateExample: () => ({ client: 'Browser', server: 'campus.edu', aead: 'TLS_AES_256_GCM_SHA384' }),
  legend: PROTO_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.client || '').trim()) errors.client = 'Required.';
    if (!(inputs.server || '').trim()) errors.server = 'Required.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const C = inputs.client!.trim();
    const S = inputs.server!.trim();
    const aead = inputs.aead || 'TLS_AES_256_GCM_SHA384';
    const xShare = 'X25519_' + shortHash(C).slice(0, 6);
    const yShare = 'X25519_' + shortHash(S).slice(0, 6);
    const hsSecret = shortHash(`${xShare}:${yShare}`);

    const msgs = [
      { id: 'm1', stepIndex: 0, from: 'C', to: 'S', label: '1. ClientHello + key_share (ECDHE)', payload: `Supported=[TLS 1.3], Suite=${aead}, key_share=${xShare}` },
      { id: 'm2', stepIndex: 1, from: 'S', to: 'C', label: '2. ServerHello + key_share', payload: `Selected=TLS 1.3 (${aead}), key_share=${yShare} → Derive HandshakeKey=${hsSecret}` },
      { id: 'm3', stepIndex: 2, from: 'S', to: 'C', label: '3. {EncryptedExtensions, Certificate, CertVerify, Finished}', payload: `ALL server certs & signatures are encrypted under ${hsSecret}!`, encryptedWith: hsSecret },
      { id: 'm4', stepIndex: 3, from: 'C', to: 'S', label: '4. {Finished} + Application Data (1-RTT)', payload: `Verify CertVerify signature + send Client Finished & HTTPS Request`, encryptedWith: 'AppTrafficKey' },
    ];

    const steps: ExecutionStep[] = msgs.map((m, idx) => ({
      index: idx,
      phase: idx === 0 ? 'Client Flight 1' : idx < 3 ? 'Server Flight 1' : '1-RTT Data Active',
      operation: m.label,
      title: m.label,
      explanation:
        idx === 0
          ? `${C} guesses the key-exchange group (X25519) and sends its ephemeral public key share ${xShare} immediately in ClientHello—saving an entire round trip!`
          : idx === 1
            ? `${S} sends its own ephemeral share ${yShare}. Both sides immediately compute the ECDHE shared secret and HKDF Handshake Traffic Key (${hsSecret}).`
            : idx === 2
              ? `Unlike SSL/TLS 1.2, TLS 1.3 encrypts the server's Certificate and CertificateVerify signature under HandshakeKey ${hsSecret}, protecting server/user metadata from passive observers.`
              : `${C} verifies the server signature and immediately sends Client Finished + encrypted HTTP application data after just 1 RTT!`,
      pseudocodeLine: idx + 1,
      stateBefore: { rtt: idx === 0 ? '0.5 RTT' : '1.0 RTT' },
      stateAfter: { forwardSecrecy: 'Ephemeral ECDHE', key: idx >= 1 ? hsSecret : 'Pending' },
      activeInputs: { C, S, aead },
      derivedValues: { hsSecret },
      changedElements: [m.id],
      relations: [{ from: m.from, to: m.to, label: m.encryptedWith }],
      auxiliary: [{ label: 'TLS 1.3 Upgrades', value: '1-RTT · Encrypted Certs · AEAD Only · Ephemeral FS', highlight: true }],
      visual: {
        kind: 'protocol-sequence',
        actors: makeProtocolActors([
          { id: 'C', name: C, role: 'TLS 1.3 Client', stateItems: [{ label: 'Ephemeral Share', value: xShare }, { label: 'Traffic Key', value: idx >= 3 ? 'AppKey ✓' : idx >= 1 ? hsSecret : 'None' }] },
          { id: 'S', name: S, role: 'TLS 1.3 Server', stateItems: [{ label: 'Ephemeral Share', value: yShare }, { label: 'Traffic Key', value: idx >= 2 ? 'AppKey ✓' : idx >= 1 ? hsSecret : 'None' }] },
        ]),
        messages: msgs.map((item, j) => ({ ...item, status: j < idx ? 'sent' : j === idx ? 'active' : 'pending' })),
        securityNote: idx === 3 ? `1-RTT TLS 1.3 session active with Forward Secrecy (${aead}).` : undefined,
      },
    }));

    return {
      steps,
      summary: {
        inputSummary: `${C} ↔ ${S} (${aead})`,
        outputSummary: `1-RTT TLS 1.3 established (Forward Secret)`,
        metrics: [{ label: 'Latency', value: '1 RTT (or 0-RTT resumption)' }, { label: 'Key Exchange', value: 'Ephemeral ECDHE' }],
      },
    };
  },
  supporting: {
    theory: 'TLS 1.3 (RFC 8446) removes legacy RSA key transport, CBC ciphers, and unencrypted certificates, achieving Forward Secrecy and 1-RTT connection establishment via HKDF key schedules.',
    terminology: [{ term: 'Forward Secrecy', definition: 'Compromising the server’s long-term private key never compromises past recorded TLS 1.3 sessions.' }],
    pseudocode: ['1. C -> S: ClientHello + key_share', '2. S -> C: ServerHello + key_share (derive Handshake Secret)', '3. S -> C: {EncryptedExtensions, Certificate, CertificateVerify, Finished}', '4. C -> S: {Finished} + Encrypted App Data'],
    observations: ['TLS 1.3 forbids static RSA key exchange and CBC mode entirely, preventing Bleichenbacher and POODLE padding attacks.'],
    commonMistakes: ['Assuming Certificates are sent in plaintext as they were in TLS 1.2.'],
    complexity: '1 network round trip before sending encrypted HTTP requests.',
    securityStatus: 'Current IETF Transport Layer Security standard (RFC 8446).',
  },
};

// 10. PRETTY GOOD PRIVACY (PGP) ALGORITHM
export const pgpSpec: AlgorithmSpec = {
  slug: 'pgp',
  name: 'Pretty Good Privacy (PGP) Algorithm',
  unitId: 'unit-5',
  unitTitle: 'Unit 5: Key Management, Distribution and Network Security',
  category: 'Email Security',
  order: 10,
  purpose: 'Combines SHA hashing, RSA/DSA signing, ZIP compression, symmetric session encryption, RSA key wrapping, and Radix-64 ASCII armor for email security.',
  fields: [
    { key: 'message', label: 'Email Body', type: 'text', placeholder: 'Meet at 14:00 in Lab 3' },
    {
      key: 'sign',
      label: 'Digital Signature',
      type: 'select',
      options: [
        { label: 'Enabled (Authentication + Integrity)', value: 'yes' },
        { label: 'Disabled (Encryption Only)', value: 'no' },
      ],
    },
    {
      key: 'compress',
      label: 'ZIP Compression (after Sign, before Encrypt)',
      type: 'select',
      options: [
        { label: 'Enabled (RFC 4880 Standard Order)', value: 'yes' },
        { label: 'Disabled', value: 'no' },
      ],
    },
  ],
  defaultInputs: { message: 'Meet at 14:00 in Lab 3', sign: 'yes', compress: 'yes' },
  presets: [
    { name: 'Full PGP (Sign → ZIP → Encrypt → Radix-64)', description: 'Complete RFC 4880 confidentiality & authenticity pipeline', values: { message: 'Meet at 14:00 in Lab 3', sign: 'yes', compress: 'yes' } },
    { name: 'Confidentiality Only', description: 'Skips signature; encrypts + armors message', values: { message: 'Confidential Report', sign: 'no', compress: 'yes' } },
  ],
  generateExample: () => ({ message: 'Exam keys attached securely', sign: 'yes', compress: 'yes' }),
  legend: PROTO_LEGEND,
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (!(inputs.message || '').trim()) errors.message = 'Enter an email body.';
    return { valid: Object.keys(errors).length === 0, errors };
  },
  execute: (inputs) => {
    const msg = inputs.message!.trim();
    const doSign = inputs.sign !== 'no';
    const doZip = inputs.compress !== 'no';
    const hashHex = sha256Trace(msg).digestHex.slice(0, 16).toUpperCase();
    const sessionKey = 'KS_' + shortHash(`PGP:${msg}`).slice(0, 8);
    const wrappedKey = 'RSA_PU_B(' + sessionKey + ')';
    const r64 = typeof btoa !== 'undefined' ? btoa(msg).slice(0, 18) : Buffer.from(msg).toString('base64').slice(0, 18);

    const msgs = [
      ...(doSign
        ? [{ id: 'm1', stepIndex: 0, from: 'A', to: 'A', label: '1. Sign Digest (PR_Alice)', payload: `H(M)=0x${hashHex} → Sig=E(PR_A, 0x${hashHex}) prepended to M` }]
        : []),
      ...(doZip
        ? [{ id: 'm2', stepIndex: 1, from: 'A', to: 'A', label: '2. ZIP Compress', payload: `Compress(${doSign ? 'Sig || M' : 'M'}) — shrinks & strips redundancy before encryption` }]
        : []),
      { id: 'm3', stepIndex: 2, from: 'A', to: 'A', label: '3. Symmetric Encrypt + Wrap K_s', payload: `E(${sessionKey}, Payload) || ${wrappedKey}` },
      { id: 'm4', stepIndex: 3, from: 'A', to: 'B', label: '4. Radix-64 Armor & Transmit', payload: `-----BEGIN PGP MESSAGE----- ${r64}...`, encryptedWith: 'Radix-64' },
      { id: 'm5', stepIndex: 4, from: 'B', to: 'B', label: '5. Bob Unwraps, Decrypts, Unzips, Verifies', payload: `Decrypt ${sessionKey} via PR_B → Decrypt payload → ${doZip ? 'Unzip → ' : ''}${doSign ? 'Verify Sig via PU_A ✓' : 'Done ✓'}` },
    ].map((item, idx) => ({ ...item, stepIndex: idx }));

    const steps: ExecutionStep[] = msgs.map((m, idx) => ({
      index: idx,
      phase: m.label,
      operation: m.label,
      title: m.label,
      explanation:
        m.id === 'm1'
          ? `Alice hashes M with SHA-256 (0x${hashHex}) and signs with her private key PR_Alice. PGP signs BEFORE compressing so signatures verify against uncompressed canonical data.`
          : m.id === 'm2'
            ? `ZIP compression runs AFTER signing and BEFORE encryption—reducing ciphertext size and removing plaintext statistical patterns.`
            : m.id === 'm3'
              ? `Alice generates one-time session key ${sessionKey}, encrypts the payload symmetrically, and wraps ${sessionKey} using Bob's public key PU_Bob.`
              : m.id === 'm4'
                ? `PGP encodes binary ciphertext into printable ASCII via Radix-64 (Base64 + CRC-24) so legacy email servers never corrupt bytes.`
                : `Bob reverses the exact stack: Radix-64 decode → unwrap ${sessionKey} with PR_Bob → decrypt → ${doZip ? 'decompress → ' : ''}${doSign ? 'verify signature with PU_Alice' : 'read message'}.`,
      pseudocodeLine: idx + 1,
      stateBefore: { stage: idx },
      stateAfter: { stageComplete: m.label },
      activeInputs: { sign: String(doSign), compress: String(doZip) },
      derivedValues: { sessionKey, hashPrefix: hashHex },
      changedElements: [m.id],
      relations: [{ from: m.from, to: m.to, label: m.label }],
      auxiliary: [{ label: 'PGP Order', value: 'Sign → Compress → Encrypt → Radix-64', highlight: true }],
      visual: {
        kind: 'protocol-sequence',
        actors: makeProtocolActors([
          {
            id: 'A',
            name: 'Alice (Sender)',
            role: 'Builds PGP Packet',
            stateItems: [
              { label: 'Session Key', value: sessionKey },
              { label: 'Signed?', value: doSign ? `Yes (0x${hashHex.slice(0, 8)})` : 'No' },
            ],
          },
          {
            id: 'B',
            name: 'Bob (Receiver)',
            role: 'Unwraps PGP Packet',
            stateItems: [
              { label: 'Recovered Key', value: idx >= 4 ? sessionKey : 'Pending' },
              { label: 'Message Status', value: idx >= 4 ? (doSign ? 'Decrypted & Verified ✓' : 'Decrypted ✓') : 'Awaiting Email' },
            ],
          },
        ]),
        messages: msgs.map((item, j) => ({ ...item, status: j < idx ? 'sent' : j === idx ? 'active' : 'pending' })),
      },
    }));

    return {
      steps,
      summary: {
        inputSummary: `"${msg}" (Sign=${doSign ? 'On' : 'Off'}, ZIP=${doZip ? 'On' : 'Off'})`,
        outputSummary: `Radix-64 PGP packet verified by Bob`,
        metrics: [
          { label: 'Session Key', value: sessionKey },
          { label: 'Pipeline Stages', value: String(msgs.length) },
        ],
      },
    };
  },
  supporting: {
    theory: 'PGP provides confidentiality (hybrid AES + RSA/ElGamal), authentication (SHA + RSA/DSA), compression (ZIP), email compatibility (Radix-64), and decentralized Web-of-Trust key rings.',
    terminology: [{ term: 'Radix-64', definition: 'Base64 encoding plus a 24-bit CRC checksum ensuring safe transport over ASCII email systems.' }],
    pseudocode: ['1. [Optional] Sign H(M) with PR_sender', '2. [Optional] Compress (Sig || M) with ZIP', '3. Generate random Ks; output E(PU_receiver, Ks) || E(Ks, compressed)', '4. Encode with Radix-64 ASCII armor'],
    observations: ['PGP compresses *after* signing because different ZIP implementations produce different compressed bytes, whereas uncompressed plaintext is deterministic.'],
    commonMistakes: ['Encrypting before compressing (encrypted output is random and incompressible!).'],
    complexity: 'One hash, one ZIP pass, one symmetric encryption, and one/two public-key ops.',
    securityStatus: 'Active OpenPGP standard (RFC 4880 / RFC 9580).',
  },
};

export const UNIT5_ALGORITHMS: AlgorithmSpec[] = [
  symKeyDistSymSpec,
  symKeyDistAsymSpec,
  pubKeyAnnouncementSpec,
  pubKeyDirectorySpec,
  pubKeyAuthoritySpec,
  pubKeyCertificatesSpec,
  x509AuthSpec,
  sslHandshakeSpec,
  tlsHandshakeSpec,
  pgpSpec,
];
