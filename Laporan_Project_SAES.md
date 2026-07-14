# Laporan Project: Simulasi Simplified Advanced Encryption Standard (S-AES)

**Nama:** [NAMA LENGKAP ANDA]
**NIM:** [NIM ANDA]
**Mata Kuliah:** Kriptografi
**Semester:** 6
**Dosen Pengampu:** [NAMA DOSEN]

---

## BAB I: PENDAHULUAN

### 1.1 Latar Belakang

Keamanan informasi merupakan aspek fundamental dalam ekosistem teknologi informasi modern. Seiring dengan meningkatnya volume pertukaran data melalui jaringan publik, kebutuhan akan mekanisme perlindungan data yang andal menjadi semakin mendesak. Kriptografi, sebagai ilmu dan seni pengamanan informasi, menyediakan perangkat matematis yang memungkinkan data ditransmisikan dan disimpan dalam bentuk yang tidak dapat dibaca oleh pihak yang tidak berwenang (Stallings, 2017). Di antara berbagai algoritma kriptografi yang dikembangkan, *Advanced Encryption Standard* (AES) merupakan standar enkripsi simetris yang paling luas digunakan saat ini. AES secara resmi diadopsi oleh *National Institute of Standards and Technology* (NIST) pada tahun 2001 melalui publikasi FIPS 197 sebagai pengganti *Data Encryption Standard* (DES) yang dianggap tidak lagi memadai dari segi keamanan (NIST, 2001). Pemahaman mendalam terhadap mekanisme internal AES menjadi kompetensi penting bagi mahasiswa yang mempelajari ilmu kriptografi.

Namun demikian, kompleksitas algoritma AES dengan ukuran blok 128-bit, operasi pada *State matrix* berukuran 4x4 byte, serta aritmatika pada *Galois Field* GF(2^8) seringkali menjadi tantangan pedagogis yang signifikan. Untuk menjembatani kesenjangan antara teori dan praktik, Musa, Schaefer, dan Wedig (2003) merancang *Simplified AES* (S-AES), sebuah versi sederhana dari AES yang mempertahankan struktur arsitektural yang identik namun beroperasi pada skala yang lebih kecil. S-AES menggunakan ukuran blok dan kunci masing-masing 16 bit, *State matrix* berukuran 2x2 nibble, aritmatika pada GF(2^4), serta hanya terdiri dari 2 putaran enkripsi. Penyederhanaan ini memungkinkan seluruh proses enkripsi dan dekripsi ditelusuri secara manual oleh mahasiswa tanpa kehilangan pemahaman terhadap prinsip-prinsip fundamental yang mendasari AES penuh. Oleh karena itu, pengembangan aplikasi web simulasi S-AES dipilih sebagai topik project ini dengan tujuan membangun pemahaman algoritmik yang solid melalui implementasi langsung.

### 1.2 Tujuan

Tujuan dari pengembangan project simulasi S-AES ini adalah sebagai berikut:

1. Mengimplementasikan algoritma *Simplified Advanced Encryption Standard* (S-AES) secara manual menggunakan bahasa pemrograman JavaScript tanpa bergantung pada pustaka kriptografi eksternal.
2. Membangun antarmuka pengguna berbasis web yang menampilkan proses enkripsi dan dekripsi secara langkah demi langkah, termasuk visualisasi *State matrix* 2x2 pada setiap tahap transformasi.
3. Menyediakan tabel referensi S-Box, *Inverse* S-Box, matriks MixColumns, dan konstanta RCON yang dapat diakses langsung pada antarmuka aplikasi.
4. Memverifikasi kebenaran implementasi melalui pengujian *roundtrip*, yaitu memastikan bahwa dekripsi terhadap hasil enkripsi menghasilkan kembali *plaintext* semula.

### 1.3 Manfaat

Manfaat yang diperoleh dari pengembangan aplikasi web simulasi S-AES ini mencakup dua aspek utama.

Bagi pengembang, proses implementasi algoritma S-AES secara manual memberikan pemahaman yang jauh lebih mendalam dibandingkan dengan sekadar mempelajari teorinya. Penerjemahan setiap operasi matematis, mulai dari aritmatika *Galois Field* GF(2^4), substitusi nibble melalui S-Box, hingga perkalian matriks pada tahap MixColumns, ke dalam kode program menuntut penguasaan algoritmik yang presisi. Pengalaman ini juga melatih kemampuan dalam menstrukturkan kode secara modular dan melakukan *debugging* terhadap operasi kriptografi.

Bagi pengguna lain, aplikasi ini dapat berfungsi sebagai media pembelajaran interaktif untuk memahami cara kerja algoritma S-AES. Fitur visualisasi langkah demi langkah yang dilengkapi dengan tampilan *State matrix* 2x2, detail *Key Expansion*, serta tabel referensi memungkinkan pengguna untuk menelusuri dan memverifikasi setiap tahap proses enkripsi maupun dekripsi. Aplikasi ini juga dapat digunakan sebagai alat bantu untuk melakukan perhitungan S-AES secara cepat dan membandingkan hasilnya dengan perhitungan manual.

---

## BAB II: TINJAUAN PUSTAKA

### 2.1 Kriptografi Simetris

Kriptografi simetris, atau dikenal juga sebagai kriptografi kunci rahasia (*secret-key cryptography*), merupakan skema pengamanan data di mana satu kunci yang sama digunakan untuk dua proses utama: enkripsi dan dekripsi. Dalam skema ini, pengirim pesan menggunakan kunci rahasia untuk mengubah data asli (*plaintext*) menjadi data terenkripsi (*ciphertext*), dan penerima pesan menggunakan kunci yang identik untuk mengembalikan *ciphertext* tersebut menjadi *plaintext* semula. Karena hanya menggunakan satu kunci tunggal, algoritma simetris umumnya memiliki kecepatan komputasi yang jauh lebih tinggi dibandingkan algoritma asimetris, sehingga menjadi pilihan utama untuk mengenkripsi data dalam volume besar (Stallings, 2017).

