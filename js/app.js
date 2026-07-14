/**
 * ============================================================
 * S-AES Simulator — Application Logic (UI Layer)
 * ============================================================
 * Menghubungkan UI (HTML) dengan implementasi S-AES (saes.js).
 * 
 * Tanggung jawab:
 * - Handle event: submit, reset, mode toggle, tab switch
 * - Validasi input dari user
 * - Render hasil: output, key expansion, step-by-step
 * - Render state matrix 2×2 sebagai visual grid
 * ============================================================
 */

// ── State Aplikasi ─────────────────────────────────────────────
let currentOperation = 'encrypt';   // mode aktif: 'encrypt' atau 'decrypt'
let lastResultBinary = '';          // simpan hasil terakhir untuk copy
let stepsExpanded = false;          // status toggle expand all steps

// ── SVG Icons (dipakai berulang) ───────────────────────────────
const SVG_CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><polyline points="6 9 12 15 18 9"/></svg>';

// ── Inisialisasi ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
    setupModeToggle();
    setupCharCounters();
    setupInputFilter();
    setupSubmitReset();
    setupRefTabs();
    setupTestVector();
});

// ============================================================
// EVENT SETUP
// ============================================================

/**
 * Setup toggle mode Enkripsi / Dekripsi.
 * Klik salah satu tombol → update state dan tampilan.
 */
function setupModeToggle() {
    document.getElementById('btn-mode-encrypt').addEventListener('click', function () {
        setOperation('encrypt');
    });
    document.getElementById('btn-mode-decrypt').addEventListener('click', function () {
        setOperation('decrypt');
    });
}

function setOperation(mode) {
    currentOperation = mode;
    document.getElementById('btn-mode-encrypt').classList.toggle('on', mode === 'encrypt');
    document.getElementById('btn-mode-decrypt').classList.toggle('on', mode === 'decrypt');
    hideError();
}

/**
 * Setup char counter untuk input data dan key.
 * Menampilkan "X / 16" secara real-time saat user mengetik.
 */
function setupCharCounters() {
    document.getElementById('input-data').addEventListener('input', function () {
        document.getElementById('data-char-counter').textContent = this.value.length + ' / 16';
    });
    document.getElementById('input-key').addEventListener('input', function () {
        document.getElementById('key-char-counter').textContent = this.value.length + ' / 16';
    });
}

/**
 * Filter input: hanya izinkan karakter '0' dan '1'.
 * Karakter lain otomatis dihapus saat user mengetik.
 */
function setupInputFilter() {
    ['input-data', 'input-key'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', function () {
            this.value = this.value.replace(/[^01]/g, '');
        });
    });
}

/**
 * Setup tombol Submit dan Reset.
 */
function setupSubmitReset() {
    document.getElementById('btn-submit').addEventListener('click', handleSubmit);
    document.getElementById('btn-reset').addEventListener('click', handleReset);
}

/**
 * Setup tab navigation untuk tabel referensi.
 * Klik tab → tampilkan konten yang sesuai, sembunyikan lainnya.
 */
function setupRefTabs() {
    var tabs = document.querySelectorAll('.ref-tab');
    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            // Hapus class 'on' dari semua tab
            tabs.forEach(function (t) { t.classList.remove('on'); });
            // Tambah class 'on' ke tab yang diklik
            tab.classList.add('on');

            // Sembunyikan semua konten tab
            document.querySelectorAll('.ref-content').forEach(function (c) {
                c.classList.remove('active');
            });
            // Tampilkan konten yang sesuai
            var tabName = tab.getAttribute('data-tab');
            document.getElementById('tab-' + tabName).classList.add('active');
        });
    });
}

/**
 * Setup tombol Load Test Vector.
 * Mengisi input dengan test case siap pakai.
 */
function setupTestVector() {
    document.getElementById('btn-load-test').addEventListener('click', loadTestVector);
}

// ============================================================
// VALIDASI INPUT
// ============================================================

/**
 * Validasi input data dan key dari user.
 * Return object {data, key} jika valid, null jika tidak.
 */
