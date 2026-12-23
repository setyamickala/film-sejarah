# Periksa dan serahkan

## Sebelum bilang selesai

0. `python3 scripts/rapat.py <proyek>` lalu buka tiap `work/rapat-*.jpg` (enam frame per potongan). Yang dicari: **orang atau benda yang muncul atau hilang begitu saja**, wajah yang berubah di tengah klip, tangan atau benda yang salah. Contoh nyata: di klip pembuka Sangkuriang beranda kosong selama satu detik, lalu tokohnya muncul; penonton langsung melihatnya sebagai editan. Obatnya: mulai potongan sesudah cacat itu (`geser`), atau pecah jadi dua potongan (gambar jauh, lalu potong ke gambar dekat) supaya momen cacatnya tidak pernah tampil. Kamera yang bergeser sehingga tokoh masuk dari tepi layar bukan cacat.

0b. Baca urutan adegannya sebagai penonton yang belum tahu ceritanya. Lima detik pertama: ada kejadian yang membuat orang berhenti menggulir? Tiap tokoh utama: sudah dikenalkan (siapa, hubungannya, maunya) sebelum konflik? Tiap akibat: sebabnya sudah diperlihatkan? Di film panjang: ada adegan tokoh berbicara sendiri, atau semuanya narator?

1. `bash scripts/cek.sh <proyek> <proyek>/out/film.mp4` melaporkan LOLOS: jumlah frame, 1920x1080, tanda warna Rec.709, keras -16,5 sampai -12,5 LUFS, puncak tidak lebih dari -0,9 dBFS.
2. **Buka `work/cek.jpg`** dan lihat 16 frame dari file jadi. Cari: teks terpotong atau menabrak, wajah tokoh yang seharusnya tersembunyi, benda modern (tiang listrik, kabel), bendera aneh, frame yang salah.
3. Bagian "tanpa gerak" di laporan: kartu hitam memang diam; adegan yang beku berarti `geser` + panjang potongan melewati akhir klip.
4. Tiap kalimat di layar dicocokkan sekali lagi dengan catatan fakta.

## Yang selalu dikatakan ke user

- Suara hanya diukur, belum didengar siapa pun.
- Resolusi 1080p; klip aslinya 720p yang diperbesar.
- Gambar adalah ilustrasi AI, bukan dokumen sejarah. Bangunan nyata hanya mirip.
- Wajah tokoh yang terlihat adalah rekaan, dan bisa berbeda antar adegan.
- Fakta mana yang dicek ke sumber dan mana yang belum.
- Biaya yang terpakai (`python3 scripts/klip.py biaya <proyek>` + gambar).

## Yang diserahkan

- Film kualitas penuh dan salinan ringan untuk unggah:
  `ffmpeg -i film.mp4 -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart film-ringan.mp4`
- Satu frame untuk thumbnail (biasanya frame judul).
- Caption: dua atau tiga kalimat yang mengulang kait film, satu pertanyaan, dan keterangan "Gambar adalah ilustrasi AI".
- Daftar sumber fakta.

Mengunggah ke mana pun dilakukan user sendiri, atau hanya setelah user memintanya dengan jelas.
