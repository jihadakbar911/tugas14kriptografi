/**
 * test.js — Unit Test S-AES Simulator
 * 
 * Jalankan di browser console atau dengan: node test.js (perlu load file lain dulu)
 * Untuk browser: buka index.html, lalu paste isi file ini di Console (F12).
 * 
 * Menguji:
 * 1. GF(2^4) arithmetic
 * 2. S-Box ↔ Inverse S-Box consistency
 * 3. Roundtrip: decrypt(encrypt(P, K), K) == P
 * 4. Beberapa test case spesifik
 */

console.log('=== S-AES Test Suite ===\n');

let passed = 0;
let failed = 0;

function assert(condition, testName) {
    if (condition) {
        console.log('  ✅ PASS: ' + testName);
        passed++;
    } else {
        console.log('  ❌ FAIL: ' + testName);
        failed++;
    }
}

// ── Test 1: GF Arithmetic ──
console.log('\n── GF(2^4) Arithmetic ──');
assert(gfAdd(5, 3) === 6, 'gfAdd(5,3) = 6');
assert(gfAdd(0, 0) === 0, 'gfAdd(0,0) = 0');
assert(gfAdd(15, 15) === 0, 'gfAdd(15,15) = 0 (x XOR x = 0)');
assert(gfMul(1, 7) === 7, 'gfMul(1,7) = 7 (identitas)');
assert(gfMul(0, 9) === 0, 'gfMul(0,9) = 0 (zero)');
assert(gfMul(4, 4) === 3, 'gfMul(4,4) = 3 (x²·x² = x⁴ mod x⁴+x+1 = x+1)');
assert(gfMul(2, 8) === 3, 'gfMul(2,8) = 3 (overflow + reduksi)');

// ── Test 2: S-Box ↔ Inv S-Box ──
console.log('\n── S-Box ↔ Inverse S-Box Consistency ──');
let sboxOk = true;
for (let i = 0; i < 16; i++) {
    if (INV_SBOX[SBOX[i]] !== i) {
        sboxOk = false;
        console.log('  ❌ INV_SBOX[SBOX[' + i + ']] ≠ ' + i);
    }
}
assert(sboxOk, 'INV_SBOX[SBOX[i]] == i untuk semua i (0-15)');

// ── Test 3: MixColumns × InvMixColumns = Identity ──
console.log('\n── MixColumns × InvMixColumns = Identity ──');
let mixIdentityOk = true;
for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
        let val = 0;
        for (let k = 0; k < 2; k++) {
            val = gfAdd(val, gfMul(MIX_MATRIX[i][k], INV_MIX_MATRIX[k][j]));
        }
        let expected = (i === j) ? 1 : 0;
        if (val !== expected) {
            mixIdentityOk = false;
            console.log('  ❌ MIX*INV[' + i + '][' + j + '] = ' + val + ', expected ' + expected);
        }
    }
}
assert(mixIdentityOk, 'MIX_MATRIX × INV_MIX_MATRIX = Identity');

// ── Test 4: Konversi Utilities ──
console.log('\n── Konversi Utilities ──');
assert(validateBinary16('1010101010101010') === true, 'validateBinary16 valid');
assert(validateBinary16('10101010') === false, 'validateBinary16 too short');
assert(validateBinary16('10101010101010102') === false, 'validateBinary16 too long');
assert(validateBinary16('101010101010101a') === false, 'validateBinary16 non-binary');
assert(binaryToHex('1010110111001000') === 'ADC8', 'binaryToHex ADC8');
assert(nibbleToInt('1010') === 10, 'nibbleToInt 1010 = 10');
assert(intToNibble(10) === '1010', 'intToNibble 10 = 1010');

// ── Test 5: Roundtrip Enkripsi ↔ Dekripsi ──
console.log('\n── Roundtrip Tests ──');

var testCases = [
    { name: 'TC1', pt: '1101011100101000', key: '0100101011110101' },
    { name: 'TC2', pt: '1010011100111011', key: '1010011100111011' },
    { name: 'TC3', pt: '0110111101101011', key: '1010011100111011' },
    { name: 'TC4 (all zeros)', pt: '0000000000000000', key: '0000000000000000' },
    { name: 'TC5 (all ones)', pt: '1111111111111111', key: '1111111111111111' },
];

testCases.forEach(function (tc) {
    var encResult = encryptSAES(tc.pt, tc.key);
    var decResult = decryptSAES(encResult.ciphertext, tc.key);
    var roundtripOk = decResult.plaintext === tc.pt;

    assert(roundtripOk, tc.name + ': decrypt(encrypt("' + tc.pt + '")) == plaintext | CT=' + encResult.ciphertext + ' (' + encResult.ciphertextHex + ')');

    if (!roundtripOk) {
        console.log('    Expected: ' + tc.pt);
        console.log('    Got:      ' + decResult.plaintext);
    }
});

// ── Summary ──
console.log('\n══════════════════════════');
console.log('Total: ' + (passed + failed) + ' | ✅ Passed: ' + passed + ' | ❌ Failed: ' + failed);
console.log('══════════════════════════');
