/**
 * saes.js — Algoritma Simplified AES (S-AES)
 * 
 * Mengimplementasikan:
 * - Key Expansion: menghasilkan 3 subkunci (K0, K1, K2) dari 1 kunci
 * - Operasi round: SubNibbles, ShiftRows, MixColumns, AddRoundKey
 * - Operasi invers: InvSubNibbles, InvShiftRows, InvMixColumns
 * - Enkripsi dan dekripsi lengkap dengan logging langkah
 * 
 * Dependensi:
 * - constants.js (SBOX, INV_SBOX, MIX_MATRIX, INV_MIX_MATRIX, RCON1, RCON2)
 * - utils.js (binaryToNibbles, nibblesToMatrix, matrixToNibbles, dll.)
 * - gf.js (gfAdd, gfMul)
 */

// ============================================================
// KEY EXPANSION — Helper Functions
// ============================================================

/**
 * RotWord: memutar (swap) dua nibble dalam satu word 8-bit.
 * 
 * Nibble atas dan bawah ditukar posisinya.
 * Contoh: "10100101" → "01011010"
 *          ^^^^^^^^      ^^^^^^^^
 *          hi  lo    →   lo  hi
 * 
 * @param {string} word8 - String biner 8 karakter
 * @returns {string} Hasil rotasi, string biner 8 karakter
 */
function rotWord(word8) {
    const hi = word8.substring(0, 4);   // 4 bit pertama (nibble atas)
    const lo = word8.substring(4, 8);   // 4 bit terakhir (nibble bawah)
    return lo + hi;                     // tukar: bawah di depan, atas di belakang
}

/**
 * SubWord: substitusi setiap nibble dalam word 8-bit menggunakan S-Box.
 * 
 * Proses:
 * 1. Pecah word jadi 2 nibble
 * 2. Konversi tiap nibble ke integer (0–15)
 * 3. Lookup di SBOX
 * 4. Konversi kembali ke biner 4-bit
 * 
 * Contoh: nibble "1010" = 10 → SBOX[10] = 0 → "0000"
 * 
 * @param {string} word8 - String biner 8 karakter
 * @returns {string} Hasil substitusi, string biner 8 karakter
 */
function subWord(word8) {
    const hi = word8.substring(0, 4);
    const lo = word8.substring(4, 8);

    // Lookup S-Box: konversi ke int → cari di tabel → konversi balik
    const subHi = intToNibble(SBOX[nibbleToInt(hi)]);
    const subLo = intToNibble(SBOX[nibbleToInt(lo)]);

    return subHi + subLo;
}

// ============================================================
// KEY EXPANSION — Fungsi Utama
// ============================================================

/**
 * Menghasilkan 3 round key (K0, K1, K2) dari kunci awal 16-bit.
 * 
 * Proses:
 *   Key = w0 | w1  (masing-masing 8-bit)
 *   
 *   K0 = w0 | w1  (kunci asli)
 *   
 *   K1 = w2 | w3
 *     w2 = w0 XOR RCON1 XOR SubWord(RotWord(w1))
 *     w3 = w2 XOR w1
 *   
 *   K2 = w4 | w5
 *     w4 = w2 XOR RCON2 XOR SubWord(RotWord(w3))
 *     w5 = w4 XOR w3
 * 
 * @param {string} key16 - Kunci 16-bit sebagai string biner
 * @param {object[]} steps - Array untuk menyimpan log langkah
 * @returns {string[]} Array [K0, K1, K2], masing-masing string 16-bit
 */