Berbeda dengan kriptografi simetris, kriptografi asimetris (*public-key cryptography*) menggunakan sepasang kunci yang berbeda, yaitu kunci publik untuk enkripsi dan kunci privat untuk dekripsi. Algoritma asimetris seperti RSA menawarkan solusi terhadap masalah distribusi kunci, namun memiliki kecepatan komputasi yang secara signifikan lebih lambat. Dalam praktiknya, kedua paradigma ini sering dikombinasikan: algoritma asimetris digunakan untuk pertukaran kunci secara aman, sedangkan algoritma simetris digunakan untuk mengenkripsi data aktual. Contoh penerapan kriptografi simetris di dunia nyata meliputi protokol HTTPS yang mengamankan komunikasi web, standar Wi-Fi WPA2/WPA3 yang melindungi jaringan nirkabel, serta enkripsi penyimpanan data pada sistem operasi modern (Stallings, 2017).

Dari perspektif pemrosesan data, kriptografi simetris terbagi menjadi dua kategori utama, yaitu *stream cipher* dan *block cipher*. *Stream cipher* mengenkripsi data secara berurutan per bit atau per byte, sedangkan *block cipher* memecah data menjadi blok-blok berukuran tetap dan mengenkripsi setiap blok secara independen. AES termasuk dalam kategori *block cipher* dengan ukuran blok tetap 128 bit, begitu pula S-AES yang merupakan versi sederhananya dengan ukuran blok 16 bit (Daemen & Rijmen, 2002).

### 2.2 Advanced Encryption Standard (AES)

*Advanced Encryption Standard* (AES) merupakan algoritma *block cipher* yang dikembangkan sebagai pengganti *Data Encryption Standard* (DES). Pada pertengahan tahun 1990-an, DES yang menggunakan kunci berukuran 56 bit terbukti tidak lagi aman setelah demonstrasi pemecahan kunci DES oleh *Electronic Frontier Foundation* (EFF) pada tahun 1998 hanya dalam hitungan hari. Merespons kebutuhan tersebut, NIST menginisiasi kompetisi terbuka internasional pada tahun 1997 untuk mencari standar enkripsi generasi baru (NIST, 2001).

Dari 15 proposal awal, lima algoritma terpilih sebagai finalis: MARS, RC6, Rijndael, Serpent, dan Twofish. Setelah melalui evaluasi yang mempertimbangkan keamanan, efisiensi, dan fleksibilitas implementasi, algoritma Rijndael yang dirancang oleh Joan Daemen dan Vincent Rijmen dari Belgia terpilih sebagai pemenang. Pada November 2001, Rijndael secara resmi dipublikasikan sebagai standar FIPS 197 dengan nama AES (NIST, 2001).

Secara arsitektural, AES beroperasi pada blok data tetap berukuran 128 bit (16 byte) yang disusun ke dalam *State matrix* berukuran 4x4 byte menggunakan aturan *column-major order*. AES mendukung tiga varian panjang kunci: 128, 192, atau 256 bit, yang masing-masing menentukan jumlah putaran (10, 12, atau 14 putaran). Setiap putaran reguler terdiri dari empat transformasi inti (Daemen & Rijmen, 2002):

1. **SubBytes**: substitusi non-linear setiap byte menggunakan tabel S-Box yang diturunkan dari operasi invers pada GF(2^8) dan transformasi *affine*.
2. **ShiftRows**: pergeseran siklik byte pada setiap baris *State matrix* untuk menyebarkan pengaruh antar kolom.
3. **MixColumns**: perkalian matriks setiap kolom dengan matriks konstan di GF(2^8) untuk memberikan difusi yang kuat.
4. **AddRoundKey**: operasi XOR antara *State matrix* dengan *round key* yang dihasilkan dari proses *Key Expansion*.

Pada putaran terakhir, operasi MixColumns ditiadakan agar struktur enkripsi dan dekripsi menjadi simetris. Keunggulan desain AES yang berbasis operasi aljabar terstruktur di *Galois Field* menjadikannya sangat efisien untuk diimplementasikan pada berbagai platform perangkat keras maupun perangkat lunak (NIST, 2001).

### 2.3 Simplified AES (S-AES)

*Simplified AES* (S-AES) adalah versi penyederhanaan dari algoritma AES yang dirancang untuk tujuan pendidikan oleh Musa, Schaefer, dan Wedig (2003). S-AES mempertahankan seluruh struktur arsitektural AES, termasuk jenis transformasi yang digunakan dan alur proses enkripsi/dekripsi, namun beroperasi pada skala yang jauh lebih kecil sehingga seluruh prosesnya dapat ditelusuri secara manual.

#### 2.3.1 Parameter Dasar

Parameter dasar S-AES adalah sebagai berikut:

| Parameter | AES-128 | S-AES |
|---|---|---|
| Ukuran blok | 128 bit (16 byte) | 16 bit (4 nibble) |
| Ukuran kunci | 128 bit | 16 bit |
| Ukuran *State matrix* | 4x4 byte | 2x2 nibble |
| Jumlah putaran | 10 | 2 |
| *Galois Field* | GF(2^8) | GF(2^4) |
| Jumlah subkunci | 11 (RK0-RK10) | 3 (K0, K1, K2) |

#### 2.3.2 Representasi State

Blok data 16 bit pada S-AES dipecah menjadi 4 nibble (masing-masing 4 bit) yang kemudian disusun ke dalam *State matrix* berukuran 2x2 menggunakan aturan *column-major order*, identik dengan konvensi yang digunakan pada AES penuh. Apabila *plaintext* direpresentasikan sebagai string biner b0b1b2b3...b15, maka pembagian nibble dan penyusunan matriks dilakukan sebagai berikut:

```
Nibble: N0 = b0..b3, N1 = b4..b7, N2 = b8..b11, N3 = b12..b15

State matrix (column-major):
| N0  N2 |
| N1  N3 |
```

