/**
 * constants.js — Data Statis S-AES
 * 
 * File ini menyimpan semua tabel lookup dan konstanta
 * yang digunakan oleh algoritma Simplified AES.
 * 
 * Semua nilai nibble disimpan sebagai integer (0–15).
 */

// ============================================================
// S-Box (Substitution Box)
// ============================================================
// Digunakan saat ENKRIPSI pada tahap SubNibbles.
// Cara baca: SBOX[input] = output
// Contoh: SBOX[0x0] = 0x9, SBOX[0xA] = 0x0
//
// Tabel lengkap:
// Input :  0  1  2  3  4  5  6  7  8  9  A  B  C  D  E  F
// Output:  9  4  A  B  D  1  8  5  6  2  0  3  C  E  F  7
const SBOX = [
    0x9, 0x4, 0xA, 0xB,
    0xD, 0x1, 0x8, 0x5,
    0x6, 0x2, 0x0, 0x3,
    0xC, 0xE, 0xF, 0x7
];

// ============================================================
// Inverse S-Box
// ============================================================
// Digunakan saat DEKRIPSI pada tahap InvSubNibbles.
// Hubungan: INV_SBOX[SBOX[x]] == x untuk semua x (0–15)
//
// Tabel lengkap:
// Input :  0  1  2  3  4  5  6  7  8  9  A  B  C  D  E  F
// Output:  A  5  9  B  1  7  8  F  6  0  2  3  C  4  D  E
const INV_SBOX = [
    0xA, 0x5, 0x9, 0xB,
    0x1, 0x7, 0x8, 0xF,
    0x6, 0x0, 0x2, 0x3,
    0xC, 0x4, 0xD, 0xE
];

// ============================================================
// Matriks MixColumns
// ============================================================
// Digunakan saat ENKRIPSI. Setiap kolom state dikalikan
// dengan matriks ini menggunakan aritmatika GF(2^4).
//
// | 1  4 |
// | 4  1 |
const MIX_MATRIX = [
    [1, 4],
    [4, 1]
];

// ============================================================
// Matriks Inverse MixColumns
// ============================================================
// Digunakan saat DEKRIPSI (InvMixColumns).
// Ini adalah invers dari MIX_MATRIX di GF(2^4).
// Verifikasi: MIX_MATRIX × INV_MIX_MATRIX = identitas [[1,0],[0,1]]
//
// | 9  2 |
// | 2  9 |
const INV_MIX_MATRIX = [
    [9, 2],
    [2, 9]
];

// ============================================================
// Round Constants (RCON)
// ============================================================
// Digunakan dalam Key Expansion untuk menghasilkan subkunci.
// Masing-masing 8-bit. Hanya nibble atas yang signifikan.
//
// RCON1 = 1000 0000 = 0x80 (digunakan untuk menghasilkan K1)
// RCON2 = 0011 0000 = 0x30 (digunakan untuk menghasilkan K2)
const RCON1 = 0x80;
const RCON2 = 0x30;