function keyExpansion(key16, steps) {
    // Pecah kunci menjadi dua word (masing-masing 8-bit)
    const w0 = key16.substring(0, 8);
    const w1 = key16.substring(8, 16);

    // --- Generate K1 ---
    const rot1 = rotWord(w1);               // RotWord pada w1
    const sub1 = subWord(rot1);             // SubWord pada hasil RotWord

    // RCON1 dalam biner 8-bit
    const rcon1Bin = RCON1.toString(2).padStart(8, '0');

    // w2 = w0 XOR RCON1 XOR SubWord(RotWord(w1))
    const w2 = xorBinary(xorBinary(w0, rcon1Bin), sub1);

    // w3 = w2 XOR w1
    const w3 = xorBinary(w2, w1);

    const K0 = key16;
    const K1 = w2 + w3;

    // --- Generate K2 ---
    const rot2 = rotWord(w3);               // RotWord pada w3
    const sub2 = subWord(rot2);             // SubWord pada hasil RotWord

    // RCON2 dalam biner 8-bit
    const rcon2Bin = RCON2.toString(2).padStart(8, '0');

    // w4 = w2 XOR RCON2 XOR SubWord(RotWord(w3))
    const w4 = xorBinary(xorBinary(w2, rcon2Bin), sub2);

    // w5 = w4 XOR w3
    const w5 = xorBinary(w4, w3);

    const K2 = w4 + w5;

    // Simpan langkah ke steps untuk ditampilkan di UI
    steps.push({
        stage: 'Key Expansion',
        detail: {
            w0, w1,
            // K1 generation
            rotWord1: rot1,
            subWord1: sub1,
            rcon1: rcon1Bin,
            w2, w3,
            K1,
            // K2 generation
            rotWord2: rot2,
            subWord2: sub2,
            rcon2: rcon2Bin,
            w4, w5,
            K2
        },
        description: 'Menghasilkan 3 subkunci (K0, K1, K2) dari kunci awal.'
    });

    return [K0, K1, K2];
}

// ============================================================
// OPERASI ROUND — Enkripsi
// ============================================================

/**
 * AddRoundKey: XOR state matrix dengan key matrix.
 * 
 * Setiap nibble di state di-XOR dengan nibble key pada posisi yang sama.
 * 
 * @param {string[][]} stateMatrix - State matrix 2×2 (nibble string)
 * @param {string[][]} keyMatrix - Key matrix 2×2 (nibble string)
 * @returns {string[][]} State matrix baru hasil XOR
 */
function addRoundKey(stateMatrix, keyMatrix) {
    const result = copyMatrix(stateMatrix);
    for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 2; col++) {
            // XOR nibble state dengan nibble key
            result[row][col] = xorBinary(stateMatrix[row][col], keyMatrix[row][col]);
        }
    }
    return result;
}

/**
 * SubNibbles: substitusi setiap nibble di state menggunakan S-Box.
 * 
 * Proses per nibble:
 * 1. Konversi nibble string → integer (index)
 * 2. Lookup SBOX[index]
 * 3. Konversi kembali ke nibble string
 * 
 * @param {string[][]} stateMatrix - State matrix 2×2
 * @returns {string[][]} State matrix baru setelah substitusi
 */
function subNibbles(stateMatrix) {
    const result = copyMatrix(stateMatrix);
    for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 2; col++) {
            const index = nibbleToInt(stateMatrix[row][col]);
            result[row][col] = intToNibble(SBOX[index]);
        }
    }
    return result;
}

/**
 * ShiftRows: geser baris kedua (index 1) sebanyak 1 posisi ke kiri.
 * 
 * Untuk matriks 2×2, ini berarti TUKAR dua elemen di baris kedua.
 * Baris pertama (index 0) tidak berubah.
 * 
 * Sebelum:           Sesudah:
 * | S00  S01 |       | S00  S01 |  ← baris 0 tetap
 * | S10  S11 |  →    | S11  S10 |  ← baris 1 ditukar
 * 
 * @param {string[][]} stateMatrix - State matrix 2×2
 * @returns {string[][]} State matrix baru setelah shift
 */
function shiftRows(stateMatrix) {
    const result = copyMatrix(stateMatrix);
    // Tukar elemen baris 1
    const temp = result[1][0];
    result[1][0] = result[1][1];
    result[1][1] = temp;
    return result;
}