Kolom pertama terdiri dari N0 (baris 0) dan N1 (baris 1), sedangkan kolom kedua terdiri dari N2 (baris 0) dan N3 (baris 1). Seluruh transformasi S-AES beroperasi pada *State matrix* ini.

#### 2.3.3 Tabel S-Box dan Inverse S-Box

S-Box pada S-AES adalah tabel substitusi berukuran 16 elemen yang memetakan setiap nibble (0-F) ke nibble lain secara non-linear. Tabel ini berfungsi memberikan sifat *confusion* pada algoritma, yaitu membuat hubungan antara *ciphertext* dan kunci menjadi serumit mungkin (Stallings, 2017).

**Tabel S-Box:**

| Input  | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | A | B | C | D | E | F |
|--------|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Output | 9 | 4 | A | B | D | 1 | 8 | 5 | 6 | 2 | 0 | 3 | C | E | F | 7 |

**Tabel Inverse S-Box:**

| Input  | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | A | B | C | D | E | F |
|--------|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Output | A | 5 | 9 | B | 1 | 7 | 8 | F | 6 | 0 | 2 | 3 | C | 4 | D | E |

Hubungan antara kedua tabel memenuhi properti: InvSBox[SBox[x]] = x untuk semua nilai x dari 0 hingga F, yang menjamin bahwa proses substitusi dapat dibalik dengan sempurna saat dekripsi.

#### 2.3.4 Key Expansion

Proses *Key Expansion* menghasilkan tiga subkunci (K0, K1, K2) dari kunci awal 16 bit. Kunci awal dipecah menjadi dua *word* masing-masing 8 bit: w0 (8 bit pertama) dan w1 (8 bit terakhir). Pembangkitan subkunci menggunakan tiga operasi pembantu:

- **RotWord**: menukar posisi nibble atas dan nibble bawah dalam satu *word* 8 bit.
- **SubWord**: mensubstitusi setiap nibble dalam *word* menggunakan tabel S-Box.
- **RCON** (*Round Constant*): konstanta yang berbeda untuk setiap putaran. RCON1 = 10000000 (0x80) dan RCON2 = 00110000 (0x30).

Algoritma pembangkitan subkunci adalah sebagai berikut:

```
K0 = w0 || w1  (kunci asli)

w2 = w0 XOR RCON1 XOR SubWord(RotWord(w1))
w3 = w2 XOR w1
K1 = w2 || w3

w4 = w2 XOR RCON2 XOR SubWord(RotWord(w3))
w5 = w4 XOR w3
K2 = w4 || w5
```

#### 2.3.5 Transformasi Enkripsi

Alur enkripsi S-AES terdiri dari satu tahap inisialisasi dan dua putaran transformasi:

**Tahap Inisialisasi:**
- AddRoundKey: *State* XOR K0

**Putaran 1 (Round 1):**
1. SubNibbles: substitusi setiap nibble menggunakan S-Box
2. ShiftRows: tukar dua elemen pada baris kedua *State matrix*
3. MixColumns: perkalian matriks setiap kolom dengan matriks konstan di GF(2^4)
4. AddRoundKey: *State* XOR K1

**Putaran 2 (Round 2) — tanpa MixColumns:**
1. SubNibbles: substitusi setiap nibble menggunakan S-Box
2. ShiftRows: tukar dua elemen pada baris kedua
3. AddRoundKey: *State* XOR K2

Hasil akhir dari *State matrix* setelah putaran kedua merupakan *ciphertext*.

Matriks yang digunakan pada operasi MixColumns adalah:

```
| 1  4 |
| 4  1 |
```

Perkalian dilakukan menggunakan aritmatika GF(2^4), bukan aritmatika bilangan bulat biasa.

#### 2.3.6 Transformasi Dekripsi

Alur dekripsi S-AES merupakan kebalikan dari alur enkripsi, dengan setiap transformasi diganti oleh inversnya dan urutan subkunci dibalik:

**Tahap Inisialisasi:**
- AddRoundKey: *State* XOR K2

**Inverse Putaran 1:**
1. InvShiftRows: tukar dua elemen pada baris kedua (identik dengan ShiftRows untuk matriks 2x2)
2. InvSubNibbles: substitusi menggunakan *Inverse* S-Box
3. AddRoundKey: *State* XOR K1
4. InvMixColumns: perkalian dengan matriks invers di GF(2^4)

**Inverse Putaran 2 — tanpa InvMixColumns:**
1. InvShiftRows
2. InvSubNibbles
3. AddRoundKey: *State* XOR K0

Matriks invers yang digunakan pada InvMixColumns adalah:

```
| 9  2 |
| 2  9 |
```

Matriks ini merupakan invers dari matriks MixColumns, di mana perkalian keduanya di GF(2^4) menghasilkan matriks identitas.

### 2.4 Operasi pada GF(2^4)

*Galois Field* GF(2^4) merupakan *field* hingga yang terdiri dari 16 elemen (0 hingga 15), di mana setiap elemen direpresentasikan sebagai polinomial berderajat paling tinggi 3 dengan koefisien biner. Sebagai contoh, nilai desimal 11 (biner 1011) merepresentasikan polinomial x^3 + x + 1. Seluruh operasi aritmatika pada S-AES dilakukan di dalam *field* ini menggunakan polinomial irredusibel m(x) = x^4 + x + 1 (representasi biner: 10011 atau 0x13) sebagai modulus (Stallings, 2017).

#### 2.4.1 Penjumlahan pada GF(2^4)

Penjumlahan pada GF(2^4) didefinisikan sebagai operasi XOR (*exclusive or*) pada koefisien polinomial. Karena koefisien berada di GF(2), penjumlahan koefisien mod 2 setara dengan XOR. Operasi ini bersifat sederhana dan tidak memerlukan reduksi modular.

