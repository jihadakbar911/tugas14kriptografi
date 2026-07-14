/**
 * utils.js — Fungsi Utilitas S-AES
 * 
 * Berisi fungsi pembantu untuk:
 * - Validasi input biner 16-bit
 * - Konversi antara format biner, nibble, integer, hex
 * - Konversi antara nibble array dan state matrix 2×2
 * - Operasi XOR pada string biner
 */

// ============================================================
// Validasi Input
// ============================================================

/**
 * Memeriksa apakah input adalah string biner valid sepanjang 16 karakter.
 * 
 * Aturan:
 * 1. Harus bertipe string
 * 2. Panjang harus tepat 16
 * 3. Hanya boleh berisi karakter '0' dan '1'
 * 
 * @param {string} input - String yang akan divalidasi
 * @returns {boolean} true jika valid, false jika tidak
 */
function validateBinary16(input) {
    // Cek apakah bertipe string
    if (typeof input !== 'string') return false;

    // Cek panjang harus tepat 16
    if (input.length !== 16) return false;

    // Cek setiap karakter harus '0' atau '1'
    // Regex /^[01]{16}$/ artinya: dari awal (^) sampai akhir ($),
    // hanya boleh karakter 0 atau 1, tepat 16 kali
    return /^[01]{16}$/.test(input);
}

// ============================================================
// Konversi Format
// ============================================================

/**
 * Memecah string biner 16-bit menjadi array berisi 4 nibble.
 * 
 * Contoh: "1010110111001000" → ["1010", "1101", "1100", "1000"]
 * 
 * @param {string} binary16 - String biner 16 karakter
 * @returns {string[]} Array berisi 4 string, masing-masing 4-bit
 */
function binaryToNibbles(binary16) {
    const nibbles = [];
    for (let i = 0; i < 4; i++) {
        // Ambil 4 karakter mulai dari posisi i*4
        nibbles.push(binary16.substring(i * 4, i * 4 + 4));
    }
    return nibbles;
}

/**
 * Menyusun 4 nibble menjadi state matrix 2×2 dalam urutan COLUMN-MAJOR.
 * 
 * Column-major artinya nibble diisi per kolom, bukan per baris:
 *   nibbles = [N0, N1, N2, N3]
 * 
 *   Matrix:
 *   ┌──────┬──────┐
 *   │  N0  │  N2  │   ← baris 0
 *   ├──────┼──────┤
 *   │  N1  │  N3  │   ← baris 1
 *   └──────┴──────┘
 *     col0   col1
 * 
 * @param {string[]} nibbles - Array 4 nibble (string 4-bit)
 * @returns {string[][]} Matrix 2×2 berisi nibble string
 */
function nibblesToMatrix(nibbles) {
    return [
        [nibbles[0], nibbles[2]],   // baris 0: N0 (col0), N2 (col1)
        [nibbles[1], nibbles[3]]    // baris 1: N1 (col0), N3 (col1)
    ];
}

/**
 * Mengekstrak 4 nibble dari state matrix 2×2 dalam urutan column-major.
 * 
 * Kebalikan dari nibblesToMatrix:
 *   Matrix → [matrix[0][0], matrix[1][0], matrix[0][1], matrix[1][1]]
 *           = [N0, N1, N2, N3]
 * 
 * @param {string[][]} matrix - State matrix 2×2
 * @returns {string[]} Array 4 nibble
 */
function matrixToNibbles(matrix) {
    return [
        matrix[0][0],   // N0 — baris 0, kolom 0
        matrix[1][0],   // N1 — baris 1, kolom 0
        matrix[0][1],   // N2 — baris 0, kolom 1
        matrix[1][1]    // N3 — baris 1, kolom 1
    ];
}

/**
 * Mengonversi state matrix 2×2 menjadi string biner 16-bit.
 * 
 * Menggabungkan 4 nibble (column-major) menjadi satu string.
 * 
 * @param {string[][]} matrix - State matrix 2×2
 * @returns {string} String biner 16 karakter
 */
function matrixToBinary(matrix) {
    return matrixToNibbles(matrix).join('');
}

/**
 * Mengonversi string nibble 4-bit menjadi integer.
 * 
 * Contoh: "1010" → 10, "1111" → 15, "0000" → 0
 * 
 * @param {string} nibble - String biner 4 karakter
 * @returns {number} Nilai integer 0–15
 */
function nibbleToInt(nibble) {
    return parseInt(nibble, 2);
}

/**
 * Mengonversi integer (0–15) menjadi string nibble 4-bit.
 * Selalu menghasilkan 4 karakter (di-pad dengan '0' di kiri).
 * 
 * Contoh: 10 → "1010", 3 → "0011", 0 → "0000"
 * 
 * @param {number} value - Integer 0–15
 * @returns {string} String biner 4 karakter
 */
function intToNibble(value) {
    return value.toString(2).padStart(4, '0');
}

/**
 * Mengonversi string biner 16-bit menjadi string heksadesimal 4 karakter.
 * 
 * Proses: pecah per 4-bit, konversi masing-masing ke hex digit.
 * Contoh: "1010110111001000" → "ADC8"
 * 
 * @param {string} binary16 - String biner 16 karakter
 * @returns {string} String hex 4 karakter (uppercase)
 */
function binaryToHex(binary16) {
    let hex = '';
    for (let i = 0; i < 16; i += 4) {
        const nibble = binary16.substring(i, i + 4);
        hex += parseInt(nibble, 2).toString(16).toUpperCase();
    }
    return hex;
}

// ============================================================
// Operasi XOR
// ============================================================

/**
 * XOR dua string biner dengan panjang sama, bit per bit.
 * 
 * Aturan XOR:
 *   0 XOR 0 = 0
 *   0 XOR 1 = 1
 *   1 XOR 0 = 1
 *   1 XOR 1 = 0
 * 
 * Contoh: "1010" XOR "1100" → "0110"
 * 
 * @param {string} a - String biner pertama
 * @param {string} b - String biner kedua (panjang sama dengan a)
 * @returns {string} Hasil XOR sebagai string biner
 */
function xorBinary(a, b) {
    let result = '';
    for (let i = 0; i < a.length; i++) {
        // XOR per bit: jika kedua bit sama → '0', jika beda → '1'
        result += (a[i] === b[i]) ? '0' : '1';
    }
    return result;
}

// ============================================================
// Fungsi Bantu untuk Deep Copy Matrix
// ============================================================

/**
 * Membuat salinan (deep copy) dari state matrix 2×2.
 * Diperlukan agar perubahan pada salinan tidak mempengaruhi aslinya.
 * 
 * @param {string[][]} matrix - State matrix 2×2
 * @returns {string[][]} Salinan baru matrix
 */
function copyMatrix(matrix) {
    return [
        [matrix[0][0], matrix[0][1]],
        [matrix[1][0], matrix[1][1]]
    ];
}
