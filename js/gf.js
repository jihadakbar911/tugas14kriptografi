/**
 * gf.js — Aritmatika Galois Field GF(2^4)
 * 
 * S-AES menggunakan GF(2^4) dengan polinomial irredusibel:
 *   x^4 + x + 1  (representasi biner: 10011 = 0x13)
 * 
 * Field ini memiliki 16 elemen (0–15) dan dua operasi:
 *   - Penjumlahan: XOR biasa
 *   - Perkalian: perkalian polinomial modulo x^4+x+1
 */

// ============================================================
// Penjumlahan di GF(2^4)
// ============================================================

/**
 * Menjumlahkan dua elemen di GF(2^4).
 * Di GF(2^n), penjumlahan = XOR.
 * 
 * Contoh: gfAdd(5, 3) = 0101 XOR 0011 = 0110 = 6
 * 
 * @param {number} a - Elemen pertama (integer 0–15)
 * @param {number} b - Elemen kedua (integer 0–15)
 * @returns {number} Hasil penjumlahan di GF(2^4)
 */
function gfAdd(a, b) {
    return a ^ b;   // operator ^ di JavaScript = bitwise XOR
}

// ============================================================
// Perkalian di GF(2^4)
// ============================================================

/**
 * Mengalikan dua elemen di GF(2^4) modulo x^4 + x + 1.
 * 
 * Menggunakan algoritma "peasant multiplication" (Russian peasant):
 * 1. Mulai dengan result = 0
 * 2. Loop selama b > 0:
 *    a. Jika bit terkecil b = 1, XOR result dengan a
 *    b. Shift a ke kiri 1 bit (kalikan a dengan x)
 *    c. Jika a ≥ 16 (derajat ≥ 4), reduksi: a XOR 0x13
 *    d. Shift b ke kanan 1 bit
 * 3. Return result (dijamin 0–15)
 * 
 * Analogi: seperti perkalian panjang biasa, tapi:
 * - "tambah" diganti XOR
 * - setiap kali derajat ≥ 4, kurangi dengan polinomial irredusibel
 * 
 * @param {number} a - Faktor pertama (integer 0–15)
 * @param {number} b - Faktor kedua (integer 0–15)
 * @returns {number} Hasil perkalian di GF(2^4), pasti 0–15
 */
function gfMul(a, b) {
    const IRREDUCIBLE = 0x13;   // x^4 + x + 1 = 10011
    let result = 0;

    // Buat salinan agar tidak mengubah parameter asli
    let tempA = a;
    let tempB = b;

    while (tempB > 0) {
        // Langkah a: jika bit terkecil b = 1, akumulasi a ke result
        if (tempB & 1) {
            result = result ^ tempA;    // result XOR a (penjumlahan GF)
        }

        // Langkah b: shift a ke kiri (kalikan dengan x)
        tempA = tempA << 1;

        // Langkah c: jika derajat >= 4 (bit ke-4 menyala), reduksi
        if (tempA & 0x10) {             // 0x10 = 10000 (cek bit ke-4)
            tempA = tempA ^ IRREDUCIBLE;
        }

        // Langkah d: shift b ke kanan (proses bit berikutnya)
        tempB = tempB >> 1;
    }

    // Pastikan hasilnya hanya 4-bit (0–15)
    return result & 0x0F;
}