function validateInputs() {
    hideError();

    var data = document.getElementById('input-data').value;
    var key = document.getElementById('input-key').value;

    // Cek data tidak kosong
    if (!data.length) {
        showError('Input data tidak boleh kosong.');
        return null;
    }

    // Cek data tepat 16 bit
    if (!validateBinary16(data)) {
        showError('Input data harus tepat 16 digit biner (0 dan 1).');
        return null;
    }

    // Cek key tidak kosong
    if (!key.length) {
        showError('Key tidak boleh kosong.');
        return null;
    }

    // Cek key tepat 16 bit
    if (!validateBinary16(key)) {
        showError('Key harus tepat 16 digit biner (0 dan 1).');
        return null;
    }

    return { data: data, key: key };
}

// ============================================================
// SUBMIT / RESET / TEST VECTOR
// ============================================================

/**
 * Handle tombol Submit.
 * Menjalankan enkripsi atau dekripsi sesuai mode yang dipilih.
 */
function handleSubmit() {
    var inp = validateInputs();
    if (!inp) return;

    try {
        var result;

        if (currentOperation === 'encrypt') {
            result = encryptSAES(inp.data, inp.key);
            lastResultBinary = result.ciphertext;
            showResult('Ciphertext (Biner)', result.ciphertext,
                       'Ciphertext (Hex)', result.ciphertextHex);
        } else {
            result = decryptSAES(inp.data, inp.key);
            lastResultBinary = result.plaintext;
            showResult('Plaintext (Biner)', result.plaintext,
                       'Plaintext (Hex)', result.plaintextHex);
        }

        renderKeyExpansion(result.steps);
        renderSteps(result.steps);
        scrollToResult();

    } catch (e) {
        showError('Terjadi kesalahan: ' + e.message);
        console.error(e);
    }
}

/**
 * Handle tombol Reset.
 * Kosongkan semua input dan sembunyikan output.
 */
