# Petunjuk untuk agent (Muse Code, OpenAI Codex, atau agent lain yang membaca AGENTS.md)

Folder ini adalah skill berformat Agent Skills untuk membuat film sinematik dari klip video AI, 60 detik sampai 10 menit. Petunjuk lengkapnya ada di **`SKILL.md`**; baca itu dulu, lalu panduan yang ia tunjuk di `panduan/`. Isinya berlaku sama untuk agent apa pun.

Ringkasnya:

1. Kamu bekerja di folder proyek (bukan di folder skill ini). Salin salah satu `contoh/` sebagai awal.
2. Kamu menulis empat hal: `film.json`, arahan di `klip/*.txt` dan `img/*.txt`, `musik.cjs`, `campur.json`. Kamu tidak mengubah `kit/`.
3. Kamu menjalankan skrip dengan jalur skill ini, misalnya `python3 <skill>/scripts/klip.py semua <proyek>` dan `node <skill>/kit/buat.cjs video <proyek> <proyek>/out/film.mp4 <proyek>/audio/final.wav`.
4. Sebelum membuat lebih dari satu klip, kamu menyebut biayanya ke pengguna dan menunggu persetujuan.
5. Kamu membuka lembar frame (`work/*.jpg`) dan melihatnya sendiri sebelum melaporkan selesai. Kalau kamu tidak bisa melihat gambar, katakan itu terus terang dan minta pengguna melihatnya.

**Muse Code:** kamu punya alat video bawaan (Muse Video 2). Pakai itu untuk membuat klip dari `klip/X.txt` (5 detik, rasio sama untuk semua klip), lalu pindahkan tiap hasil dari `generated_videos/` ke `<proyek>/klip/X.mp4`. Mulai dari `scripts/siapkan.sh`, alurnya sama dengan agent lain.

Aturan yang tidak boleh dilanggar: jangan menulis atau mencetak kunci API; jangan mengirim rahasia atau data pribadi ke endpoint; jangan mengirim ulang klip yang sudah punya nomor pekerjaan; jangan memakai klaim sejarah tanpa sumber; jangan mengunduh foto, video, atau musik milik orang lain.

Model bisa diganti lewat variabel lingkungan (`OPENAI_VIDEO_MODEL`, `OPENAI_IMAGE_MODEL`, `OPENAI_TEXT_MODEL`). API video yang didukung: API resmi Meta (`duration`, `ratio`) dan perantara kompatibel OpenAI (`seconds`, dengan `ratio` dan gambar rujukan kalau perantaranya meneruskan); gambar dan teks lewat `/images/generations` dan `/chat/completions`.
