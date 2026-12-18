export interface AlgorithmRuleItem {
  title: string;
  detail: string;
}

export interface PlainAlgorithmGuide {
  overview: string;
  howItWorks: string[];
  rules: AlgorithmRuleItem[];
  keyTakeaway: string;
}

export const PLAIN_ALGORITHM_GUIDES: Record<string, PlainAlgorithmGuide> = {
  // =========================================================================
  // UNIT 1: CLASSICAL ENCRYPTION TECHNIQUES
  // =========================================================================
  'caesar-cipher': {
    overview:
      'Caesar Cipher hides text by sliding every letter forward in the alphabet by the same fixed number (the shift key). To read the message back, you simply slide every letter backward by that exact same number.',
    howItWorks: [
      'Assign each letter A–Z a number from 0 to 25 (A = 0, B = 1, ..., Z = 25).',
      'Pick a single secret shift number k (for example, k = 3).',
      'For each plaintext letter, add k to its number and wrap around 26: C = (P + k) mod 26.',
      'To decrypt, subtract k instead and wrap around 26: P = (C - k) mod 26.',
    ],
    rules: [
      {
        title: 'Wrap around at Z (mod 26)',
        detail: 'If adding k goes past Z (25), count back from A (0). Example: X (23) + 3 = 26 -> 0 (A).',
      },
      {
        title: 'One shift for the whole message',
        detail: 'Every letter in the message uses the exact same shift k, so repeated letters stay repeated in ciphertext.',
      },
      {
        title: 'Only 25 useful keys exist',
        detail: 'Shift 0 or 26 changes nothing, leaving only keys 1–25—making brute-force guessing trivial.',
      },
    ],
    keyTakeaway: 'Shift every letter by the same fixed amount modulo 26—easy to learn, trivial to crack.',
  },

  'monoalphabetic-cipher': {
    overview:
      'Instead of shifting all letters together, a Monoalphabetic Cipher scrambles the entire 26-letter alphabet into a fixed secret lookup table so each plaintext letter swaps into one unique cipher letter.',
    howItWorks: [
      'Create a 26-letter cipher alphabet where every letter A–Z appears once in a scrambled order.',
      'Look up each plaintext letter in the standard alphabet and replace it with the letter directly below it.',
      'To decrypt, reverse the lookup: find the ciphertext letter in the scrambled alphabet and read back the standard letter.',
    ],
    rules: [
      {
        title: 'Strict 1-to-1 permutation (bijection)',
        detail: 'All 26 letters must appear once in the key alphabet with no duplicates or missing letters, otherwise decryption becomes ambiguous.',
      },
      {
        title: 'Fixed mapping across the message',
        detail: 'Once E maps to Q, every E in the message becomes Q—which leaks letter frequencies like E, T, A, O, I, N.',
      },
    ],
    keyTakeaway: '26! possible keys stop brute force, yet preserving letter patterns breaks it through frequency analysis.',
  },

  'playfair-cipher': {
    overview:
      'Playfair Cipher encrypts pairs of letters (digraphs) instead of single letters using a 5×5 keyword grid, hiding single-letter frequency clues.',
    howItWorks: [
      'Write your keyword into a 5×5 grid without duplicate letters, treating I and J as the same cell, then fill remaining letters A–Z.',
      'Clean the message and split it into 2-letter pairs—if a pair has two identical letters (like LL), insert filler X between them.',
      'Locate both letters of each pair in the 5×5 grid and shift them according to whether they share a row, column, or form a rectangle.',
      'To decrypt, apply the exact opposite shifts: move left for rows, up for columns, and swap corners for rectangles.',
    ],
    rules: [
      {
        title: '5×5 Grid combines I and J',
        detail: 'English has 26 letters but a 5×5 grid holds 25 cells, so I and J share one spot.',
      },
      {
        title: 'No identical letters in one pair',
        detail: 'If a 2-letter pair has the same letter (e.g., HELLO -> HE LX LO), insert X after the first letter before pairing.',
      },
      {
        title: 'Odd length ends with filler X',
        detail: 'If the last letter is left alone without a partner, append X (or Z if the last letter is X) to complete the final pair.',
      },
      {
        title: 'Same Row rule',
        detail: 'Replace each letter with the letter directly to its right (wrapping from column 5 back to column 1).',
      },
      {
        title: 'Same Column rule',
        detail: 'Replace each letter with the letter directly below it (wrapping from row 5 back to row 1).',
      },
      {
        title: 'Rectangle rule',
        detail: 'Keep each letter in its own row, but take the letter in the other letter’s column.',
      },
    ],
    keyTakeaway: 'Encrypts 2 letters at a time on a 5×5 key square using 3 simple geometry rules (row, column, rectangle).',
  },

  'hill-cipher': {
    overview:
      'Hill Cipher uses matrix multiplication modulo 26 to mix blocks of letters together mathematically so changing one plaintext letter alters multiple ciphertext letters.',
    howItWorks: [
      'Convert letters to numbers (A = 0 ... Z = 25) and group plaintext into short column vectors (usually size 2 or 3).',
      'Multiply your n×n secret key matrix K by each plaintext vector modulo 26 to get the ciphertext numbers.',
      'Convert the resulting numbers back to letters A–Z.',
      'To decrypt, compute the modular inverse matrix K⁻¹ mod 26 and multiply it by each ciphertext vector.',
    ],
    rules: [
      {
        title: 'Key matrix determinant must be invertible mod 26',
        detail: 'The determinant det(K) cannot share any factor with 26 (i.e., gcd(det(K), 26) must equal 1—never even and never divisible by 13).',
      },
      {
        title: 'Pad incomplete blocks',
        detail: 'If the plaintext length is not a multiple of the matrix size (e.g., 2 or 3), append filler letter X at the end.',
      },
      {
        title: 'All arithmetic stays mod 26',
        detail: 'Reduce every product, determinant, and cofactor modulo 26 (fixing negatives by adding 26).',
      },
    ],
    keyTakeaway: 'Linear algebra over A–Z: multiplies letter vectors by an invertible matrix mod 26.',
  },

  'polyalphabetic-cipher': {
    overview:
      'A Polyalphabetic Cipher switches between several Caesar shifts as it moves through a message so the same plaintext letter can encrypt to different ciphertext letters.',
    howItWorks: [
      'Start with a short secret primer key and extend the keystream (e.g., Autokey appends the plaintext letters right after the primer).',
      'Align each plaintext letter P[i] with its matching keystream letter K[i].',
      'Shift P[i] forward by K[i] modulo 26: C[i] = (P[i] + K[i]) mod 26.',
      'To decrypt in Autokey mode, recover P[i] = (C[i] - K[i]) mod 26 and feed each recovered letter into the remaining keystream.',
    ],
    rules: [
      {
        title: 'One-to-many letter mapping',
        detail: 'Because the shift changes at every position i, the same letter (such as E) produces different cipher letters across the text.',
      },
      {
        title: 'Autokey stops repeating short keywords',
        detail: 'Unlike simple repeating keys, Autokey appends the plaintext to the primer so the keystream does not loop cleanly every few characters.',
      },
    ],
    keyTakeaway: 'Uses a changing stream of shifts instead of one fixed key alphabet to flatten single-letter frequencies.',
  },

  'vigenere-cipher': {
    overview:
      'Vigenère Cipher is the classic polyalphabetic cipher that repeats a short keyword above the plaintext to pick a different Caesar shift for each letter.',
    howItWorks: [
      'Repeat your keyword over and over until it matches the length of the plaintext.',
      'Turn both the plaintext letters and keyword letters into numbers 0–25.',
      'For each position, add them modulo 26: C[i] = (P[i] + K[i]) mod 26 (or look up row K[i] and column P[i] in the Vigenère square).',
      'To decrypt, subtract the keyword letter value instead: P[i] = (C[i] - K[i]) mod 26.',
    ],
    rules: [
      {
        title: 'Keyword repeats cyclically',
        detail: 'If your keyword has length m, every m-th letter is encrypted with the exact same Caesar shift.',
      },
      {
        title: 'Keep keyword long and non-repeating where possible',
        detail: 'Short keywords let attackers find key length m via repeated ciphertext patterns (Kasiski test) and crack each column like Caesar.',
      },
    ],
    keyTakeaway: 'Repeats a keyword to apply rotating Caesar shifts—strong against basic letter counting, vulnerable if the keyword is short.',
  },

  'vernam-cipher': {
    overview:
      'Vernam Cipher encrypts binary data by XORing plaintext bits directly with key bits—making encryption and decryption the exact same operation.',
    howItWorks: [
      'Convert both plaintext characters and key characters into binary bits or ASCII byte values.',
      'Apply bitwise Exclusive-OR (XOR, ⊕) between each plaintext bit/byte and its matching key bit/byte.',
      'Collect the resulting bytes as ciphertext (shown in binary and hex).',
      'To decrypt, XOR the ciphertext with the exact same key bits—since (P ⊕ K) ⊕ K = P.',
    ],
    rules: [
      {
        title: 'XOR rule: same bits -> 0, different bits -> 1',
        detail: '0 ⊕ 0 = 0, 1 ⊕ 1 = 0, 0 ⊕ 1 = 1, 1 ⊕ 0 = 1. Every bit flips when key bit is 1 and stays unchanged when key bit is 0.',
      },
      {
        title: 'Self-inverse property',
        detail: 'The exact same circuit or formula encrypts and decrypts; you never need an inverse key or inverse function.',
      },
      {
        title: 'Never reuse a key stream (Two-Time Pad rule)',
        detail: 'If you XOR two ciphertexts encrypted with the same key K, K cancels out: C₁ ⊕ C₂ = P₁ ⊕ P₂.',
      },
    ],
    keyTakeaway: 'Bitwise XOR combines plaintext with key bits; applying the exact same XOR again recovers the original message.',
  },

  'one-time-pad': {
    overview:
      'One-Time Pad is the only mathematically unbreakable cipher when used correctly, because every possible plaintext of the same length is equally likely given the ciphertext.',
    howItWorks: [
      'Generate a truly random key pad that is at least as long as the entire plaintext message.',
      'Combine each plaintext unit (letter mod 26 or bit XOR) with the matching random unit from the pad.',
      'Send the ciphertext; the receiver uses their identical pre-shared copy of the pad to subtract/XOR it out.',
      'Destroy both copies of that pad immediately after use.',
    ],
    rules: [
      {
        title: 'Rule 1: Key must be truly random',
        detail: 'Predictable words, timestamps, or weak pseudo-random generators break perfect secrecy.',
      },
      {
        title: 'Rule 2: Key length >= message length',
        detail: 'Never loop or wrap a shorter key around a longer message.',
      },
      {
        title: 'Rule 3: Never reuse a pad even once',
        detail: 'Reusing a pad allows an attacker to XOR two ciphertexts (C₁ − C₂ = P₁ − P₂) and recover both messages.',
      },
    ],
    keyTakeaway: 'Mathematically unbreakable if and only if the key is truly random, as long as the message, and never reused.',
  },

  'rail-fence-cipher': {
    overview:
      'Rail Fence Cipher does not change any letters—instead, it rearranges their order by writing the message in a zig-zag wave across multiple horizontal rows ("rails") and reading row by row.',
    howItWorks: [
      'Pick a number of rails R (for example, R = 3 rows).',
      'Write characters diagonally downward from rail 0 to rail R−1, bounce back up to rail 0, and repeat across the message.',
      'Read off all characters on rail 0 from left to right, followed by rail 1, down to rail R−1.',
      'To decrypt, mark the zig-zag slots in an empty R-row grid, fill ciphertext into marked slots row by row, and read diagonally.',
    ],
    rules: [
      {
        title: 'No letter substitution occurs',
        detail: 'All original letters remain intact; only their positions move (pure transposition).',
      },
      {
        title: 'Direction reverses at top and bottom rails',
        detail: 'Move +1 down until hitting rail R−1, then move −1 up until hitting rail 0.',
      },
      {
        title: 'Key R must be between 2 and message length − 1',
        detail: 'With 1 rail, or rails >= message length, characters come out in their original unscrambled order.',
      },
    ],
    keyTakeaway: 'Write diagonally down and up across R rails, then read across each row.',
  },

  'row-transposition-cipher': {
    overview:
      'Row Transposition Cipher writes text normally across rows of a rectangle and then reads columns out in a scrambled order chosen by a secret keyword or digit permutation.',
    howItWorks: [
      'Write the plaintext left-to-right across a grid whose width equals the key length.',
      'Fill any empty cells in the last row with padding characters (like X) so every column has equal height.',
      'Number the columns according to alphabetical or numeric order of your key.',
      'Read each column from top to bottom following key rank 1, 2, 3... to produce the ciphertext.',
    ],
    rules: [
      {
        title: 'Columns are read in sorted key order',
        detail: 'For key "3142" or "ZEBRA", read column labeled 1 (lowest rank) first, then 2, 3, and so on.',
      },
      {
        title: 'Rectangle must be completely filled',
        detail: 'Always pad short final rows with filler letters (e.g. X) so decryption can divide ciphertext evenly by column count.',
      },
    ],
    keyTakeaway: 'Writes text into a grid row-by-row, then reads columns out in key-sorted order.',
  },

  'product-cipher': {
    overview:
      'Product Cipher chains a substitution step (changing letters) with a transposition step (scrambling positions) because combining both creates far stronger security than either one alone.',
    howItWorks: [
      'Stage 1 (Confusion / Substitution): Shift each plaintext character using a Caesar shift key.',
      'Pad the shifted text if needed to form a clean grid.',
      'Stage 2 (Diffusion / Transposition): Write the shifted letters row-by-row into a grid and read out columns in key order.',
      'To decrypt, undo stages in strict reverse order: undo column transposition first, then subtract the Caesar shift.',
    ],
    rules: [
      {
        title: 'Decryption runs in reverse stage order',
        detail: 'If encryption does Substitution -> Transposition, decryption MUST do Inverse Transposition -> Inverse Substitution.',
      },
      {
        title: 'Confusion + Diffusion principle',
        detail: 'Claude Shannon showed alternating substitution and permutation across multiple rounds is how modern ciphers like DES and AES work.',
      },
    ],
    keyTakeaway: 'Chains substitution + transposition so neither simple frequency counting nor anagramming works easily alone.',
  },

  // =========================================================================
  // UNIT 1: SYMMETRIC CIPHER MODES
  // =========================================================================
  'ecb-mode': {
    overview:
      'Electronic Codebook (ECB) is the simplest block mode: it cuts a message into fixed blocks and encrypts every block independently with the same secret key.',
    howItWorks: [
      'Pad the plaintext if needed and split it into equal-sized blocks P₁, P₂, ..., Pₘ.',
      'Pass each block Pᵢ straight into the block cipher E_K(Pᵢ) using the exact same key K.',
      'Join the encrypted outputs C₁, C₂, ..., Cₘ together—all blocks can be encrypted in parallel.',
    ],
    rules: [
      {
        title: 'Identical plaintext blocks produce identical ciphertext blocks',
        detail: 'If P₁ = P₂, then C₁ = C₂—which leaks repeating patterns (like the famous ECB penguin image).',
      },
      {
        title: 'No Initialization Vector (IV)',
        detail: 'Because blocks are not linked together, attackers can also swap, drop, or replay ciphertext blocks undetected.',
      },
    ],
    keyTakeaway: 'Fast and parallelizable, but never hide real multi-block data with ECB because repeating blocks stay visible.',
  },

  'cbc-mode': {
    overview:
      'Cipher Block Chaining (CBC) fixes ECB’s pattern leak by mixing each plaintext block with the previous ciphertext block using XOR before encrypting it.',
    howItWorks: [
      'Start with a random, unpredictable Initialization Vector (IV) the same size as one block.',
      'XOR the first plaintext block with the IV, then encrypt it with key K: C₁ = E_K(P₁ ⊕ IV).',
      'For every later block, XOR it with the previous ciphertext block before encrypting: Cᵢ = E_K(Pᵢ ⊕ Cᵢ₋₁).',
      'To decrypt, decrypt each block independently and XOR out the previous ciphertext block (or IV): Pᵢ = D_K(Cᵢ) ⊕ Cᵢ₋₁.',
    ],
    rules: [
      {
        title: 'IV must be random and unpredictable',
        detail: 'Reusing an IV with the same first block leaks whether two messages start identically; predictable IVs enable chosen-plaintext attacks.',
      },
      {
        title: 'Encryption is sequential; decryption is parallel',
        detail: 'C₁ is needed before C₂ can be computed, whereas during decryption all Cᵢ blocks are already available.',
      },
    ],
    keyTakeaway: 'Chains blocks via Cᵢ₋₁ ⊕ Pᵢ before encryption so identical blocks look completely random.',
  },

  'cfb-mode': {
    overview:
      'Cipher Feedback (CFB) turns a block cipher into a stream cipher: instead of encrypting plaintext directly, it encrypts the previous ciphertext block and XORs the result with plaintext.',
    howItWorks: [
      'Load an Initialization Vector (IV) into the input shift register.',
      'Encrypt the register value using E_K (note: decryption NEVER uses D_K!).',
      'XOR that encrypted output with the plaintext block to produce ciphertext: Cᵢ = Pᵢ ⊕ E_K(Cᵢ₋₁).',
      'Feed the resulting ciphertext block Cᵢ into the register for the next step.',
    ],
    rules: [
      {
        title: 'Uses forward cipher E_K for BOTH encryption and decryption',
        detail: 'You never need the block-cipher inverse D_K, because XORing the same E_K(Cᵢ₋₁) keystream undoes encryption.',
      },
      {
        title: 'Unique IV required per key',
        detail: 'Encrypting two messages with the same key and IV reuses the first keystream block, leaking P₁ ⊕ P₂.',
      },
    ],
    keyTakeaway: 'Encrypts the previous ciphertext block and XORs with plaintext—turning any block cipher into a stream cipher.',
  },

  'ofb-mode': {
    overview:
      'Output Feedback (OFB) creates an independent keystream by repeatedly feeding the block cipher’s own output back into its input, then XORing that stream with plaintext.',
    howItWorks: [
      'Start with a unique IV (nonce) and encrypt it: O₁ = E_K(IV).',
      'Feed O₁ back into the cipher—NOT the ciphertext—to generate the next keystream block: Oᵢ = E_K(Oᵢ₋₁).',
      'XOR each plaintext block with its matching keystream block: Cᵢ = Pᵢ ⊕ Oᵢ.',
      'To decrypt, generate the exact same Oᵢ sequence and XOR with Cᵢ.',
    ],
    rules: [
      {
        title: 'IV must NEVER repeat under the same key',
        detail: 'Because the keystream O₁, O₂, ... depends only on IV and K, repeating an IV reuses the entire keystream (breaking confidentiality via C ⊕ C′ = P ⊕ P′).',
      },
      {
        title: 'No error propagation across blocks',
        detail: 'Flipping 1 bit in ciphertext Cᵢ flips only that exact same bit in plaintext Pᵢ, without corrupting neighboring blocks.',
      },
    ],
    keyTakeaway: 'Keystream depends strictly on IV and key (precomputable before plaintext arrives), never on message content.',
  },

  'ctr-mode': {
    overview:
      'Counter Mode (CTR) turns a block cipher into a fast, fully parallel stream cipher by encrypting incrementing Nonce + Counter numbers and XORing those outputs with plaintext.',
    howItWorks: [
      'Combine a unique message Nonce with a block counter starting at 0 (or 1): Counterᵢ = Nonce || i.',
      'Encrypt each Counterᵢ independently using the secret key to form keystream blocks: Sᵢ = E_K(Nonce || i).',
      'XOR each plaintext block with its matching keystream block: Cᵢ = Pᵢ ⊕ Sᵢ.',
      'To decrypt, compute the exact same Sᵢ = E_K(Nonce || i) and XOR with Cᵢ.',
    ],
    rules: [
      {
        title: 'CRITICAL: Never reuse a (Key, Nonce) pair',
        detail: 'Reusing a Nonce under the same key generates the exact same keystream Sᵢ, allowing an attacker to XOR two ciphertexts and recover P₁ ⊕ P₂.',
      },
      {
        title: '100% parallel & random-access',
        detail: 'Every block i can be encrypted or decrypted in any order—even block #1,000,000—without waiting for earlier blocks.',
      },
    ],
    keyTakeaway: 'Modern favorite: encrypts Nonce||Counter blocks in parallel and XORs with data—never reuse a Nonce.',
  },

  // =========================================================================
  // UNIT 2: DES, AES, BLOWFISH
  // =========================================================================
  des: {
    overview:
      'DES (Data Encryption Standard) encrypts a 64-bit block by splitting it into Left and Right 32-bit halves and scrambling them through 16 Feistel rounds using a 56-bit effective key.',
    howItWorks: [
      'Permute the 64-bit plaintext block using the Initial Permutation (IP) and split it into 32-bit halves L₀ and R₀.',
      'Generate sixteen 48-bit round subkeys K₁..K₁₆ from the 64-bit key.',
      'Run 16 rounds: keep Lᵢ = Rᵢ₋₁, and compute Rᵢ = Lᵢ₋₁ ⊕ f(Rᵢ₋₁, Kᵢ).',
      'After Round 16, swap the two halves (R₁₆ || L₁₆) and apply Final Permutation IP⁻¹ to emit 64-bit ciphertext.',
    ],
    rules: [
      {
        title: '56-bit effective key (8 parity bits ignored)',
        detail: 'Every 8th bit of the 64-bit key (bits 8, 16, ..., 64) is dropped by PC-1, leaving 56 active key bits.',
      },
      {
        title: 'Same structure encrypts & decrypts',
        detail: 'Because Feistel XOR cancels Lᵢ₋₁ out cleanly, decryption runs the exact same 16 rounds using subkeys in reverse order (K₁₆ down to K₁).',
      },
      {
        title: 'Legacy security warning',
        detail: 'A 56-bit key (2⁵⁶ possibilities) can be brute-forced quickly today—use AES or Triple-DES instead.',
      },
    ],
    keyTakeaway: '16-round Feistel cipher over 64-bit blocks; symmetric structure means reversing subkeys decrypts.',
  },

  'des-key-generation': {
    overview:
      'DES Key Generation turns one 64-bit key into 16 separate 48-bit subkeys—one for each round—by dropping parity bits, rotating halves left, and compressing bits.',
    howItWorks: [
      'Pass the 64-bit key through Permuted Choice 1 (PC-1) to drop the 8 parity bits and split into two 28-bit halves: C₀ and D₀.',
      'For each round i (1 to 16), rotate C and D left by either 1 or 2 bits according to the DES shift schedule.',
      'Pass the combined 56-bit pair (Cᵢ || Dᵢ) through Permuted Choice 2 (PC-2) to select 48 bits as subkey Kᵢ.',
    ],
    rules: [
      {
        title: 'Fixed rotation schedule',
        detail: 'Rounds 1, 2, 9, and 16 shift left by 1 bit; all other rounds (3–8, 10–15) shift left by 2 bits.',
      },
      {
        title: 'Total shifts equal 28 (full circle)',
        detail: 'All 16 shifts sum to 1+1+2×6+1+2×6+1 = 28, so C₁₆ = C₀ and D₁₆ = D₀ at the end of Round 16.',
      },
    ],
    keyTakeaway: 'PC-1 (64→56 bits) + cyclic left shifts (1 or 2 bits) + PC-2 (56→48 bits) creates K₁..K₁₆.',
  },

  'des-encryption': {
    overview:
      'DES Encryption walks forward through all 16 rounds from Initial Permutation (IP) to Final Permutation (IP⁻¹), building up diffusion across every bit of the 64-bit block.',
    howItWorks: [
      'Reorder the 64 plaintext bits with IP and divide into L₀ (32 bits) and R₀ (32 bits).',
      'In each round i from 1 to 16, run Rᵢ₋₁ and Kᵢ through round function f, then XOR with Lᵢ₋₁.',
      'Update Lᵢ = Rᵢ₋₁ and Rᵢ = Lᵢ₋₁ ⊕ f(Rᵢ₋₁, Kᵢ).',
      'Swap halves after Round 16 (R₁₆ || L₁₆) and pass through IP⁻¹ for the final 64-bit ciphertext.',
    ],
    rules: [
      {
        title: 'Wait—swap only once at the end!',
        detail: 'Rounds 1..16 move R into L naturally; after Round 16 you swap (R₁₆ || L₁₆) so decryption with K₁₆ can immediately reverse Round 16.',
      },
      {
        title: 'Subkeys apply forward K₁ → K₁₆',
        detail: 'Round 1 uses K₁, Round 2 uses K₂, continuing sequentially up to K₁₆ in Round 16.',
      },
    ],
    keyTakeaway: 'Forward DES applies IP, feeds subkeys K₁ through K₁₆ across 16 Feistel rounds, swaps halves, and ends with IP⁻¹.',
  },

  'des-decryption': {
    overview:
      'DES Decryption recovers the exact 64-bit plaintext without inverting S-boxes or function f—simply by running the identical Feistel machine with subkeys K₁₆ down to K₁.',
    howItWorks: [
      'Apply Initial Permutation IP to the 64-bit ciphertext to get L′₀ = R₁₆ and R′₀ = L₁₆.',
      'In each decryption round, feed subkeys in reverse order starting with K₁₆ down to K₁.',
      'Because Rᵢ₋₁ ⊕ f(Rᵢ₋₁) cancels cleanly, each round peels off one encryption round.',
      'After Round 16, swap halves and apply IP⁻¹ to recover the original plaintext.',
    ],
    rules: [
      {
        title: 'Reversed subkey order (K₁₆ → K₁)',
        detail: 'The only difference from encryption is feeding K₁₆ first and K₁ last—every S-box, expansion, and XOR stays identical.',
      },
      {
        title: 'Why f never needs an inverse',
        detail: 'XORing the same f(R, K) twice cancels to zero ((L ⊕ f(R,K)) ⊕ f(R,K) = L), even though S-boxes compress 6 bits into 4 bits.',
      },
    ],
    keyTakeaway: 'Run the exact same DES steps with subkeys reversed (K₁₆..K₁) to undo all 16 rounds automatically.',
  },

  'des-round-function': {
    overview:
      'The DES Round Function f(R, K) is the engine inside each round: it expands a 32-bit half to 48 bits, mixes it with the subkey, runs 8 non-linear S-boxes, and shuffles the output.',
    howItWorks: [
      'Expansion (E): Expand the 32-bit R half into 48 bits by duplicating boundary bits across eight 6-bit chunks.',
      'Key Mixing: XOR the 48-bit expanded R with the 48-bit round subkey Kᵢ.',
      'Substitution (S-boxes): Split the 48 bits into eight 6-bit chunks and send chunk j into lookup table Sⱼ (6 bits → 4 bits).',
      'Permutation (P-box): Shuffle the resulting 32 bits through P so S-box outputs spread across different S-boxes in the next round.',
    ],
    rules: [
      {
        title: 'How S-box row & column bits work',
        detail: 'For each 6-bit input (b₁ b₂ b₃ b₄ b₅ b₆): the outer two bits (b₁ b₆) pick the Row (0–3), and the inner four bits (b₂ b₃ b₄ b₅) pick the Column (0–15).',
      },
      {
        title: 'Only non-linear step in DES',
        detail: 'E, XOR, and P are all linear; without the 8 S-boxes, DES could be solved instantly with linear algebra.',
      },
    ],
    keyTakeaway: 'Expand (32→48) -> XOR key -> 8 S-boxes (6→4 bits using outer bits for row, inner 4 for col) -> P-box shuffle.',
  },

  aes: {
    overview:
      'AES-128 encrypts a 128-bit block arranged as a 4×4 grid of bytes by repeating 10 rounds of four crisp transformations: SubBytes, ShiftRows, MixColumns, and AddRoundKey.',
    howItWorks: [
      'Arrange the 16 plaintext bytes column-by-column into a 4×4 State grid and XOR with initial round key K₀ (AddRoundKey).',
      'For Rounds 1 to 9, apply all 4 steps in order: SubBytes -> ShiftRows -> MixColumns -> AddRoundKey.',
      'In the final Round 10, skip MixColumns and run only SubBytes -> ShiftRows -> AddRoundKey.',
      'Read the final 4×4 State matrix column-by-column as the 128-bit ciphertext.',
    ],
    rules: [
      {
        title: 'Column-major State layout',
        detail: 'Bytes 0..3 fill Column 0 (top to bottom), bytes 4..7 fill Column 1, and so on—not left-to-right across Row 0.',
      },
      {
        title: 'Round count depends on key length',
        detail: 'AES-128 uses 10 rounds, AES-192 uses 12 rounds, and AES-256 uses 14 rounds.',
      },
      {
        title: 'Final round omits MixColumns',
        detail: 'MixColumns adds no extra security in the very last round and omitting it keeps encryption and decryption steps cleanly symmetric.',
      },
    ],
    keyTakeaway: 'Transforms a 4×4 byte grid across 10 rounds (SubBytes, ShiftRows, MixColumns, AddRoundKey), omitting MixColumns in Round 10.',
  },

  'aes-key-expansion': {
    overview:
      'AES Key Expansion takes one 16-byte (4-word) key and expands it into 44 four-byte words—giving 11 distinct 4×4 round keys (K₀ through K₁₀).',
    howItWorks: [
      'Copy the original 16-byte key into the first 4 words: w[0], w[1], w[2], w[3].',
      'Generate every later word w[i] by XORing w[i−4] with w[i−1].',
      'Whenever i is a multiple of 4 (every new round key start), transform w[i−1] first using RotWord, SubWord (S-box), and XOR with round constant Rcon[i/4].',
    ],
    rules: [
      {
        title: 'The g() function runs every 4th word (i % 4 == 0)',
        detail: '1) RotWord rotates 4 bytes left by 1; 2) SubWord passes each byte through the AES S-box; 3) XOR the first byte with Rcon[round].',
      },
      {
        title: 'Round constants Rcon break symmetry',
        detail: 'Rcon adds a round-specific constant (powers of 2 in GF(2⁸)) so different rounds cannot produce identical subkey schedules.',
      },
    ],
    keyTakeaway: 'Expands 4 initial words into 44 words (11 round keys), running RotWord + SubWord + Rcon every 4th word.',
  },

  'aes-subbytes': {
    overview:
      'AES SubBytes replaces every byte in the 4×4 state grid independently using the invertible Rijndael S-box lookup table to create non-linear confusion.',
    howItWorks: [
      'Take a byte in hex (for example, 0x53: first digit 5, second digit 3).',
      'Use the left hex nibble (5) as the S-box Row and the right hex nibble (3) as the Column.',
      'Replace the byte with the 1-byte value stored at S-Box[row][col] (for 0x53 -> 0xED).',
      'Repeat across all 16 cells of the 4×4 State grid.',
    ],
    rules: [
      {
        title: 'Each byte is replaced independently',
        detail: 'Neighbors do not affect each other in SubBytes—the math combines multiplicative inversion in GF(2⁸) plus an affine bit transform.',
      },
      {
        title: '100% invertible (InvSubBytes)',
        detail: 'Every possible byte 0x00..0xFF maps to a unique output byte, so decryption uses the exact inverse S-box table.',
      },
    ],
    keyTakeaway: 'Non-linear byte lookup: left hex digit picks S-box row, right hex digit picks column.',
  },

  'aes-shiftrows': {
    overview:
      'AES ShiftRows slides each row of the 4×4 State matrix cyclically to the left by its row number, scattering bytes across different columns.',
    howItWorks: [
      'Leave Row 0 completely unshifted (shift = 0 bytes).',
      'Rotate Row 1 left by 1 byte (so column 0 moves to column 3).',
      'Rotate Row 2 left by 2 bytes.',
      'Rotate Row 3 left by 3 bytes (same as rotating right by 1 byte).',
    ],
    rules: [
      {
        title: 'Row i shifts left by i positions (0, 1, 2, 3)',
        detail: 'This guarantees that the 4 bytes of any single column are spread into all 4 different columns before MixColumns runs.',
      },
      {
        title: 'Decryption shifts right instead',
        detail: 'InvShiftRows rotates rows 0, 1, 2, 3 cyclically to the right by 0, 1, 2, 3 bytes.',
      },
    ],
    keyTakeaway: 'Rotates Rows 0, 1, 2, 3 left by 0, 1, 2, 3 bytes so columns mix horizontally.',
  },

  'aes-mixcolumns': {
    overview:
      'AES MixColumns mixes the 4 bytes inside each column together using special finite-field math so changing even 1 byte in a column changes all 4 bytes of that column.',
    howItWorks: [
      'Take one 4-byte column [s₀, s₁, s₂, s₃] at a time.',
      'Multiply it by AES’s fixed 4×4 constant matrix (entries 01, 02, 03) using XOR for addition.',
      'Whenever multiplying a byte by 02 overflows 8 bits, reduce it modulo the AES polynomial 0x1B (xtime rule).',
      'Store the 4 new bytes back into the same column.',
    ],
    rules: [
      {
        title: 'XOR replaces + and xtime handles ×2 in GF(2⁸)',
        detail: 'To multiply a byte by 02: shift left 1 bit, and if its original top bit (0x80) was 1, XOR with 0x1B.',
      },
      {
        title: 'Skipped in the final AES round',
        detail: 'MixColumns runs in Rounds 1..9 and is intentionally omitted in Round 10.',
      },
    ],
    keyTakeaway: 'Blends all 4 bytes inside every column over GF(2⁸) using shift+0x1B (xtime) and XOR.',
  },

  'aes-addroundkey': {
    overview:
      'AES AddRoundKey is the step where the secret key actually enters the encryption—by bitwise XORing every byte of the 4×4 State grid with the matching byte of that round’s subkey.',
    howItWorks: [
      'Take the current 4×4 State byte matrix and the 4×4 Round Key K_round.',
      'For every cell (row, col), compute state[row][col] ⊕ roundKey[row][col].',
      'Write the XORed bytes back into the State grid.',
    ],
    rules: [
      {
        title: 'Only step that directly uses the secret key',
        detail: 'SubBytes, ShiftRows, and MixColumns use fixed public rules; AddRoundKey makes the output depend on the secret key.',
      },
      {
        title: 'Runs 11 times in AES-128 (and is its own inverse)',
        detail: 'AddRoundKey runs once before Round 1 (whitening with K₀) and once at the end of Rounds 1..10; applying XOR with K again undoes it cleanly.',
      },
    ],
    keyTakeaway: 'Bitwise XORs every State byte with the matching Round Key byte—its own exact inverse.',
  },

  blowfish: {
    overview:
      'Blowfish is a fast 64-bit, 16-round Feistel block cipher whose key schedule builds key-dependent lookup tables (P-array and four S-boxes) from the fractional digits of π.',
    howItWorks: [
      'Initialize the 18 subkeys P[0..17] and four 256-entry S-boxes using hex digits of π (no magic "nothing up my sleeve" constants).',
      'XOR your variable-length key (32–448 bits) cyclically into P, then self-encrypt zero blocks 521 times to replace P and S with key-dependent values.',
      'Encrypt a 64-bit block by splitting into Left (L) and Right (R) 32-bit halves and running 16 Feistel rounds with F(L) and XOR.',
      'After 16 rounds, swap back and XOR L with P[17] and R with P[16] to output ciphertext.',
    ],
    rules: [
      {
        title: 'Key setup runs 521 Blowfish encryptions upfront',
        detail: 'Slow key setup resists brute-force key guessing, while encrypting data afterward is very fast in 32-bit software.',
      },
      {
        title: 'Feistel F-function splits L into 4 bytes',
        detail: 'L is split into 4 bytes to look up four S-boxes: F(L) = ((S1[a] + S2[b] mod 2³²) ⊕ S3[c]) + S4[d] mod 2³².',
      },
      {
        title: '64-bit block size limitation',
        detail: 'Like DES, Blowfish’s 64-bit blocks leak patterns after ~4 GB under one key—Bruce Schneier later designed Twofish/AES for 128-bit blocks.',
      },
    ],
    keyTakeaway: '16-round Feistel cipher using key-dependent π-seeded S-boxes and subkeys.',
  },

  // =========================================================================
  // UNIT 3: NUMBER THEORY & PUBLIC-KEY CRYPTOGRAPHY
  // =========================================================================
  'euclidean-algorithm': {
    overview:
      'The Euclidean Algorithm finds the Greatest Common Divisor (GCD)—the largest positive integer that divides both numbers a and b evenly—using fast repeated division remainders.',
    howItWorks: [
      'Take two non-negative integers a and b (with a ≥ b).',
      'Divide a by b to get the remainder r = a mod b.',
      'Replace (a, b) with (b, r) and repeat.',
      'The moment the remainder becomes 0, stop—the last non-zero divisor is gcd(a, b).',
    ],
    rules: [
      {
        title: 'Core identity: gcd(a, b) = gcd(b, a mod b)',
        detail: 'Any common divisor of a and b also divides their remainder (a − q·b), shrinking the problem dramatically on every step.',
      },
      {
        title: 'Coprime check: gcd(a, b) = 1',
        detail: 'When the algorithm finishes at 1, a and b share no factors > 1 ("relatively prime"), which guarantees modular inverses exist.',
      },
    ],
    keyTakeaway: 'Replace (a, b) with (b, a mod b) until b hits 0; the remaining value is gcd(a, b).',
  },

  'extended-euclidean-algorithm': {
    overview:
      'The Extended Euclidean Algorithm not only finds gcd(a, b), it also finds integers s and t such that a·s + b·t = gcd(a, b)—which is how RSA computes private key d.',
    howItWorks: [
      'Run the standard division steps q = ⌊r₁ / r₂⌋ and r = r₁ mod r₂.',
      'Simultaneously track coefficient pairs (s₁, s₂) starting at (1, 0) and (t₁, t₂) starting at (0, 1).',
      'Update them on every row using s = s₁ − q·s₂ and t = t₁ − q·t₂.',
      'When r₂ reaches 0, s₁ and t₁ satisfy Bézout’s identity; if gcd = 1, (s₁ mod m) is the modular inverse of a mod m.',
    ],
    rules: [
      {
        title: 'Inverse exists if and only if gcd(a, m) = 1',
        detail: 'If gcd(a, m) > 1, a has NO modular inverse modulo m—that is why RSA requires gcd(e, φ(n)) = 1.',
      },
      {
        title: 'Fix negative coefficients modulo m',
        detail: 'If Bézout gives a negative s₁, add m (s₁ mod m) so the modular inverse is a positive integer in [1, m−1].',
      },
    ],
    keyTakeaway: 'Tracks quotients alongside division steps to find Bézout coefficients and compute exact modular inverses.',
  },

  'fermats-little-theorem': {
    overview:
      'Fermat’s Little Theorem gives a neat shortcut for powers modulo a prime number p: raising an integer a to the power (p − 1) always gives remainder 1 mod p (when p does not divide a).',
    howItWorks: [
      'Pick a prime number p and any integer a not divisible by p.',
      'Compute a^(p−1) mod p using fast binary exponentiation (square-and-multiply).',
      'Notice the remainder always lands cleanly on 1 (mod p).',
      'Use that fact to shrink huge exponents (a^k ≡ a^(k mod (p−1)) mod p) or find inverses via a^(p−2) mod p.',
    ],
    rules: [
      {
        title: 'Two strict requirements: p must be prime AND gcd(a, p) = 1',
        detail: 'If a is a multiple of p, a^(p−1) ≡ 0 (mod p); if p is composite, the result usually fails to equal 1.',
      },
      {
        title: 'Instant prime-modulus inverse',
        detail: 'Because a · a^(p−2) = a^(p−1) ≡ 1 (mod p), the inverse of a mod p is simply a^(p−2) mod p.',
      },
    ],
    keyTakeaway: 'For prime p and a not divisible by p: a^(p−1) ≡ 1 (mod p), shrinking exponents and computing inverses.',
  },

  'eulers-theorem': {
    overview:
      'Euler’s Theorem generalizes Fermat’s Little Theorem from prime numbers to any modulus n using Euler’s totient φ(n)—and forms the mathematical engine that makes RSA decryption recover the original message.',
    howItWorks: [
      'Count how many integers in {1..n−1} share no common factor with n—this count is φ(n) (for n = p·q primes, φ(n) = (p−1)(q−1)).',
      'Confirm that base a and modulus n are coprime: gcd(a, n) = 1.',
      'Compute a^φ(n) mod n by repeated squaring.',
      'Verify the result equals 1 (mod n), proving a^(k·φ(n) + 1) ≡ a (mod n).',
    ],
    rules: [
      {
        title: 'Requires gcd(a, n) = 1',
        detail: 'Unlike prime moduli, if a shares a prime factor with composite n, Euler’s congruence does not necessarily yield 1.',
      },
      {
        title: 'Totient shortcuts',
        detail: 'For prime p, φ(p) = p − 1. For distinct primes p and q, φ(p·q) = (p − 1)(q − 1).',
      },
    ],
    keyTakeaway: 'If gcd(a, n) = 1, then a^φ(n) ≡ 1 (mod n)—the exact theorem proving RSA encryption and decryption cancel out.',
  },

  'chinese-remainder-theorem': {
    overview:
      'The Chinese Remainder Theorem (CRT) lets you rebuild one unique larger number x from its smaller remainders modulo several coprime numbers—often speeding up RSA decryption 4×.',
    howItWorks: [
      'List your congruences x ≡ aᵢ (mod mᵢ) and multiply all moduli together: M = m₁ · m₂ · ... · mₖ.',
      'For each equation i, compute Mᵢ = M / mᵢ (product of all OTHER moduli).',
      'Find the modular inverse yᵢ = Mᵢ⁻¹ mod mᵢ via Extended Euclidean Algorithm.',
      'Sum all pieces modulo M: x = (Σ aᵢ · Mᵢ · yᵢ) mod M.',
    ],
    rules: [
      {
        title: 'Moduli MUST be pairwise coprime',
        detail: 'Every pair (mᵢ, mⱼ) must satisfy gcd(mᵢ, mⱼ) = 1 so every Mᵢ⁻¹ mod mᵢ exists and guarantees a unique answer mod M.',
      },
      {
        title: 'Verify every remainder at the end',
        detail: 'Reducing your final answer x modulo each mᵢ must match every original aᵢ.',
      },
    ],
    keyTakeaway: 'Splits big mod-M math into tiny independent mod-mᵢ pieces and stitches them back uniquely via Mᵢ and inverses.',
  },

  'trial-division-primality': {
    overview:
      'Trial Division checks whether a number n is prime in the most direct way possible: testing whether any integer up to √n divides n evenly.',
    howItWorks: [
      'Reject numbers below 2 (not prime); return Prime immediately for n = 2.',
      'Check if n is even (divisible by 2); if so and n > 2, stop and report Composite.',
      'Test odd divisors d = 3, 5, 7, ... up to ⌊√n⌋.',
      'If any d divides n evenly (n mod d = 0), n is Composite with factor d; if none do, n is 100% Prime.',
    ],
    rules: [
      {
        title: 'Why stopping at √n works',
        detail: 'Every composite number n = a · b must have at least one factor ≤ √n (otherwise a·b would exceed √n · √n = n).',
      },
      {
        title: 'Deterministic but slow for big keys',
        detail: 'Exact for small numbers, yet checking up to √n takes way too long for 2048-bit RSA primes (where probabilistic tests are used).',
      },
    ],
    keyTakeaway: 'Test divisors up to ⌊√n⌋: finding one divisor proves Composite, finding none proves Prime.',
  },

  'fermat-primality-test': {
    overview:
      'Fermat Primality Test quickly spots composite numbers by plugging random bases a into Fermat’s Little Theorem: if a^(n−1) mod n is NOT 1, n is guaranteed composite.',
    howItWorks: [
      'Pick a random witness base a between 2 and n − 2.',
      'First check gcd(a, n): if > 1, n shares a factor and is immediately Composite.',
      'Compute a^(n−1) mod n.',
      'If the result is ≠ 1, a is a witness proving n is Composite; if it equals 1 across multiple bases, n is "probably prime".',
    ],
    rules: [
      {
        title: 'Asymmetric verdict rule',
        detail: 'Failing a^(n−1) ≡ 1 (mod n) PROVES n is composite with 100% certainty; passing only says "probably prime".',
      },
      {
        title: 'Watch out for Carmichael numbers (like 561)',
        detail: 'Rare composite numbers like 561 pass Fermat’s test for every base coprime to n—real libraries use Miller-Rabin instead.',
      },
    ],
    keyTakeaway: 'If a^(n−1) mod n ≠ 1, n is definitely composite; passing multiple bases suggests prime (except rare Carmichael numbers).',
  },

  'rsa-algorithm': {
    overview:
      'RSA lets anyone encrypt messages using a person’s public key (e, n), while only the owner of the matching private key (d, n) can decrypt them.',
    howItWorks: [
      'KeyGen: Choose two distinct primes p and q, compute modulus n = p·q and totient φ(n) = (p−1)(q−1).',
      'Pick public exponent e coprime to φ(n), then use Extended Euclid to solve private exponent d = e⁻¹ mod φ(n).',
      'Encrypt: Convert message integer M < n and compute C = M^e mod n using public key (e, n).',
      'Decrypt: Recover the original message with private key d: M = C^d mod n.',
    ],
    rules: [
      {
        title: 'Rule 1: Message M must be strictly smaller than n (0 ≤ M < n)',
        detail: 'Modular math wraps around n; if M ≥ n, decryption recovers M mod n instead of M.',
      },
      {
        title: 'Rule 2: Public exponent e must satisfy gcd(e, φ(n)) = 1',
        detail: 'Only when e and (p−1)(q−1) share no common factors does private inverse d exist.',
      },
      {
        title: 'Rule 3: Keep p, q, φ(n), and d secret',
        detail: 'Publicly sharing (e, n) is safe only when n is too large (≥ 2048 bits) to factor back into p and q.',
      },
    ],
    keyTakeaway: 'Public (e, n) locks C = M^e mod n; private (d, n) unlocks M = C^d mod n using e·d ≡ 1 mod φ(n).',
  },

  'diffie-hellman': {
    overview:
      'Diffie-Hellman lets Alice and Bob agree on the exact same secret number over a completely public network where anyone can listen—without ever sending that secret across the wire.',
    howItWorks: [
      'Public setup: Agree openly on a large prime p and generator g.',
      'Alice picks secret a and sends public value A = g^a mod p; Bob picks secret b and sends B = g^b mod p.',
      'Alice raises Bob’s public B to her secret a: K = B^a mod p.',
      'Bob raises Alice’s public A to his secret b: K = A^b mod p—both arrive at g^(ab) mod p!',
    ],
    rules: [
      {
        title: 'Secrets a and b never leave their owner’s device',
        detail: 'An eavesdropper sees p, g, A, and B, but computing a from g^a mod p (Discrete Logarithm) is infeasible for large primes.',
      },
      {
        title: 'Requires authentication to stop Man-in-the-Middle attacks',
        detail: 'Unauthenticated Diffie-Hellman cannot tell whether A truly came from Alice—real protocols (like TLS) sign keys with certificates.',
      },
    ],
    keyTakeaway: 'Both sides mix public values with their private exponents so (g^b)^a = (g^a)^b mod p without sharing a or b.',
  },

  // =========================================================================
  // UNIT 4: HASH FUNCTIONS & DIGITAL SIGNATURES
  // =========================================================================
  'xor-hash': {
    overview:
      'Simple XOR Hash compresses a message into one fixed 32-bit fingerprint by XORing consecutive 32-bit blocks together—shown here mainly to demonstrate why naive hashing is insecure.',
    howItWorks: [
      'Start a 32-bit hash register H at 0x00000000.',
      'Pad and break the message into 32-bit (4-byte) blocks M₁, M₂, ...',
      'XOR each block into the running register: H = H ⊕ Mᵢ.',
      'Emit final register H as the fixed-size digest.',
    ],
    rules: [
      {
        title: 'Bit positions never mix (zero avalanche)',
        detail: 'Bit 5 of block Mᵢ only affects bit 5 of the final hash; flipping 1 bit changes only 1 bit instead of ~50%.',
      },
      {
        title: 'Easy to forge collisions',
        detail: 'Swapping two blocks or flipping the same bit in two blocks leaves the final XOR hash unchanged.',
      },
    ],
    keyTakeaway: 'Teaches basic compression, while proving pure XOR hashing fails collision resistance and avalanche.',
  },

  'addition-hash': {
    overview:
      'Simple Addition Hash adds message blocks modulo 2³² so carry bits ripple leftward—improving slightly on XOR while still falling far short of real cryptographic hashes.',
    howItWorks: [
      'Initialize a 32-bit accumulator H = 0.',
      'Split the input message into 32-bit unsigned integer blocks M₁, M₂, ...',
      'Add each block to H and discard overflow above 32 bits: H = (H + Mᵢ) mod 2³².',
      'Output the 32-bit sum as the digest.',
    ],
    rules: [
      {
        title: 'Carries ripple left only, not right',
        detail: 'Adding introduces carries toward higher bits, yet modifying high-order bits never diffuses downward into lower bits.',
      },
      {
        title: 'Addition is commutative (M₁ + M₂ = M₂ + M₁)',
        detail: 'Reordering message blocks produces the exact same hash digest—failing cryptographic integrity.',
      },
    ],
    keyTakeaway: 'Modular addition creates carry propagation, yet commutative sums still make collisions and reordering trivial.',
  },

  'cbc-hash': {
    overview:
      'CBC-based Hash feeds message blocks sequentially through a block cipher chained by XOR, outputting only the final encrypted block as a fixed-size fingerprint.',
    howItWorks: [
      'Initialize chaining state H₀ = 0 (zero block).',
      'XOR the previous state Hᵢ₋₁ with the current message block Mᵢ.',
      'Encrypt the XORed result through cipher E_K to get the next state: Hᵢ = E_K(Hᵢ₋₁ ⊕ Mᵢ).',
      'Discard intermediate states and emit only the final block Hₘ.',
    ],
    rules: [
      {
        title: 'Length-extension caveat for variable messages',
        detail: 'Plain CBC-MAC is only safe for fixed-length messages or when message length is encoded upfront or encrypted at the end.',
      },
      {
        title: 'Block cipher provides real avalanche',
        detail: 'Unlike raw XOR/Addition hashes, E_K mixes bits non-linearly across every bit position of Hᵢ.',
      },
    ],
    keyTakeaway: 'Chains Hᵢ = E_K(Hᵢ₋₁ ⊕ Mᵢ) across all blocks and outputs the last block as a digest / MAC.',
  },

  'sha-1': {
    overview:
      'SHA-1 digests any message into a 160-bit (40 hex char) fingerprint by padding it to 512-bit blocks and scrambling five 32-bit registers across 80 rounds.',
    howItWorks: [
      'Pad the message with a single "1" bit (0x80 byte), zeros, and the 64-bit original bit length so total bits are a multiple of 512.',
      'Expand the 16 input words into 80 message-schedule words W[0..79] using left bit rotations.',
      'Start 5 registers (a, b, c, d, e) from fixed initial hash constants H₀..H₄.',
      'Run 80 rounds mixing registers with round-specific bit functions f_t and constants K_t, then add back to H₀..H₄.',
    ],
    rules: [
      {
        title: '4 round phases across 80 steps',
        detail: 'Rounds 0–19 use Ch, 20–39 use Parity, 40–59 use Maj, and 60–79 use Parity again, each with its own constant K_t.',
      },
      {
        title: 'Deprecated for signatures & certificates',
        detail: 'Practical collision attacks against SHA-1 exist (SHAttered, 2017); use SHA-256 or SHA-3 in modern systems.',
      },
    ],
    keyTakeaway: '512-bit blocks × 80 rounds over five 32-bit words -> 160-bit digest (now collision-broken; learn for history, use SHA-256).',
  },

  'sha-256': {
    overview:
      'SHA-256 converts any input—1 letter or an entire book—into a unique-looking 256-bit (64 hex character) fingerprint where changing 1 input bit flips roughly half the output bits.',
    howItWorks: [
      'Pad the message (append 0x80, zeros, and 64-bit message bit-length) into exact 512-bit blocks.',
      'Expand 16 block words into 64 words W[0..63] using bit rotations and shifts (σ₀, σ₁).',
      'Initialize eight 32-bit state registers (a..h) from fractional parts of square roots of the first 8 primes.',
      'Run 64 compression rounds using Σ₀, Σ₁, Choice (Ch), Majority (Maj), and constants K[0..63], then add into H[0..7].',
    ],
    rules: [
      {
        title: 'Padding is ALWAYS added—even if length already divides 512',
        detail: 'Every valid SHA-256 message adds at least the 0x80 byte and 64-bit length field so no two lengths share an identical padded tail.',
      },
      {
        title: 'One-way compression',
        detail: 'Adding the initial state back at the end (Davies-Meyer feed-forward) destroys any ability to run the 64 rounds backward.',
      },
      {
        title: 'Strong avalanche effect',
        detail: 'Flipping even 1 bit in plaintext shifts ~128 of the 256 output bits unpredictably.',
      },
    ],
    keyTakeaway: 'Pads to 512-bit blocks and mixes eight 32-bit registers through 64 rounds to emit a collision-resistant 256-bit digest.',
  },

  'sha-512': {
    overview:
      'SHA-512 is the 64-bit-word sibling of SHA-256: it processes double-wide 1024-bit blocks across 80 rounds to produce a massive 512-bit cryptographic digest.',
    howItWorks: [
      'Pad the message with 0x80, zeros, and a 128-bit length field to an exact multiple of 1024 bits.',
      'Expand 16 sixty-four-bit words into 80 words W[0..79] using 64-bit rotations and shifts.',
      'Run 80 compression rounds across eight 64-bit registers (a..h) using 64-bit constants K[0..79].',
      'Add the compressed registers back into H[0..7] and output 128 hex characters (512 bits).',
    ],
    rules: [
      {
        title: '64-bit arithmetic mod 2⁶⁴',
        detail: 'All additions, rotations, and registers are 64 bits wide, making SHA-512 often faster than SHA-256 on 64-bit CPUs.',
      },
      {
        title: '256-bit collision resistance',
        detail: 'By the birthday bound, finding a SHA-512 collision would require roughly 2²⁵⁶ operations.',
      },
    ],
    keyTakeaway: 'Doubles SHA-256’s word width to 64 bits across 1024-bit blocks and 80 rounds for a 512-bit digest.',
  },

  'rsa-signature': {
    overview:
      'RSA Digital Signature proves who sent a message and that nobody tampered with it: the sender hashes the message and signs the hash with their private key d, so anyone can verify using public key (e, n).',
    howItWorks: [
      'Sender hashes message M into a short fixed digest h = Hash(M).',
      'Sender raises h to their private key d modulo n to produce signature S = h^d mod n, then sends (M, S).',
      'Verifier computes their own fresh hash h′ = Hash(M) from the received message.',
      'Verifier checks S^e mod n: if it equals h′ mod n, both authenticity and integrity are proven!',
    ],
    rules: [
      {
        title: 'Rule 1: Always sign the HASH, not raw messages',
        detail: 'Hashing first shrinks arbitrary messages to fit modulo n and stops mathematical forgery attacks (multiplicative homomorphic property of raw RSA).',
      },
      {
        title: 'Rule 2: Roles of keys flip compared to encryption',
        detail: 'Signing uses the PRIVATE key d (only sender can sign); verifying uses the PUBLIC key e (everyone can check).',
      },
    ],
    keyTakeaway: 'Sign digest with private key (S = h^d mod n); verify by checking S^e mod n == Hash(M).',
  },

  dss: {
    overview:
      'DSS (Digital Signature Standard, FIPS 186) is NIST’s federal blueprint that pairs a SHA cryptographic hash with signature verification math (DSA) so signatures cannot be forged without the private key.',
    howItWorks: [
      'Generate domain parameters: large prime p, prime divisor q of (p−1), and generator g of subgroup order q.',
      'Compute message digest h = SHA(M) using an approved SHA algorithm.',
      'Feed h, private key x, and a random secret nonce k into DSA to output signature pair (r, s).',
      'Verifier hashes M again into h and checks the two-exponent verification equation using public key y = g^x mod p.',
    ],
    rules: [
      {
        title: 'Authentication only—not encryption',
        detail: 'DSS/DSA is designed purely for digital signatures (authenticity + non-repudiation), never for hiding confidential text.',
      },
      {
        title: 'Hash-then-Sign architecture',
        detail: 'Signing depends strictly on the SHA digest h mod q, guaranteeing fixed-size (r, s) signatures for messages of any length.',
      },
    ],
    keyTakeaway: 'NIST’s signature standard framework: hash message with SHA, then sign/verify the digest via DSA.',
  },

  dsa: {
    overview:
      'DSA (Digital Signature Algorithm) produces a compact two-number signature (r, s) using discrete-logarithm subgroup arithmetic and a fresh per-signature random nonce k.',
    howItWorks: [
      'Setup: Use subgroup primes p, q (where q divides p−1), generator g, private key x ∈ [1..q−1], and public key y = g^x mod p.',
      'Sign: Pick a brand-new random nonce k ∈ [1..q−1], compute r = (g^k mod p) mod q, then compute s = k⁻¹·(h + x·r) mod q.',
      'Verify: Compute w = s⁻¹ mod q, u₁ = h·w mod q, u₂ = r·w mod q, and check v = ((g^u₁ · y^u₂) mod p) mod q.',
      'Signature is valid if and only if r > 0, s > 0, and v == r.',
    ],
    rules: [
      {
        title: 'CRITICAL RULE: Never reuse random nonce k',
        detail: 'If two signatures use the same k, an attacker can subtract s₁ − s₂ and solve directly for private key x!',
      },
      {
        title: 'Check 0 < r < q and 0 < s < q',
        detail: 'Reject r = 0 or s = 0 during signing (pick a new k) and always enforce bounds during verification.',
      },
    ],
    keyTakeaway: 'Computes signature pair (r, s) mod q; ephemeral secret k must be strictly unique for every signature.',
  },

  // =========================================================================
  // UNIT 5: KEY MANAGEMENT, CERTIFICATES & NETWORK SECURITY
  // =========================================================================
  'sym-key-dist-sym': {
    overview:
      'When two users share no key with each other, a trusted Key Distribution Center (KDC) uses long-term master keys it shares with each user to safely hand them a fresh shared session key.',
    howItWorks: [
      'Alice sends a plaintext request to the KDC asking for a session key to talk with Bob, plus fresh nonce N₁.',
      'KDC generates a random session key K_s and replies encrypted with Alice’s master key K_a, containing K_s, N₁, and a sealed ticket encrypted with Bob’s master key K_b.',
      'Alice decrypts her half, checks N₁ matches, and forwards the sealed ticket E(K_b, [K_s || ID_A]) to Bob.',
      'Bob decrypts the ticket, optionally runs a challenge nonce N₂ handshake, and both now communicate using K_s.',
    ],
    rules: [
      {
        title: 'Nonces stop replay attacks',
        detail: 'Echoing fresh nonce N₁ inside E(K_a, ...) proves the KDC’s reply is new rather than a replayed old message.',
      },
      {
        title: 'Alice cannot read Bob’s ticket',
        detail: 'The inner ticket is encrypted with K_b so Alice just passes it along, and Bob trusts it came from the KDC.',
      },
    ],
    keyTakeaway: 'A central trusted KDC distributes temporary session keys K_s inside encrypted tickets using pre-shared master keys.',
  },

  'sym-key-dist-asym': {
    overview:
      'You can establish a shared secret session key without a central KDC by using public-key encryption to protect nonces and transport the fast symmetric session key.',
    howItWorks: [
      'Alice encrypts her ID and fresh nonce N₁ with Bob’s public key PU_B and sends it to Bob.',
      'Bob decrypts it with his private key PR_B, proving he is Bob, and replies encrypted with Alice’s public key containing [N₁ || N₂].',
      'Alice verifies N₁, echoes N₂ back encrypted with PU_B to prove she is Alice.',
      'Now mutually authenticated, Alice picks session key K_s, signs it with PR_A, encrypts with PU_B, and sends it cleanly.',
    ],
    rules: [
      {
        title: 'Double-wrapping for confidentiality + sender proof',
        detail: 'Signing K_s with PR_A proves Alice created it, while outer encryption with PU_B ensures only Bob can read K_s.',
      },
      {
        title: 'Assumes public keys are already authentic',
        detail: 'This flow trusts that PU_A and PU_B truly belong to Alice and Bob (via a certificate or trusted directory).',
      },
    ],
    keyTakeaway: 'Authenticates both peers with encrypted nonces first, then safely wraps a fast symmetric session key K_s.',
  },

  'pub-key-public-announcement': {
    overview:
      'Public Announcement is the naive way to share public keys: users just post their keys openly in emails or forums—demonstrating why unverified public keys allow instant impersonation.',
    howItWorks: [
      'Alice broadcasts a message claiming "Here is my public key: PU_A."',
      'Anyone listening—including attacker Mallory—can broadcast a forged message claiming "I am Alice, use PU_M."',
      'Bob has no signature or trusted authority to check, so he unknowingly encrypts confidential messages using Mallory’s key!',
    ],
    rules: [
      {
        title: 'No authentication = vulnerable to forgery',
        detail: 'Without an authority or signed certificate binding a name to a key, anyone can claim anyone else’s identity.',
      },
      {
        title: 'Why certificates and PKI exist',
        detail: 'This exact vulnerability motivates public-key directories, authorities, and CA-signed X.509 certificates.',
      },
    ],
    keyTakeaway: 'Never trust raw unauthenticated key broadcasts—anyone can impersonate Alice without a trusted verifier.',
  },

  'pub-key-public-directory': {
    overview:
      'A Publicly Available Directory fixes casual key forgery by storing {Name, Public Key} pairs in a single managed registry where keys must be registered properly.',
    howItWorks: [
      'Every participant registers their identity and public key with the Directory Administrator in person or over an authenticated channel.',
      'Participants can update or revoke keys via authenticated requests to the directory.',
      'When Alice wants to message Bob, she queries the directory for ID_B and receives PU_B.',
    ],
    rules: [
      {
        title: 'Single point of security & bottleneck',
        detail: 'If an attacker compromises the directory itself or intercepts directory responses in transit, they can swap in fake keys.',
      },
      {
        title: 'Registration must be authenticated',
        detail: 'Only verified owners should be allowed to insert or update keys for their ID.',
      },
    ],
    keyTakeaway: 'Better than raw broadcasts, yet vulnerable if responses are untrusted/unsigned or if the directory becomes a bottleneck.',
  },

  'pub-key-authority': {
    overview:
      'A Public-Key Authority solves response tampering by cryptographically signing every public-key lookup with the Authority’s private key and a fresh timestamp.',
    howItWorks: [
      'Alice asks the Authority for Bob’s public key along with current timestamp T₁.',
      'Authority replies signed with its private key PR_auth containing Bob’s key PU_B and T₁; Alice verifies it with pre-installed PU_auth.',
      'Alice encrypts [ID_A || N₁] with PU_B and sends it to Bob.',
      'Bob queries the Authority for Alice’s key, verifies it, and both finish a 3-message nonce exchange before communicating.',
    ],
    rules: [
      {
        title: 'Authority must stay online for every new connection',
        detail: 'Every time Alice wants to talk to a new peer, she queries the Authority live—creating a traffic bottleneck.',
      },
      {
        title: 'Signed timestamps prevent stale cached keys',
        detail: 'T₁/T₂ confirm the key lookup is current and wasn’t replayed after a key got revoked.',
      },
    ],
    keyTakeaway: 'Eliminates forged directory replies using signed timestamps, at the cost of requiring an online authority.',
  },

  'pub-key-certificates': {
    overview:
      'Public-Key Certificates let peers verify each other’s public keys offline—without contacting an Authority during every connection—by carrying a pre-signed Certificate from a Certificate Authority (CA).',
    howItWorks: [
      'Alice proves her identity to a Certificate Authority (CA) and submits her public key PU_A.',
      'CA bundles validity period T, Alice’s ID, and PU_A and signs the bundle with CA’s private key: Cert_A = Sign(PR_CA, [T, ID_A, PU_A]).',
      'Whenever Alice connects to Bob, she simply hands Bob her portable Cert_A.',
      'Bob verifies the CA’s signature locally using the CA’s well-known public key PU_CA.',
    ],
    rules: [
      {
        title: 'Offline peer verification (no CA bottleneck)',
        detail: 'Bob never needs to call the CA mid-handshake—he already trusts PU_CA in his browser or OS trust store.',
      },
      {
        title: 'Certificates expire & can be revoked',
        detail: 'Always verify the validity timestamp T and check revocation lists (CRL/OCSP) before trusting a certificate.',
      },
    ],
    keyTakeaway: 'CA pre-signs portable [ID + Public Key + Validity] credentials so peers verify identities directly offline.',
  },

  'x509-authentication': {
    overview:
      'X.509 Authentication uses signed certificates alongside fresh timestamps and random nonces in One-Way, Two-Way, or Three-Way protocols to prove identity without shared passwords.',
    howItWorks: [
      '1-Way: Alice sends Bob a timestamped, nonce-tagged message signed with her private key PR_A (no reply needed).',
      '2-Way: Bob verifies Alice’s message, then signs a response echoing Alice’s nonce r_A alongside his own nonce r_B and timestamp t_B.',
      '3-Way: Alice signs Bob’s nonce r_B and sends it back—proving both parties are live right now even without synchronized clocks!',
    ],
    rules: [
      {
        title: '1-Way & 2-Way rely on synchronized clocks',
        detail: 'Because timestamps t_A/t_B guard against replays without a round-trip challenge, system clocks must match closely.',
      },
      {
        title: '3-Way replaces timestamps with pure nonces',
        detail: 'Mutual challenge-response nonces (r_A, r_B) prove freshness even when clocks drift.',
      },
    ],
    keyTakeaway: 'Matches number of round trips (1-, 2-, or 3-Way) to whether you need synchronized clocks or mutual live challenge-response.',
  },

  'ssl-handshake': {
    overview:
      'The classic SSL / TLS 1.2 Handshake negotiates encryption settings, verifies the server’s certificate, and lets client and server derive a shared secret over 2 network round trips.',
    howItWorks: [
      'Phase 1 (Hello): Client sends ClientHello (random + supported cipher suites); Server picks a suite and replies with ServerHello + random.',
      'Phase 2 (Identity): Server sends its X.509 Certificate chain and ServerHelloDone.',
      'Phase 3 (Key Exchange): Client verifies the certificate, sends Pre-Master Secret encrypted under server’s public key (ClientKeyExchange), and switches to encrypted mode.',
      'Phase 4 (Master Secret & Finish): Both mix ClientRandom + ServerRandom + Pre-Master Secret into a 48-byte Master Secret and verify encrypted Finished hashes.',
    ],
    rules: [
      {
        title: 'Takes 2 full round trips (2-RTT)',
        detail: 'Negotiation, certificate delivery, and key exchange happen sequentially before application HTTPS data starts flowing.',
      },
      {
        title: 'Static RSA key exchange lacks Forward Secrecy',
        detail: 'If ClientKeyExchange encrypts the Pre-Master Secret under the server’s static RSA key, recording traffic now lets an attacker decrypt it if that RSA key ever leaks later.',
      },
    ],
    keyTakeaway: 'Legacy 4-phase 2-RTT handshake: negotiate ciphers -> verify cert -> exchange Pre-Master Secret -> derive Master Secret.',
  },

  'tls-handshake': {
    overview:
      'TLS 1.3 modernizes HTTPS handshakes: it halves latency to 1 round trip, encrypts certificates immediately, and requires Forward Secrecy on every connection.',
    howItWorks: [
      'Flight 1 (Client -> Server): Client sends ClientHello together with its ephemeral ECDHE key_share upfront in message #1.',
      'Flight 2 (Server -> Client): Server replies with ServerHello + its key_share—so BOTH sides immediately compute shared Handshake keys right after Flight 1!',
      'Remaining server handshake messages (EncryptedExtensions, Certificate, CertificateVerify, Finished) travel ALREADY ENCRYPTED.',
      'Flight 3 (Client -> Server): Client checks the signature, sends its Finished MAC, and begins sending encrypted HTTPS data.',
    ],
    rules: [
      {
        title: 'Mandatory Forward Secrecy (ephemeral ECDHE only)',
        detail: 'Static RSA key transport is completely banned—fresh session keys mean stealing the server’s certificate key later cannot decrypt past traffic.',
      },
      {
        title: 'Only AEAD ciphers allowed (AES-GCM, ChaCha20-Poly1305)',
        detail: 'Outdated algorithms (RC4, SHA-1, MD5, CBC-mode, 3DES) are completely removed from TLS 1.3.',
      },
      {
        title: '1-RTT handshake speed',
        detail: 'Sending key_share inside ClientHello cuts connection setup to a single round trip (or 0-RTT on resumed sessions).',
      },
    ],
    keyTakeaway: '1-RTT encrypted handshake with mandatory ephemeral ECDHE (Forward Secrecy) and modern AEAD encryption.',
  },

  pgp: {
    overview:
      'Pretty Good Privacy (PGP) secures email end-to-end by combining hashing, digital signing, compression, fast symmetric encryption, public-key wrapping, and ASCII encoding in a strict sequence.',
    howItWorks: [
      '1. Sign (optional): Hash the email with SHA and sign the digest with the sender’s private key PR_A.',
      '2. Compress (optional): ZIP-compress the signed message to shrink data and remove predictable email patterns.',
      '3. Confidentiality: Generate a fresh random one-time session key K_s, encrypt the compressed bundle with AES/CAST using K_s.',
      '4. Wrap Key & Armor: Encrypt K_s using the receiver’s public key PU_B, prepend it to the ciphertext, and Radix-64 encode for safe email transport.',
    ],
    rules: [
      {
        title: 'CRITICAL ORDER: Sign -> Compress -> Encrypt',
        detail: 'Always sign BEFORE compressing (so verifiers don’t depend on ZIP implementation details) and compress BEFORE encrypting (encrypted random bytes cannot compress!).',
      },
      {
        title: 'Hybrid cryptography speed',
        detail: 'Encrypting a whole email with RSA directly is slow and size-limited, so PGP uses fast AES for the body and RSA only for the tiny session key K_s.',
      },
    ],
    keyTakeaway: 'Signs digest -> Compresses -> Encrypts payload with random session key K_s -> Wraps K_s with receiver’s public key -> Radix-64.',
  },
};