/**
 * MixColumns: kalikan setiap kolom state dengan MIX_MATRIX di GF(2^4).
 * 
 * Rumus per kolom j:
 *   result[0][j] = gfAdd(gfMul(1, S[0][j]), gfMul(4, S[1][j]))
 *   result[1][j] = gfAdd(gfMul(4, S[0][j]), gfMul(1, S[1][j]))
 * 
 * Matriks: | 1  4 |   | S00  S01 |
 *          | 4  1 | × | S10  S11 |
 * 
 * @param {string[][]} stateMatrix - State matrix 2×2
 * @returns {string[][]} State matrix baru setelah MixColumns
 */
function mixColumns(stateMatrix) {
    const result = [['', ''], ['', '']];

    for (let col = 0; col < 2; col++) {
        // Ambil nibble kolom ini sebagai integer
        const s0 = nibbleToInt(stateMatrix[0][col]);
        const s1 = nibbleToInt(stateMatrix[1][col]);

        // Kalikan dengan MIX_MATRIX menggunakan aritmatika GF(2^4)
        // Baris 0: (1 × s0) + (4 × s1)   di GF → gfAdd(gfMul(1,s0), gfMul(4,s1))
        // Baris 1: (4 × s0) + (1 × s1)   di GF → gfAdd(gfMul(4,s0), gfMul(1,s1))
        result[0][col] = intToNibble(
            gfAdd(gfMul(MIX_MATRIX[0][0], s0), gfMul(MIX_MATRIX[0][1], s1))
        );
        result[1][col] = intToNibble(
            gfAdd(gfMul(MIX_MATRIX[1][0], s0), gfMul(MIX_MATRIX[1][1], s1))
        );
    }

    return result;
}

// ============================================================
// OPERASI ROUND — Dekripsi (Invers)
// ============================================================

/**
 * InvSubNibbles: substitusi menggunakan Inverse S-Box (untuk dekripsi).
 * Sama persis dengan subNibbles, tapi pakai INV_SBOX.
 * 
 * @param {string[][]} stateMatrix - State matrix 2×2
 * @returns {string[][]} State matrix baru setelah substitusi invers
 */
function invSubNibbles(stateMatrix) {
    const result = copyMatrix(stateMatrix);
    for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 2; col++) {
            const index = nibbleToInt(stateMatrix[row][col]);
            result[row][col] = intToNibble(INV_SBOX[index]);
        }
    }
    return result;
}

/**
 * InvShiftRows: invers dari ShiftRows.
 * 
 * Untuk matriks 2×2: geser kanan 1 = geser kiri 1 (karena hanya 2 elemen).
 * Jadi InvShiftRows IDENTIK dengan ShiftRows.
 * 
 * @param {string[][]} stateMatrix - State matrix 2×2
 * @returns {string[][]} State matrix baru setelah inverse shift
 */
function invShiftRows(stateMatrix) {
    // Untuk matriks 2×2, inverse shift rows = shift rows
    return shiftRows(stateMatrix);
}

/**
 * InvMixColumns: invers dari MixColumns (untuk dekripsi).
 * Sama strukturnya dengan mixColumns tapi pakai INV_MIX_MATRIX.
 * 
 * Matriks: | 9  2 |
 *          | 2  9 |
 * 
 * @param {string[][]} stateMatrix - State matrix 2×2
 * @returns {string[][]} State matrix baru setelah InvMixColumns
 */
function invMixColumns(stateMatrix) {
    const result = [['', ''], ['', '']];

    for (let col = 0; col < 2; col++) {
        const s0 = nibbleToInt(stateMatrix[0][col]);
        const s1 = nibbleToInt(stateMatrix[1][col]);

        // Baris 0: (9 × s0) + (2 × s1)
        // Baris 1: (2 × s0) + (9 × s1)
        result[0][col] = intToNibble(
            gfAdd(gfMul(INV_MIX_MATRIX[0][0], s0), gfMul(INV_MIX_MATRIX[0][1], s1))
        );
        result[1][col] = intToNibble(
            gfAdd(gfMul(INV_MIX_MATRIX[1][0], s0), gfMul(INV_MIX_MATRIX[1][1], s1))
        );
    }

    return result;
}

