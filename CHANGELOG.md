# Catatan perubahan

## 1.7.1
- Halaman depan repo: cuplikan bergerak, film lengkap Malin Kundang versi ringan (`docs/malin-kundang.mp4`), dan dua belas gambar adegan dari awal sampai akhir.
- Zip skill tidak membawa video dan cuplikan itu, supaya tetap ringan.

## 1.7.0
- Contoh `malin-kundang` (5 menit): kait, perkenalan tokoh, 21 kalimat dialog yang diucapkan tokoh di klip, musik Minang.
- Dialog teruji (bahasa Indonesia): panduan `arahan.md` diperbarui dengan cara mengukur waktu ucapan, pergantian sudut yang disisipkan model, dan rujukan dari bingkai klip.
- `kit/bunyi.cjs`: laras dan bunyi Minang (talempong, saluang, rabab, tambua, tasa).
- `kit/film.js`: gaya teks `ucap` untuk kalimat yang diucapkan tokoh.
- `panduan/musik.md`: melodi tidak main bersamaan dengan narator; cek transkrip per adegan.

## 1.6.0
Empat koreksi dari film contoh 10 menit:
- Kait dan perkenalan tokoh: bagian baru di `panduan/cerita.md` (kait dari puncak cerita, kenalkan tokoh, sebab sebelum akibat) dan butir periksa baru.
- Narator: suara laki-laki dewasa yang berat, dipilih user dari contoh pendek sebelum merekam.
- Musik jangan tenggelam: bagian baru di `panduan/musik.md`.
- Dialog: tokoh berbicara di klip (`panduan/arahan.md`), dan jalur `dialog` di `campur.json` supaya musik menunduk saat tokoh bicara. Ucapan dari model video belum teruji: tes satu klip dulu.

## 1.5.1
- Siap untuk GitHub: README baru (cara pasang Claude Code, Muse Code, OpenAI Codex), `package.json` untuk perender, `.gitignore`, gambar contoh di `docs/`.
- Lisensi MIT.
- Deskripsi skill menyebut film 60 detik sampai 10 menit dan narator.

## 1.5.0
- Film panjang: contoh `sangkuriang-10` (10 menit, 91 adegan, dipandu narator) dengan `adegan.py`, `susun.py`, dan musik yang mengikuti jadwal suasana.
- `scripts/potong-narasi.py`: memotong rekaman narator per kalimat dengan mencocokkan transkrip ke naskah.
- `klip.py`: panjang klip per nama lewat `klip/durasi.json`.

## 1.4.0
- Narator: `campur.py` menerima `narasi` (potongan suara dengan waktu mulai) dan menundukkan musik otomatis saat narator bicara. Cara kerja di `panduan/musik.md`; contoh naskah di `contoh/sangkuriang/naskah-narator.txt`.

## 1.3.1
- `scripts/rapat.py`: lembar periksa enam frame per potongan, untuk menangkap orang atau benda yang muncul tiba-tiba di tengah klip.
- Panduan: istilah daerah dijelaskan saat pertama muncul.

## 1.3.0
- Contoh keempat: Sangkuriang, film 2 menit dengan empat lembar tokoh dan rasio 21:9 (24 klip, semua lewat `klip.py`).
- Pustaka bunyi: laras degung Sunda, `kacapi`, `ngaras`, `sulingSunda`, `dongSunda`, `lesung`; `senar`, `braam`, `petik` menerima laras lain.
- `campur.py`: pembatas puncak diturunkan supaya puncak tetap aman setelah dikodekan ke AAC.

## 1.2.0
- Rasio 21:9 dan gambar rujukan tokoh kini juga dikirim lewat perantara kompatibel OpenAI; teruji dengan satu klip sungguhan (1680x720, tokoh cocok dengan lembar rujukan).
- Templat lembar tokoh: `templat/img/tokoh.txt`.

## 1.1.0
- Mengikuti spesifikasi Agent Skills (`compatibility`, `metadata`), dan cara pasang untuk Muse Code, Claude, dan Codex.
- `klip.py` mendukung API resmi Meta (`duration`, `ratio`, gambar rujukan lewat `klip/X.ref`) di samping perantara kompatibel OpenAI, dan `--coba` untuk melihat permintaan tanpa mengirim.
- Klip 21:9 dan klip 4 sampai 30 detik: bilah hitam otomatis, jumlah frame dihitung dari folder.
- `OBROLAN.md`: versi satu file untuk asisten obrolan.
- Panduan arahan mengikuti panduan resmi Muse Video 2.

## 1.0.0
- Mesin film berbasis data (`kit/film.js`): klip dengan gerak lambat, gambar diam, layar belah dua, kartu hitam, judul menghantam, panel, kartu akhir, teks di atas adegan, teks kecil kiri bawah.
- Pustaka bunyi (`kit/bunyi.cjs`): gamelan pelog dan slendro, dentum, gesek, braam, tembakan.
- Skrip klip, gambar, tanya, siapkan, campur, cek.
- Tiga contoh: Mataram, Giyanti 1755, Sambernyawa.