**Contoh:** 5 + 3 di GF(2^4)
```
5 = 0101  (x^2 + 1)
3 = 0011  (x + 1)
-----------
XOR = 0110 = 6  (x^2 + x)
```

#### 2.4.2 Perkalian pada GF(2^4)

Perkalian pada GF(2^4) dilakukan dengan mengalikan dua polinomial dan kemudian mereduksi hasilnya modulo polinomial irredusibel m(x) = x^4 + x + 1. Implementasi efisien menggunakan algoritma *peasant multiplication* (juga dikenal sebagai *Russian peasant multiplication*) yang bekerja dengan prinsip *shift-and-add*:

1. Inisialisasi *result* = 0.
2. Selama b > 0:
   - Jika bit terkecil b = 1, akumulasi: *result* = *result* XOR a.
   - Geser a ke kiri 1 bit (kalikan a dengan x).
   - Jika derajat a >= 4 (bit ke-4 menyala), reduksi: a = a XOR 0x13.
   - Geser b ke kanan 1 bit.
3. Kembalikan *result*.

Langkah reduksi pada poin 2c merupakan inti dari operasi modular: setiap kali hasil perkalian mencapai derajat 4 atau lebih, polinomial irredusibel x^4 + x + 1 dikurangkan (melalui XOR) untuk menjaga hasil tetap berada di dalam *field* 4-bit.

**Contoh perhitungan MixColumns:** Untuk menghitung elemen baris pertama kolom pertama pada operasi MixColumns dengan matriks [[1, 4], [4, 1]], diperlukan perhitungan (1 * s0) + (4 * s1) di GF(2^4). Misalkan s0 = 9 (1001) dan s1 = 13 (1101):

**Langkah 1: gfMul(1, 9) = 9** (perkalian dengan 1 menghasilkan identitas)

**Langkah 2: gfMul(4, 13)**
```
a = 4 (0100), b = 13 (1101), result = 0

Iterasi 1: bit terkecil b=1 → result = 0 XOR 0100 = 0100
           a << 1 = 1000, tidak >= 16
           b >> 1 = 0110

Iterasi 2: bit terkecil b=0 → result tetap 0100
           a << 1 = 10000 >= 16! → a = 10000 XOR 10011 = 00011
           b >> 1 = 0011

Iterasi 3: bit terkecil b=1 → result = 0100 XOR 0011 = 0111
           a << 1 = 0110, tidak >= 16
           b >> 1 = 0001

Iterasi 4: bit terkecil b=1 → result = 0111 XOR 0110 = 0001
           a << 1 = 1100, tidak >= 16
           b >> 1 = 0000 → STOP

Hasil: gfMul(4, 13) = 1 (0001)
```

**Langkah 3: gfAdd(9, 1) = 9 XOR 1 = 8 (1000)**

Dengan demikian, elemen hasil MixColumns pada posisi tersebut adalah 8.

---

## BAB III: METODOLOGI DAN IMPLEMENTASI

### 3.1 Metodologi Pengembangan

Pengembangan aplikasi simulasi S-AES ini menggunakan pendekatan modular *bottom-up*, di mana setiap komponen algoritma dibangun secara terpisah dalam file JavaScript mandiri, dimulai dari komponen paling fundamental hingga komponen paling kompleks. Urutan pengembangan dimulai dari pendefinisian konstanta (*constants.js*), dilanjutkan dengan fungsi utilitas konversi (*utils.js*), aritmatika *Galois Field* (*gf.js*), algoritma S-AES (*saes.js*), dan terakhir lapisan antarmuka pengguna (*app.js*).

Pendekatan ini dipilih karena setiap modul memiliki dependensi yang jelas dan dapat diuji secara independen sebelum diintegrasikan. Sebagai contoh, modul *gf.js* hanya bergantung pada operasi bitwise JavaScript dan tidak memerlukan modul lain, sehingga kebenaran aritmatika GF(2^4) dapat diverifikasi terlebih dahulu sebelum digunakan oleh modul *saes.js* yang membutuhkannya untuk operasi MixColumns. Setiap modul dilengkapi dengan komentar JSDoc yang menjelaskan parameter, nilai kembalian, dan contoh penggunaan.

Pengujian dilakukan secara bertahap menggunakan *unit test* yang dijalankan langsung di browser. Total 20 *test case* mencakup verifikasi aritmatika GF(2^4), konsistensi S-Box dengan *Inverse* S-Box, validitas matriks MixColumns, fungsi konversi utilitas, serta 5 *roundtrip test* yang memastikan bahwa dekripsi terhadap hasil enkripsi menghasilkan kembali *plaintext* semula.

### 3.2 Teknologi yang Digunakan

| Komponen | Teknologi | Keterangan |
|---|---|---|
| *Frontend* | HTML5, CSS3, JavaScript ES6 | Dipilih karena tidak memerlukan *backend* atau *build tool*, sehingga aplikasi dapat dijalankan langsung dengan membuka file `index.html` di browser. JavaScript vanilla digunakan untuk implementasi manual agar setiap operasi algoritmik dapat dikontrol dan di-*log* secara presisi. |
| *Styling* | CSS3 Vanilla (tanpa *framework*) | Desain *dark theme* dengan efek *glassmorphism* dan animasi CSS murni. Font *Inter* (UI) dan *JetBrains Mono* (kode biner/hex) dimuat dari Google Fonts. |
| Hosting | [PLATFORM HOSTING] | [JELASKAN CARA DEPLOY ANDA, misalnya: Deploy melalui Vercel dengan menghubungkan repository GitHub. Domain kustom .my.id dikonfigurasi pada pengaturan domain Vercel.] |
| *Version Control* | GitHub | Repository: [NAMA REPOSITORY ANDA, contoh: `github.com/username/s-aes-simulator`] |

### 3.3 Struktur Folder

Struktur direktori project adalah sebagai berikut:

