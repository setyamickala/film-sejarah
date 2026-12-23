---
name: film-sejarah
description: Bikin film sinematik 60 detik sampai 10 menit (sejarah, kerajaan, tokoh, legenda, budaya) dari klip video AI, dari cek fakta sampai MP4 siap unggah. Klip dibuat model video (bawaan Muse) dan gambar oleh model gambar lewat endpoint kompatibel OpenAI; potongan, teks, gerak lambat, kartu judul, musik gamelan, musik Sunda atau musik trailer, narator, campuran suara, dan render dikerjakan kode. Tiga bentuk: cerita bertulis (teks di atas adegan), trailer bioskop (adegan bersih, kartu hitam, judul menghantam), dan film panjang yang dipandu narator. Pakai saat user minta video sinematik bertema sejarah, kerajaan atau legenda, trailer film, "bikin kayak video Mataram / Giyanti / Sambernyawa / Sangkuriang", lanjutan seri, atau memperbaiki adegan, teks, atau musik film seperti ini.
license: MIT
compatibility: Butuh komputer dengan Node 18+, Python 3, ffmpeg, Chrome atau Chromium, dan paket puppeteer-core, serta akses jaringan ke endpoint kompatibel OpenAI yang punya model video, gambar, dan teks. Agent yang tidak bisa menjalankan perintah (asisten obrolan) memakai OBROLAN.md: ia menulis data filmnya, perakitan dijalankan di komputer.
metadata:
  version: "1.7.0"
  language: id
---

# Film Sejarah

Satu film = satu folder proyek berisi data. Mesinnya (`kit/`) tidak diubah per proyek.

```
proyek/
  film.json      potongan, teks, hantaman        (panduan/mesin.md)
  klip/A.txt     arahan klip video  -> klip/A.mp4
  img/C.txt      arahan gambar diam -> img/C.png
  musik.cjs      partitur                        (panduan/musik.md)
  campur.json    suara klip yang ikut dicampur
```

Agent yang tidak bisa menjalankan perintah di komputer (asisten obrolan): pakai `OBROLAN.md`, bukan file ini.

Mulai dari contoh yang paling mirip permintaan: `contoh/mataram` dan `contoh/giyanti` (cerita bertulis), `contoh/sambernyawa` (trailer bioskop), `contoh/sangkuriang` (film cerita 2 menit dengan lembar tokoh, rasio 21:9, dan musik Sunda), `contoh/sangkuriang-10` (film 10 menit yang dipandu narator; lihat "Film panjang" di `panduan/cerita.md`), `contoh/malin-kundang` (film 5 menit dengan kait, perkenalan tokoh, dialog yang diucapkan tokoh, dan musik Minang; contoh paling baru). Salin foldernya, ganti isinya.

## Alur kerja

1. **Beri tahu user perkiraan waktu dan biaya dulu.** Patokan film 60 detik: 13 klip 5 detik + 4 sampai 7 gambar, sekitar 45 sampai 60 menit. Film 120 detik: sekitar 24 klip dan 90 menit. Harga per klip dibaca dari tes pertama (langkah 4), bukan ditebak.
2. **Cek fakta sebelum menulis satu kalimat** (`panduan/cerita.md`). Tiap tahun, nama, dan klaim dicari ke sumber. Yang sumbernya berbeda: tulis tahunnya saja. Yang tidak ketemu sumbernya: jangan dipakai.
3. **Tulis alur dan `film.json`** (`panduan/cerita.md`, `panduan/mesin.md`). Detik pertama harus ada kejadian fisik (meriam menembak, kain robek), bukan logo atau layar hitam panjang.
4. **Tulis arahan klip** di `klip/*.txt` (`panduan/arahan.md`), lalu **tes SATU klip**: `python3 scripts/klip.py kirim <proyek> A` dan `python3 scripts/klip.py tunggu <proyek>`. Lihat hasilnya, baca biayanya, sebut ke user, dan minta persetujuan untuk sisanya.
5. **Buat semua klip dan gambar**: `python3 scripts/klip.py semua <proyek>` dan `python3 scripts/gambar.py <proyek>`. Keduanya tidak pernah mengulang yang sudah ada. Untuk trailer, tambahkan `-r 21:9` kalau endpointnya API resmi Meta.
   **Kalau kamu Muse Code** (punya alat video bawaan): buat tiap klip dengan alat itu dari isi `klip/X.txt`, minta 5 detik dan rasio yang sama untuk semua klip, lalu pindahkan hasilnya dari `generated_videos/` ke `klip/X.mp4`. Sisanya sama.