// ============================================================
// ENKRIPSI S-AES
// ============================================================

/**
 * Melakukan enkripsi S-AES lengkap.
 * 
 * Alur:
 * 1. Key Expansion → K0, K1, K2
 * 2. AddRoundKey(plaintext, K0)
 * 3. Round 1: SubNibbles → ShiftRows → MixColumns → AddRoundKey(K1)
 * 4. Round 2: SubNibbles → ShiftRows → AddRoundKey(K2)
 * 5. Output ciphertext
 * 
 * Setiap langkah disimpan ke array `steps` untuk ditampilkan di UI.
 * 
 * @param {string} plaintext16 - Plaintext 16-bit string biner
 * @param {string} key16 - Kunci 16-bit string biner
 * @returns {object} { ciphertext, ciphertextHex, steps }
 */
function encryptSAES(plaintext16, key16) {
    const steps = [];

    // --- 1. Key Expansion ---
    const [K0, K1, K2] = keyExpansion(key16, steps);

    // --- 2. Konversi plaintext ke state matrix ---
    let state = nibblesToMatrix(binaryToNibbles(plaintext16));
    steps.push({
        stage: 'Plaintext (Input)',
        matrix: copyMatrix(state),
        binary: plaintext16,
        hex: binaryToHex(plaintext16),
        description: 'State awal dari plaintext.'
    });

    // --- 3. Initial AddRoundKey: state XOR K0 ---
    const K0matrix = nibblesToMatrix(binaryToNibbles(K0));
    state = addRoundKey(state, K0matrix);
    steps.push({
        stage: 'After AddRoundKey (K0)',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'XOR plaintext dengan kunci awal K0.'
    });

    // --- 4. Round 1 ---

    // 4a. SubNibbles
    state = subNibbles(state);
    steps.push({
        stage: 'Round 1 — After SubNibbles',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'Substitusi setiap nibble menggunakan S-Box.'
    });

    // 4b. ShiftRows
    state = shiftRows(state);
    steps.push({
        stage: 'Round 1 — After ShiftRows',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'Geser baris kedua 1 posisi ke kiri (tukar 2 nibble).'
    });

    // 4c. MixColumns
    state = mixColumns(state);
    steps.push({
        stage: 'Round 1 — After MixColumns',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'Kalikan setiap kolom dengan matriks [[1,4],[4,1]] di GF(2⁴).'
    });

    // 4d. AddRoundKey K1
    const K1matrix = nibblesToMatrix(binaryToNibbles(K1));
    state = addRoundKey(state, K1matrix);
    steps.push({
        stage: 'Round 1 — After AddRoundKey (K1)',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'XOR state dengan subkunci K1.'
    });

    // --- 5. Round 2 (tanpa MixColumns) ---

    // 5a. SubNibbles
    state = subNibbles(state);
    steps.push({
        stage: 'Round 2 — After SubNibbles',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'Substitusi setiap nibble menggunakan S-Box.'
    });

    // 5b. ShiftRows
    state = shiftRows(state);
    steps.push({
        stage: 'Round 2 — After ShiftRows',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'Geser baris kedua 1 posisi ke kiri (tukar 2 nibble).'
    });

    // 5c. AddRoundKey K2
    const K2matrix = nibblesToMatrix(binaryToNibbles(K2));
    state = addRoundKey(state, K2matrix);
    steps.push({
        stage: 'Round 2 — After AddRoundKey (K2)',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'XOR state dengan subkunci K2. Ini adalah CIPHERTEXT.'
    });

    // --- 6. Output ---
    const ciphertext = matrixToBinary(state);
    return {
        ciphertext: ciphertext,
        ciphertextHex: binaryToHex(ciphertext),
        steps: steps
    };
}