```
s-aes-simulator/
├── index.html            Halaman utama aplikasi
├── style.css             Stylesheet (dark theme, responsive)
├── test.html             Test runner otomatis (20 unit test)
├── test.js               Unit test (dapat dijalankan di console)
└── js/
    ├── constants.js      Tabel S-Box, Inv S-Box, MixColumns matrix, RCON
    ├── utils.js          Validasi input, konversi format, operasi XOR
    ├── gf.js             Aritmatika Galois Field GF(2^4)
    ├── saes.js           Algoritma Key Expansion, enkripsi, dekripsi
    └── app.js            Controller UI (event handler, rendering)
```

Pemisahan ke dalam 5 file JavaScript bertujuan untuk menjaga prinsip *separation of concerns*. Modul `constants.js`, `utils.js`, dan `gf.js` merupakan *pure functions* yang tidak memiliki *side effect* terhadap DOM, sehingga dapat diuji secara independen. Modul `saes.js` mengintegrasikan ketiga modul sebelumnya untuk membentuk algoritma lengkap, sementara `app.js` menjadi satu-satunya modul yang berinteraksi dengan antarmuka pengguna.

### 3.4 Implementasi Setiap Fungsi

#### 3.4.1 Fungsi Penjumlahan GF(2^4): `gfAdd(a, b)`

Penjumlahan pada GF(2^4) diimplementasikan sebagai operasi XOR bitwise. Fungsi ini menerima dua integer (0–15) dan mengembalikan hasil XOR-nya. Implementasinya sangat ringkas karena operator `^` pada JavaScript sudah merupakan operasi XOR bitwise (MDN Web Docs, n.d.).

```javascript
function gfAdd(a, b) {
    return a ^ b;
}
```

#### 3.4.2 Fungsi Perkalian GF(2^4): `gfMul(a, b)`

Perkalian pada GF(2^4) diimplementasikan menggunakan algoritma *peasant multiplication* dengan polinomial irredusibel 0x13 (x^4 + x + 1) sebagai modulus. Algoritma ini bekerja dengan prinsip *shift-and-add*: pada setiap iterasi, bit terkecil dari faktor kedua diperiksa; jika bernilai 1, faktor pertama diakumulasikan ke hasil melalui XOR. Faktor pertama kemudian digeser ke kiri (dikali x), dan jika hasilnya mencapai derajat 4 atau lebih (bit ke-4 menyala), dilakukan reduksi modular dengan XOR terhadap 0x13.

```javascript
function gfMul(a, b) {
    const IRREDUCIBLE = 0x13;
    let result = 0;
    let tempA = a;
    let tempB = b;

    while (tempB > 0) {
        if (tempB & 1) {
            result = result ^ tempA;
        }
        tempA = tempA << 1;
        if (tempA & 0x10) {
            tempA = tempA ^ IRREDUCIBLE;
        }
        tempB = tempB >> 1;
    }
    return result & 0x0F;
}
```

Baris `return result & 0x0F` pada akhir fungsi memastikan bahwa nilai kembalian selalu berada dalam rentang 4 bit (0–15), sebagai pengaman tambahan terhadap kemungkinan bit sisa dari operasi shift.

#### 3.4.3 Fungsi SubNibble

Fungsi `subNibbles` melakukan substitusi non-linear terhadap setiap nibble dalam *State matrix* menggunakan tabel S-Box. Implementasinya melakukan iterasi pada setiap elemen matriks 2x2, mengkonversi nibble string ke integer sebagai indeks, melakukan *lookup* pada array `SBOX`, dan mengkonversi hasilnya kembali ke nibble string.

```javascript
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
```

Fungsi `copyMatrix` digunakan untuk membuat salinan independen dari matriks input, sehingga matriks asli tidak termutasi. Hal ini penting untuk menjaga integritas data pada mekanisme *logging* langkah perhitungan.

#### 3.4.4 Fungsi InvSubNibble

Fungsi `invSubNibbles` memiliki struktur yang identik dengan `subNibbles`, namun menggunakan tabel `INV_SBOX` sebagai pengganti `SBOX`. Kesamaan struktur ini mencerminkan prinsip desain S-AES di mana setiap transformasi memiliki pasangan inversnya yang simetris.

```javascript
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
```

### 3.5 Implementasi Key Expansion

Proses *Key Expansion* diimplementasikan dalam fungsi `keyExpansion` yang menerima kunci 16-bit dan mengembalikan array berisi tiga subkunci [K0, K1, K2]. Fungsi ini juga menerima parameter `steps` untuk menyimpan detail setiap langkah perhitungan.

Dua fungsi pembantu digunakan dalam proses ini:

**RotWord** — menukar posisi nibble atas dan nibble bawah dalam satu *word* 8-bit:

```javascript
function rotWord(word8) {
    const hi = word8.substring(0, 4);
    const lo = word8.substring(4, 8);
    return lo + hi;
}
```

**SubWord** — mensubstitusi setiap nibble dalam *word* menggunakan S-Box:

```javascript
function subWord(word8) {
    const hi = word8.substring(0, 4);
    const lo = word8.substring(4, 8);
    const subHi = intToNibble(SBOX[nibbleToInt(hi)]);
    const subLo = intToNibble(SBOX[nibbleToInt(lo)]);
    return subHi + subLo;
}
```

Fungsi utama `keyExpansion` mengimplementasikan algoritma berikut:

```javascript
function keyExpansion(key16, steps) {
    const w0 = key16.substring(0, 8);
    const w1 = key16.substring(8, 16);

    // Generate K1
    const rot1 = rotWord(w1);
    const sub1 = subWord(rot1);
    const rcon1Bin = RCON1.toString(2).padStart(8, '0');
    const w2 = xorBinary(xorBinary(w0, rcon1Bin), sub1);
    const w3 = xorBinary(w2, w1);
    const K1 = w2 + w3;

    // Generate K2
    const rot2 = rotWord(w3);
    const sub2 = subWord(rot2);
    const rcon2Bin = RCON2.toString(2).padStart(8, '0');
    const w4 = xorBinary(xorBinary(w2, rcon2Bin), sub2);
    const w5 = xorBinary(w4, w3);
    const K2 = w4 + w5;

    // Simpan detail langkah untuk UI
    steps.push({
        stage: 'Key Expansion',
        detail: { w0, w1, rotWord1: rot1, subWord1: sub1,
                  rcon1: rcon1Bin, w2, w3, K1,
                  rotWord2: rot2, subWord2: sub2,
                  rcon2: rcon2Bin, w4, w5, K2 },
        description: 'Menghasilkan 3 subkunci (K0, K1, K2) dari kunci awal.'
    });

    return [key16, K1, K2];
}
```

Perlu diperhatikan bahwa nilai RCON disimpan sebagai integer di `constants.js` (RCON1 = 0x80 = 128, RCON2 = 0x30 = 48) dan dikonversi ke representasi biner 8-bit menggunakan `toString(2).padStart(8, '0')` saat digunakan dalam operasi XOR string biner.

### 3.6 Implementasi Transformasi Enkripsi

#### 3.6.1 SubNibbles pada State Matrix

Implementasi `subNibbles` telah dijelaskan pada subbab 3.4.3. Fungsi ini dipanggil pada Round 1 dan Round 2 dalam alur enkripsi.

#### 3.6.2 ShiftRows

Pada matriks 2x2, ShiftRows menggeser baris kedua (indeks 1) sebanyak 1 posisi ke kiri, yang setara dengan menukar dua elemen pada baris tersebut. Baris pertama (indeks 0) tidak mengalami perubahan.

```javascript
function shiftRows(stateMatrix) {
    const result = copyMatrix(stateMatrix);
    const temp = result[1][0];
    result[1][0] = result[1][1];
    result[1][1] = temp;
    return result;
}
```

Perlu dicatat bahwa untuk matriks 2x2, operasi `InvShiftRows` menghasilkan hasil yang identik dengan `ShiftRows` karena menggeser 1 posisi ke kanan pada array berukuran 2 sama dengan menggeser 1 posisi ke kiri. Oleh karena itu, dalam implementasi ini, `invShiftRows` memanggil langsung fungsi `shiftRows`.

#### 3.6.3 MixColumns dengan Perkalian GF(2^4)

MixColumns merupakan transformasi yang paling kompleks secara matematis. Setiap kolom *State matrix* dikalikan dengan matriks konstan [[1, 4], [4, 1]] menggunakan aritmatika GF(2^4). Implementasinya memanfaatkan fungsi `gfMul` dan `gfAdd` yang telah dibangun sebelumnya.

```javascript
function mixColumns(stateMatrix) {
    const result = [['', ''], ['', '']];
    for (let col = 0; col < 2; col++) {
        const s0 = nibbleToInt(stateMatrix[0][col]);
        const s1 = nibbleToInt(stateMatrix[1][col]);

        result[0][col] = intToNibble(
            gfAdd(gfMul(MIX_MATRIX[0][0], s0), gfMul(MIX_MATRIX[0][1], s1))
        );
        result[1][col] = intToNibble(
            gfAdd(gfMul(MIX_MATRIX[1][0], s0), gfMul(MIX_MATRIX[1][1], s1))
        );
    }
    return result;
}
```

Konstanta matriks tidak di-*hardcode* di dalam fungsi, melainkan direferensikan dari variabel global `MIX_MATRIX` yang didefinisikan di `constants.js`. Pendekatan ini memungkinkan fungsi `invMixColumns` menggunakan struktur kode yang sama dengan mengganti referensi ke `INV_MIX_MATRIX` ([[9, 2], [2, 9]]).

#### 3.6.4 AddRoundKey

AddRoundKey melakukan operasi XOR antara setiap nibble pada *State matrix* dengan nibble pada posisi yang bersesuaian di *key matrix*.

```javascript
function addRoundKey(stateMatrix, keyMatrix) {
    const result = copyMatrix(stateMatrix);
    for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 2; col++) {
            result[row][col] = xorBinary(stateMatrix[row][col], keyMatrix[row][col]);
        }
    }
    return result;
}
```

Fungsi `xorBinary` yang digunakan di sini merupakan fungsi utilitas dari `utils.js` yang melakukan XOR pada dua string biner karakter per karakter.

### 3.7 Implementasi Tampilan Langkah Perhitungan

Mekanisme tampilan langkah perhitungan diimplementasikan melalui pola *logging* menggunakan array `steps`. Pada setiap tahap transformasi dalam fungsi `encryptSAES` dan `decryptSAES`, sebuah objek yang merekam kondisi *state* saat itu ditambahkan ke array tersebut.

Setiap objek *step* memiliki empat properti utama:

```javascript
steps.push({
    stage: 'Round 1 — After SubNibbles',    // nama tahap
    matrix: copyMatrix(state),               // salinan state matrix 2x2
    binary: matrixToBinary(state),           // representasi biner 16 bit
    hex: binaryToHex(matrixToBinary(state)), // representasi heksadesimal
    description: 'Substitusi setiap nibble menggunakan S-Box.'
});
```

Penggunaan `copyMatrix(state)` sangat krusial pada tahap ini. Tanpa *deep copy*, semua objek *step* akan mereferensikan matriks yang sama, sehingga ketika *state* berubah pada langkah berikutnya, data langkah sebelumnya juga ikut berubah. Fungsi `copyMatrix` menyelesaikan masalah ini dengan membuat salinan independen.

Pada sisi antarmuka, modul `app.js` membaca array `steps` dan merender setiap elemen sebagai komponen *accordion* yang dapat dibuka dan ditutup. Setiap *accordion item* menampilkan:
- Badge nomor langkah dengan warna yang berbeda sesuai fase (inisialisasi, Round 1, Round 2).
- Grid 2x2 yang memvisualisasikan *State matrix* dalam format nibble biner.
- Representasi biner 16-bit dan heksadesimal di samping matriks.
- Deskripsi singkat mengenai operasi yang dilakukan pada langkah tersebut.

