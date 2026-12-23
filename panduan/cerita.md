# Cerita: dari fakta ke 60 detik

## 1. Cek fakta dulu

Sebelum menulis teks apa pun, cari tiap klaim ke sumber (pencarian web, lalu baca hasilnya).

- **Tahun, tanggal, nama, gelar, tempat**: harus muncul di sumber yang kamu baca. Catat sumbernya dan berikan ke user di akhir.
- **Sumber berbeda soal tanggal**: tulis tahunnya saja, atau jangan tulis. Contoh: berdirinya Mataram disebut 1582, 1584, 1586, dan 1587, jadi film Mataram tidak menyebut tahun berdirinya. Pakualaman disebut 1812 dan 1813 dengan tanggal berbeda, jadi hanya "1813".
- **Klaim populer yang tidak ketemu sumbernya: buang.** Contoh yang dibuang: "lumbung padi dibakar" (Batavia), "250 pertempuran" dan "julukan dari Nicolaas Hartingh" (Sambernyawa). Ganti dengan kalimat yang tetap benar tanpa klaim itu ("Mereka menjulukinya").
- **Klaim besar dilunakkan sampai aman.** "Menguasai hampir seluruh Jawa" menjadi "menyatukan sebagian besar Jawa".
- **Benda budaya dicek ke foto asli**, bukan ke ingatan: bentuk blangkon, mahkota, keris, bangunan.
- Yang tetap kamu pakai dari pengetahuan umum tanpa sempat dicek: sebut ke user sebagai "belum dicek ulang".

## 2. Pilih bentuk

| | Cerita bertulis | Trailer bioskop |
|---|---|---|
| Contoh | `contoh/mataram`, `contoh/giyanti` | `contoh/sambernyawa`, `contoh/sangkuriang` (cerita penuh 2 menit: kartu hitam di antara adegan, judul di sepertiga awal) |
| Cocok untuk | menjelaskan peristiwa, banyak fakta | satu tokoh, satu konflik |
| Teks | di atas adegan (`teks`) | di kartu hitam (`kartu`), adegan bersih |
| Potongan | 18 sampai 19, tiap 2 sampai 4,5 detik | sekitar 30, sampai setengah detik di puncak |
| Judul | detik 7, di atas gambar | detik 39, menghantam setelah hening |
| Musik | gamelan | hibrida: dentum, gesek, braam + gamelan |

## 3. Kerangka waktu

**Cerita bertulis (60 detik):**

| Detik | Isi |
|---|---|
| 0 – 2,5 | Kait: satu kejadian fisik di detik pertama + angka tahun besar |
| 2,5 – 7 | Dua kalimat yang membuat penasaran, kalimat kedua pendek dan tegas |
| 7 – 10,5 | Judul (hening 0,2 detik sebelumnya, lalu gong) |
| 10,5 – 36 | Asal-usul dan sebab, satu fakta per adegan |
| 36 – 46,5 | Puncak konflik |
| 46,5 – 53,5 | Akibatnya |
| 53,5 – 58,2 | Apa yang masih hidup hari ini + pertanyaan untuk penonton |
| 58,2 – 60 | Kartu akhir: judul + ajakan atau "Berikutnya: ..." |

**Trailer bioskop (60 detik):**

| Detik | Isi |
|---|---|
| 0 – 18 | Babak 1. Kartu tempat dan tahun, adegan pembuka panjang, tiga kartu pendek yang berakhir dengan pembalikan ("Semua berdamai." / "Kecuali satu orang.") |
| 18 – 33,5 | Babak 2. Musuh diperkenalkan, lalu potongan makin cepat: 1,5 d, 1 d, 0,5 d |
| 33,5 – 37,5 | Satu adegan gerak lambat (`laju` 0,6) dengan musik menipis dan naik |
| 37,5 – 39 | Hening. Satu kartu kecil |
| 39 – 41,2 | Judul menghantam |
| 41,2 – 54 | Babak 3. Akibat dan penyelesaian, adegan lebih panjang |
| 54 – 58,3 | Penutup: panel atau gambar terakhir |
| 58,3 – 60 | Kartu akhir |

## 4. Aturan teks

- Tiap kalimat tampil **minimal 1,4 detik**; dua baris minimal 2,4 detik.
- **Paling banyak 32 huruf per baris.** Lebih dari itu, pecah jadi dua baris dengan `|` (teks di atas adegan) atau dua butir `baris` (kartu). Mesin mengecilkan baris yang terlalu lebar, tapi teks kecil tidak terbaca di HP.
- **Istilah daerah dijelaskan saat pertama muncul.** "Guriang" tanpa penjelasan membuat penonton bingung; tulis "PARA GURIANG" dengan keterangan "Makhluk halus yang ia panggil", atau pakai kata umumnya di kartu.
- Satu kalimat = satu fakta. Kalimat pendek setelah kalimat panjang memberi pukulan ("Dua kali." "Lalu pecah.").
- Tulis supaya **terbaca tanpa suara**: banyak orang menonton tanpa suara.
- Akhiri dengan sesuatu yang memancing komentar (pertanyaan pilih kubu, atau kalimat untuk orang daerah itu) dan, kalau berseri, "Berikutnya: ...".
- Bahasa mengikuti penonton. Huruf besar semua untuk kalimat utama; keterangan kecil untuk tempat dan tahun.

## 5. Film panjang (5 sampai 10 menit) yang dipandu narator

Untuk film panjang, jangan menulis `film.json` dengan tangan. Urutannya dibalik: **narasi dulu, waktu mengikuti narasi.** Contoh lengkap: `contoh/sangkuriang-10`.

1. **Satu sumber** (`adegan.py`): tiap adegan = satu kalimat narasi + satu klip + rujukan tokoh + suasana. Satu kalimat paling banyak sekitar 100 huruf.
2. **Rekam narator lebih dulu**, beberapa bagian, masing-masing satu kali. Potong otomatis dengan `python3 scripts/potong-narasi.py <proyek>` (butuh `narasi.json`), yang juga mencocokkan tiap potong dengan naskah.
3. **Panjang klip mengikuti kalimatnya**: tulis `klip/durasi.json` (`{"K01": 8}`), sekitar panjang ucapan + 2 detik, 5 sampai 10 detik. Harga klip dihitung per detik.
4. **Susun waktu dengan skrip** (`susun.py`): panjang adegan = jeda depan + narasi + jeda belakang menurut suasana, lalu jeda belakang diskala supaya total pas. Skrip yang sama menulis `film.json`, `campur.json`, dan `work/jadwal.json`.
5. **Musik dari jadwal**: `musik.cjs` membaca `work/jadwal.json` dan memainkan pola menurut suasana tiap adegan, bukan not demi not.
6. Klip lama boleh dipakai lagi; satu klip boleh dibelah untuk dua kalimat. Gerak lambat di bawah 0,5 terlihat patah: tambah klip.
7. Periksa rapat tetap wajib, dan transkrip campuran akhir harus memuat semua kalimat narasi.

Patokan film 10 menit: sekitar 90 adegan, 60 klip baru (400 detik) + klip lama, narasi sekitar 5.600 huruf. Mengunggah video sepanjang ini ke X butuh akun Premium.