6. **Siapkan dan LIHAT bahannya**: `bash scripts/siapkan.sh <proyek>`, lalu buka `work/klip-*.jpg`. Catat di frame berapa kejadian penting terjadi; itu jadi `geser` di `film.json`.
7. **Lihat rakitan**: `node kit/buat.cjs sheet <proyek> work/lembar.jpg 0.5,3,7.5,...` lalu buka gambarnya. Betulkan teks yang menabrak, potongan yang salah waktu. Lalu **periksa rapat**: `python3 scripts/rapat.py <proyek>` dan buka tiap `work/rapat-*.jpg`; model video kadang memunculkan orang atau benda begitu saja di tengah klip, dan itu tidak terlihat dari empat frame.
8. **Musik**: tulis `musik.cjs` dengan waktu yang sama persis dengan potongan, `node kit/musik.cjs <proyek>`, isi `campur.json`, `python3 scripts/campur.py <proyek>`. Baca tabel kerasnya: harus naik turun mengikuti cerita.
9. **Render dan periksa FILE JADI**: `node kit/buat.cjs video <proyek> <proyek>/out/film.mp4 <proyek>/audio/final.wav`, lalu `bash scripts/cek.sh <proyek> <proyek>/out/film.mp4` dan buka `work/cek.jpg`.
10. **Serahkan** dengan daftar jujur apa yang belum setara (`panduan/periksa.md`), salinan ringan, dan caption.

## Yang wajib dipegang

- **Uang user.** Tiap klip dan gambar memotong saldo. Tes satu dulu, sebut harga, tunggu setuju. Klip yang sudah dikirim tidak dikirim ulang: `tunggu` itu gratis, `kirim` itu bayar lagi.
- **Kunci.** `OPENAI_API_KEY` dan `OPENAI_BASE_URL` diisi pemilik akun sendiri di lingkungan atau `.env`. Jangan menulis, mencetak, atau memindahkan kunci. Jangan mengirim rahasia atau data pribadi ke endpoint.
- **Film, bukan gambar bernarasi.** Buka dengan kait dari puncak cerita, kenalkan tiap tokoh (siapa, hubungannya, maunya) sebelum konflik, perlihatkan sebab sebelum akibat, dan di adegan penting biarkan tokohnya sendiri yang bicara (`panduan/cerita.md` bagian 3, "Dialog" di `panduan/arahan.md`). Narator: suara laki-laki dewasa yang berat, gaya dokumenter, dipilih user dari contoh pendek. Musik harus tetap terasa di bawah narator (`panduan/musik.md`).
- **Fakta.** Sejarah yang salah lebih merusak daripada gambar yang kurang bagus. Klaim populer tanpa sumber tidak masuk teks.
- **Wajah tokoh sejarah** digambar dari belakang, siluet, atau dalam bayangan. Model kadang tetap memperlihatkan wajah: pilih bagian klip yang tidak, dan kalau terpakai, bilang ke user bahwa itu wajah rekaan.
- **Tidak ada bahan orang lain.** Semua gambar dan video dibuat baru dari arahan; musik disintesis. Tidak mengunduh foto, cuplikan, atau lagu.
- **Lihat hasil sendiri sebelum bilang selesai.** Lembar frame dibuka, bukan hanya dibuat. Suara hanya bisa diukur, tidak didengar: katakan itu ke user.
- **Keras akhir** dengan gain tetap + pembatas puncak (`campur.py`), bukan `loudnorm`.

## Kebutuhan

Node 18+, Python 3, ffmpeg, Chrome atau Chromium, `puppeteer-core` (`npm install` di folder skill ini, atau `NODE_PATH`). Kunci dan nama model lewat `.env` (`templat/env-contoh.txt`): `MODEL_API_KEY` untuk API resmi Meta, atau `OPENAI_API_KEY` + `OPENAI_BASE_URL` untuk perantara kompatibel OpenAI. `klip.py` memilih dialek API-nya sendiri. Huruf bawaan memakai huruf macOS; di sistem lain isi `huruf` di `film.json`.