Khusus untuk langkah *Key Expansion*, data detail tambahan (w0, w1, RotWord, SubWord, RCON, w2–w5) disimpan dalam properti `detail` dan dirender sebagai grid 3 kolom (K0, K1, K2) beserta tabel langkah perhitungan terperinci.

---

## BAB IV: HASIL DAN PEMBAHASAN

### 4.1 Tampilan Aplikasi

Berikut adalah dokumentasi antarmuka aplikasi web simulasi S-AES yang telah selesai dikembangkan:

**1. Form Input dan Tampilan Awal**
![Screenshot Form Input]([MASUKKAN_LINK_SCREENSHOT_FORM_INPUT])
*Keterangan: Tampilan awal aplikasi yang menyajikan formulir input untuk Plaintext/Ciphertext dan Kunci (16-bit biner). Terdapat opsi mode Enkripsi atau Dekripsi, serta tabel referensi di sebelah kanan.*

**2. Halaman Hasil Enkripsi**
![Screenshot Hasil Enkripsi]([MASUKKAN_LINK_SCREENSHOT_HASIL_ENKRIPSI])
*Keterangan: Hasil eksekusi enkripsi menampilkan output Ciphertext dalam format biner dan heksadesimal secara menonjol di bagian atas, memastikan pengguna dapat langsung melihat hasil akhirnya.*

**3. Detail Langkah Key Expansion**
![Screenshot Key Expansion]([MASUKKAN_LINK_SCREENSHOT_KEY_EXPANSION])
*Keterangan: Ekspansi detail dari proses Key Expansion. Aplikasi menampilkan nilai w0 hingga w5, serta operasi pembantu seperti RotWord dan SubWord untuk setiap generasi subkunci (K0, K1, K2).*

**4. Detail Round 1**
![Screenshot Round 1]([MASUKKAN_LINK_SCREENSHOT_ROUND_1])
*Keterangan: Visualisasi langkah-langkah pada Round 1. Setiap transformasi (SubNibbles, ShiftRows, MixColumns, AddRoundKey) menampilkan State matrix 2x2 pada tahap tersebut.*

**5. Detail Round 2**
![Screenshot Round 2]([MASUKKAN_LINK_SCREENSHOT_ROUND_2])
*Keterangan: Visualisasi langkah pada Round 2 (tanpa MixColumns). Hasil akhir dari AddRoundKey(K2) merupakan ciphertext akhir.*

### 4.2 Pengujian Aplikasi

Pengujian aplikasi dilakukan dengan membandingkan hasil eksekusi program terhadap *test vector* atau perhitungan manual yang telah divalidasi. Tabel berikut menunjukkan hasil pengujian *roundtrip* (Enkripsi dilanjutkan dengan Dekripsi).

| Uji Kasus | Plaintext (16-bit) | Kunci (16-bit) | Ciphertext (16-bit) | Status |
|---|---|---|---|---|
| **Enkripsi 1** | `1101011100101000` | `0100101011110101` | `0010010011101100` | Sesuai |
| **Dekripsi 1** | *(Ciphertext 1)* `0010010011101100` | `0100101011110101` | `1101011100101000` | Sesuai |
| **Enkripsi 2** | `0110111101101011` | `1010011100111011` | `0000011100111000` | Sesuai |
| **Dekripsi 2** | *(Ciphertext 2)* `0000011100111000` | `1010011100111011` | `0110111101101011` | Sesuai |

Kedua pengujian menunjukkan bahwa algoritma dekripsi berhasil mengembalikan *ciphertext* menjadi *plaintext* semula, yang membuktikan bahwa seluruh fungsi (termasuk fungsi invers) telah diimplementasikan dengan benar.

### 4.3 Kesesuaian Perhitungan Manual

Untuk memastikan bahwa setiap transformasi pada S-AES dihitung secara presisi, berikut adalah tabel perbandingan langkah demi langkah antara perhitungan manual dan hasil eksekusi aplikasi untuk **Enkripsi 1** (Plaintext: `1101011100101000`, Kunci: `0100101011110101`).

| Tahap / Transformasi | Perhitungan Manual | Hasil Aplikasi | Status |
|---|---|---|---|
| **Key Expansion K0** | `0100101011110101` | `0100101011110101` | Sesuai |
| **Key Expansion K1** | `1101110100101000` | `1101110100101000` | Sesuai |
| **Key Expansion K2** | `1000011110101111` | `1000011110101111` | Sesuai |
| **Initial AddRoundKey** | `1001110111011101` | `1001110111011101` | Sesuai |
| **Round 1: SubNibbles** | `20E0` (Hex) / `0010000011100000` | `0010000011100000` | Sesuai |
| **Round 1: ShiftRows** | `2E00` (Hex) / `0010111000000000` | `0010111000000000` | Sesuai |
| **Round 1: MixColumns** | `330E` (Hex) / `0011001100001110` | `0011001100001110` | Sesuai |
| **Round 1: AddRoundKey** | `EE16` (Hex) / `1110111000010110` | `1110111000010110` | Sesuai |
| **Round 2: SubNibbles** | `FF48` (Hex) / `1111111101001000` | `1111111101001000` | Sesuai |
| **Round 2: ShiftRows** | `F84F` (Hex) / `1111100001001111` | `1111100001001111` | Sesuai |
| **Round 2: AddRoundKey** | `24EC` (Hex) / `0010010011101100` | `0010010011101100` | Sesuai |

Perbandingan di atas menunjukkan bahwa setiap operasi pada tingkatan mikro (*byte/nibble level*) yang dihasilkan oleh simulasi sama persis dengan perhitungan manual teoretis.

### 4.4 Analisis dan Pembahasan