// ============================================================
// DEKRIPSI S-AES
// ============================================================

/**
 * Melakukan dekripsi S-AES lengkap.
 * 
 * Alur (kebalikan enkripsi):
 * 1. Key Expansion → K0, K1, K2
 * 2. AddRoundKey(ciphertext, K2)
 * 3. Inv Round 1: InvShiftRows → InvSubNibbles → AddRoundKey(K1) → InvMixColumns
 * 4. Inv Round 2: InvShiftRows → InvSubNibbles → AddRoundKey(K0)
 * 5. Output plaintext
 * 
 * @param {string} ciphertext16 - Ciphertext 16-bit string biner
 * @param {string} key16 - Kunci 16-bit string biner
 * @returns {object} { plaintext, plaintextHex, steps }
 */
function decryptSAES(ciphertext16, key16) {
    const steps = [];

    // --- 1. Key Expansion (sama persis dengan enkripsi) ---
    const [K0, K1, K2] = keyExpansion(key16, steps);

    // --- 2. Konversi ciphertext ke state matrix ---
    let state = nibblesToMatrix(binaryToNibbles(ciphertext16));
    steps.push({
        stage: 'Ciphertext (Input)',
        matrix: copyMatrix(state),
        binary: ciphertext16,
        hex: binaryToHex(ciphertext16),
        description: 'State awal dari ciphertext.'
    });

    // --- 3. Initial AddRoundKey: state XOR K2 ---
    const K2matrix = nibblesToMatrix(binaryToNibbles(K2));
    state = addRoundKey(state, K2matrix);
    steps.push({
        stage: 'After AddRoundKey (K2)',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'XOR ciphertext dengan subkunci K2.'
    });

    // --- 4. Inverse Round 1 ---

    // 4a. InvShiftRows
    state = invShiftRows(state);
    steps.push({
        stage: 'Inv Round 1 — After InvShiftRows',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'Inverse shift baris kedua (tukar 2 nibble).'
    });

    // 4b. InvSubNibbles
    state = invSubNibbles(state);
    steps.push({
        stage: 'Inv Round 1 — After InvSubNibbles',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'Substitusi setiap nibble menggunakan Inverse S-Box.'
    });

    // 4c. AddRoundKey K1
    const K1matrix = nibblesToMatrix(binaryToNibbles(K1));
    state = addRoundKey(state, K1matrix);
    steps.push({
        stage: 'Inv Round 1 — After AddRoundKey (K1)',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'XOR state dengan subkunci K1.'
    });

    // 4d. InvMixColumns
    state = invMixColumns(state);
    steps.push({
        stage: 'Inv Round 1 — After InvMixColumns',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'Kalikan setiap kolom dengan matriks [[9,2],[2,9]] di GF(2⁴).'
    });

    // --- 5. Inverse Round 2 (tanpa InvMixColumns) ---

    // 5a. InvShiftRows
    state = invShiftRows(state);
    steps.push({
        stage: 'Inv Round 2 — After InvShiftRows',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'Inverse shift baris kedua (tukar 2 nibble).'
    });

    // 5b. InvSubNibbles
    state = invSubNibbles(state);
    steps.push({
        stage: 'Inv Round 2 — After InvSubNibbles',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'Substitusi setiap nibble menggunakan Inverse S-Box.'
    });

    // 5c. AddRoundKey K0
    const K0matrix = nibblesToMatrix(binaryToNibbles(K0));
    state = addRoundKey(state, K0matrix);
    steps.push({
        stage: 'Inv Round 2 — After AddRoundKey (K0)',
        matrix: copyMatrix(state),
        binary: matrixToBinary(state),
        hex: binaryToHex(matrixToBinary(state)),
        description: 'XOR state dengan kunci awal K0. Ini adalah PLAINTEXT.'
    });

    // --- 6. Output ---
    const plaintext = matrixToBinary(state);
    return {
        plaintext: plaintext,
        plaintextHex: binaryToHex(plaintext),
        steps: steps
    };
}