function handleReset() {
    // Kosongkan input
    document.getElementById('input-data').value = '';
    document.getElementById('input-key').value = '';
    document.getElementById('data-char-counter').textContent = '0 / 16';
    document.getElementById('key-char-counter').textContent = '0 / 16';

    // Sembunyikan semua section output
    document.getElementById('result-section').classList.add('hidden');
    document.getElementById('keys-section').classList.add('hidden');
    document.getElementById('steps-section').classList.add('hidden');

    // Reset state
    hideError();
    lastResultBinary = '';
    stepsExpanded = false;

    // Scroll ke atas
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Load test vector ke input fields.
 * Plaintext: 1101011100101000 (D728), Key: 0100101011110101 (4AF5)
 */
function loadTestVector() {
    var dataInput = document.getElementById('input-data');
    var keyInput = document.getElementById('input-key');

    dataInput.value = '1101011100101000';
    keyInput.value = '0100101011110101';

    document.getElementById('data-char-counter').textContent = '16 / 16';
    document.getElementById('key-char-counter').textContent = '16 / 16';

    setOperation('encrypt');

    // Flash hijau sebentar untuk feedback visual
    dataInput.style.borderColor = keyInput.style.borderColor = 'var(--emerald)';
    setTimeout(function () {
        dataInput.style.borderColor = keyInput.style.borderColor = '';
    }, 1200);
}

// ============================================================
// RENDER OUTPUT
// ============================================================

/**
 * Tampilkan hasil di Result Card.
 */
function showResult(labelBin, valueBin, labelHex, valueHex) {
    document.getElementById('result-label-bin').textContent = labelBin;
    document.getElementById('result-binary').textContent = valueBin;
    document.getElementById('result-label-hex').textContent = labelHex;
    document.getElementById('result-hex').textContent = valueHex;
    document.getElementById('result-section').classList.remove('hidden');
}

/**
 * Render Key Expansion detail.
 * Menampilkan K0, K1, K2 dan detail langkah perhitungan.
 */
function renderKeyExpansion(steps) {
    // Cari step Key Expansion
    var keStep = null;
    for (var i = 0; i < steps.length; i++) {
        if (steps[i].stage === 'Key Expansion') {
            keStep = steps[i];
            break;
        }
    }
    if (!keStep) return;

    var d = keStep.detail;
    var container = document.getElementById('keys-detail');

    // Grid K0, K1, K2
    var html = '<div class="ke-grid">';
    var keys = [
        { label: 'K0', value: d.w0 + d.w1, hex: binaryToHex(d.w0 + d.w1) },
        { label: 'K1', value: d.K1, hex: binaryToHex(d.K1) },
        { label: 'K2', value: d.K2, hex: binaryToHex(d.K2) }
    ];
    keys.forEach(function (k) {
        html += '<div class="ke-card">' +
                '  <div class="ke-label">' + k.label + '</div>' +
                '  <div class="ke-value">' + k.value + '</div>' +
                '  <div class="ke-hex">0x' + k.hex + '</div>' +
                '</div>';
    });
    html += '</div>';

    // Detail langkah K1
    html += '<div class="ke-steps">';
    html += '<div class="ke-steps-title">Langkah Perhitungan K1</div>';
    html += keStepRow('w0', d.w0);
    html += keStepRow('w1', d.w1);
    html += keStepRow('RotWord(w1)', d.rotWord1);
    html += keStepRow('SubWord(...)', d.subWord1);
    html += keStepRow('RCON1', d.rcon1);
    html += keStepRow('w2 = w0⊕RCON1⊕Sub', d.w2);
    html += keStepRow('w3 = w2⊕w1', d.w3);
    html += '</div>';

    // Detail langkah K2
    html += '<div class="ke-steps" style="margin-top:.75rem">';
    html += '<div class="ke-steps-title">Langkah Perhitungan K2</div>';
    html += keStepRow('w2', d.w2);
    html += keStepRow('w3', d.w3);
    html += keStepRow('RotWord(w3)', d.rotWord2);
    html += keStepRow('SubWord(...)', d.subWord2);
    html += keStepRow('RCON2', d.rcon2);
    html += keStepRow('w4 = w2⊕RCON2⊕Sub', d.w4);
    html += keStepRow('w5 = w4⊕w3', d.w5);
    html += '</div>';

    container.innerHTML = html;
    document.getElementById('keys-section').classList.remove('hidden');
}

/**
 * Helper: render satu baris langkah key expansion.
 */
function keStepRow(label, value) {
    return '<div class="ke-step-row">' +
           '  <span class="ke-step-label">' + label + '</span>' +
           '  <span class="ke-step-arrow">→</span>' +
           '  <span class="ke-step-val">' + value + '</span>' +
           '</div>';
}

// ============================================================
// RENDER STEP-BY-STEP
// ============================================================

/**
 * Render semua langkah proses sebagai accordion.
 * Setiap langkah menampilkan: nama operasi, deskripsi, state matrix, biner, hex.
 */
function renderSteps(steps) {
    var accordion = document.getElementById('steps-accordion');
    accordion.innerHTML = '';

    // Update judul
    var title = currentOperation === 'encrypt' ? 'Detail Proses Enkripsi' : 'Detail Proses Dekripsi';
    document.getElementById('steps-title').textContent = title;

    // Filter: hanya tampilkan step yang punya matrix (bukan Key Expansion)
    var displaySteps = steps.filter(function (s) { return s.matrix; });

    displaySteps.forEach(function (step, index) {
        var group = document.createElement('div');
        group.className = 'acc-group';
        group.id = 'step-' + index;

        // Tentukan badge class berdasarkan nama stage
        var numClass = getStepNumClass(step.stage);

        // Header accordion
        var header = document.createElement('div');
        header.className = 'acc-hdr';
        header.innerHTML =
            '<div class="acc-hdr-left">' +
            '  <span class="step-num ' + numClass + '">' + (index + 1) + '</span>' +
            '  <span class="acc-title">' + step.stage + '</span>' +
            '</div>' +
            '<span class="acc-chev">' + SVG_CHEV + '</span>';

        header.addEventListener('click', function () {
            group.classList.toggle('open');
        });

        // Body accordion
        var body = document.createElement('div');
        body.className = 'acc-body';

        var inner = document.createElement('div');
        inner.className = 'acc-inner';

        // Deskripsi operasi
        inner.innerHTML = '<div class="step-desc">' + step.description + '</div>';

        // State matrix + info
        inner.innerHTML += renderStateMatrixWrap(step);

        body.appendChild(inner);
        group.appendChild(header);
        group.appendChild(body);
        accordion.appendChild(group);
    });

    // Setup expand all button
    stepsExpanded = false;
    var btnToggle = document.getElementById('btn-toggle-steps');
    btnToggle.onclick = function () { toggleAllSteps(); };

    document.getElementById('steps-section').classList.remove('hidden');
}

/**
 * Tentukan class badge berdasarkan nama stage.
 */
function getStepNumClass(stage) {
    if (stage.includes('Input')) return 'step-num-init';
    if (stage.includes('Round 1') || stage.includes('Inv Round 1')) return 'step-num-r1';
    if (stage.includes('Round 2') || stage.includes('Inv Round 2')) return 'step-num-r2';
    if (stage.includes('K0') || stage.includes('K2')) return 'step-num-final';
    return 'step-num-init';
}

/**
 * Render state matrix 2×2 beserta info biner dan hex.
 * 
 * Menghasilkan HTML:
 * ┌──────┬──────┐
 * │ N0   │ N2   │   Binary: xxxxxxxxxxxxxxxx
 * ├──────┼──────┤   Hex:    XXXX
 * │ N1   │ N3   │
 * └──────┴──────┘
 */
function renderStateMatrixWrap(step) {
    var m = step.matrix;

    var html = '<div class="state-matrix-wrap">';

    // Grid 2×2
    html += '<div class="state-matrix">';
    html += '<div class="state-cell">' + m[0][0] + '</div>';
    html += '<div class="state-cell">' + m[0][1] + '</div>';
    html += '<div class="state-cell">' + m[1][0] + '</div>';
    html += '<div class="state-cell">' + m[1][1] + '</div>';
    html += '</div>';

    // Info biner dan hex
    html += '<div class="state-info">';
    html += '<div class="state-info-row">' +
            '  <span class="state-info-label">Bin:</span>' +
            '  <span class="state-info-val">' + step.binary + '</span>' +
            '</div>';
    html += '<div class="state-info-row">' +
            '  <span class="state-info-label">Hex:</span>' +
            '  <span class="state-info-val">0x' + step.hex + '</span>' +
            '</div>';
    html += '</div>';

    html += '</div>';
    return html;
}

/**
 * Toggle expand/collapse semua step accordion.
 */
function toggleAllSteps() {
    stepsExpanded = !stepsExpanded;
    var groups = document.querySelectorAll('#steps-accordion .acc-group');
    groups.forEach(function (g) {
        g.classList.toggle('open', stepsExpanded);
    });

    var btn = document.getElementById('btn-toggle-steps');
    btn.innerHTML = SVG_CHEV + (stepsExpanded ? ' Collapse All' : ' Expand All');
}

// ============================================================
// ERROR & UTILITY
// ============================================================

/**
 * Tampilkan pesan error.
 */
function showError(msg) {
    var el = document.getElementById('error-message');
    document.getElementById('error-text').textContent = msg;
    el.classList.remove('hidden');
}

/**
 * Sembunyikan pesan error.
 */
function hideError() {
    document.getElementById('error-message').classList.add('hidden');
}

/**
 * Copy hasil ke clipboard.
 */
function copyResult() {
    if (!lastResultBinary) return;

    var text = lastResultBinary + ' (0x' + binaryToHex(lastResultBinary) + ')';

    navigator.clipboard.writeText(text).then(function () {
        var btn = document.getElementById('btn-copy');
        btn.classList.add('copied');
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg> Copied!';
        setTimeout(function () {
            btn.classList.remove('copied');
            btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy';
        }, 2000);
    });
}

/**
 * Scroll halus ke result section.
 */
function scrollToResult() {
    setTimeout(function () {
        document.getElementById('result-section').scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }, 100);
}

// Setup copy button
document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('btn-copy').addEventListener('click', copyResult);
});