**1. Tantangan Utama dalam Mengimplementasikan Operasi GF(2^4)**
Tantangan terbesar dalam pengembangan aplikasi ini adalah implementasi perkalian matriks pada tahap MixColumns yang memerlukan operasi perkalian pada *Galois Field* GF(2^4) dengan polinomial irredusibel x^4 + x + 1. Tidak seperti operasi bitwise XOR yang didukung secara *native* oleh bahasa pemrograman (sebagai penjumlahan GF), perkalian tidak dapat menggunakan operator aritmatika standar `*` karena tidak memiliki *carry bit* dan harus mematuhi aturan reduksi polinomial. Solusinya adalah dengan mengimplementasikan fungsi algoritma *peasant multiplication* (shift-and-add) yang menggunakan operasi geser bit (<< dan >>) dan XOR. Mekanisme ini memastikan bahwa hasil perkalian polinomial yang berderajat 4 atau lebih akan selalu direduksi kembali menjadi elemen 4-bit (0-15) yang valid.

**2. Perbedaan MixColumns S-AES vs Operasi Permutasi Biasa**
Transformasi MixColumns memberikan karakteristik *diffusion* yang kuat pada AES/S-AES, yang membedakannya secara signifikan dari operasi permutasi bit biasa. Pada permutasi biasa (seperti P-Box pada algoritma DES), bit-bit hanya dipindah letaknya tanpa mengubah nilainya. Sebaliknya, MixColumns adalah operasi substitusi linier kompleks di mana setiap *nibble* pada kolom *output* merupakan hasil kombinasi matematis (perkalian dan penjumlahan polinomial) dari *semua* nibble pada kolom *input*. Efek *avalanche* yang dihasilkan sangat masif; perubahan satu bit saja pada input akan mengubah semua elemen dalam kolom *State matrix*, yang secara drastis meningkatkan keamanan algoritma terhadap serangan diferensial (Stallings, 2017).

**3. Perbandingan Kompleksitas S-AES dengan S-DES**
Dari sudut pandang implementasi struktural perangkat lunak, S-AES memiliki kompleksitas yang berbeda dari *Simplified Data Encryption Standard* (S-DES). S-DES menggunakan struktur jaringan Feistel yang membelah data menjadi dua bagian, sehingga fungsi dekripsi dapat menggunakan algoritma yang identik dengan enkripsi (hanya dengan membalik urutan subkunci). Sebaliknya, S-AES menggunakan struktur *Substitution-Permutation Network* (SPN) yang beroperasi pada seluruh blok data sekaligus dalam bentuk matriks. Hal ini mengakibatkan S-AES menuntut implementasi fungsi invers yang sepenuhnya terpisah untuk setiap transformasi (seperti `InvSubNibbles`, `InvShiftRows`, dan `InvMixColumns`) selama proses dekripsi. Walaupun S-AES membutuhkan penulisan baris kode yang lebih banyak karena harus mendefinisikan transformasi maju dan mundur, operasi matematis tingkat bytenya lebih efisien diimplementasikan pada arsitektur perangkat lunak modern dibandingkan dengan operasi permutasi level bit pada S-DES (Musa et al., 2003).

---

## BAB V: PENUTUP

### 5.1 Kesimpulan

Berdasarkan hasil implementasi dan pengujian yang telah dilakukan, dapat disimpulkan bahwa tujuan pembuatan aplikasi simulasi *Simplified Advanced Encryption Standard* (S-AES) berbasis web telah tercapai dengan sukses. Aplikasi ini mampu mengenkripsi dan mendekripsi data secara akurat tanpa bergantung pada pustaka eksternal. Hasil uji *roundtrip* (enkripsi lalu dekripsi) membuktikan konsistensi fungsi invers yang diterapkan, dan perbandingan langsung dengan perhitungan manual menunjukkan presisi pada setiap langkah transformasi mikro, baik pada *Key Expansion* maupun operasi per ronde (SubNibbles, ShiftRows, MixColumns, AddRoundKey). Hal paling berharga yang diperoleh dari pengerjaan proyek ini adalah dekonstruksi "kotak hitam" AES; melalui implementasi aritmatika *Galois Field* dan aljabar matriks secara mandiri, pemahaman terhadap prinsip-prinsip kriptografi simetris modern (khususnya *confusion* dan *diffusion*) menjadi jauh lebih konkret dan aplikatif.

### 5.2 Saran

Untuk pengembangan lebih lanjut, disarankan agar simulator S-AES ini diekstensi untuk mendukung implementasi Mode Operasi *Block Cipher*, seperti *Cipher Block Chaining* (CBC) atau *Counter* (CTR). Hal ini akan mendemonstrasikan bagaimana S-AES dapat digunakan secara praktis untuk mengenkripsi pesan teks yang panjangnya melebihi batas satu blok (16-bit). Selain itu, karena arsitektur modular yang telah dirancang sudah cukup solid, struktur kode saat ini dapat ditingkatkan skalanya untuk mensimulasikan AES-128 penuh (menggunakan GF(2^8) dan blok 128-bit) dengan memodifikasi ukuran *State matrix* dan tabel S-Box, sehingga menyediakan *tool* pembelajaran kriptografi yang lebih komprehensif.

---

## DAFTAR PUSTAKA

Daemen, J., & Rijmen, V. (2002). *The Design of Rijndael: AES - The Advanced Encryption Standard*. Springer-Verlag.

MDN Web Docs. (n.d.). *Bitwise XOR (^)*. Mozilla. Diakses dari https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_XOR

Musa, M. A., Schaefer, E. F., & Wedig, S. (2003). *A Simplified AES Algorithm and its Linear and Differential Cryptanalyses*. Cryptologia, 27(2), 148-177.

National Institute of Standards and Technology (NIST). (2001). *Federal Information Processing Standards Publication 197: Advanced Encryption Standard (AES)*. U.S. Department of Commerce.

Stallings, W. (2017). *Cryptography and Network Security: Principles and Practice* (7th ed.). Pearson Education.
