# film-sejarah

**Skill untuk agent AI (Claude, Muse Code, OpenAI Codex): membuat film sinematik dari klip video AI, 60 detik sampai 10 menit.** Sejarah, kerajaan, tokoh, legenda. Agent mengecek fakta, menulis cerita dan arahan tiap klip, lalu merakit potongan, teks, musik, narator, dialog, dan MP4 akhirnya dengan kode.

*An [Agent Skills](https://agentskills.io/specification) package (instructions in Indonesian) that lets a coding agent direct and assemble cinematic short films from AI video clips: fact check, shot prompts, spoken dialogue, edit, titles, synthesized score, narration mix, and final render.*

## Contoh: MALIN KUNDANG, film 5 menit

<!-- VIDEO-DENGAN-SUARA: sesudah repo ini ada di GitHub, buka README di editor web GitHub, seret file MALIN-KUNDANG-github-10MB.mp4 ke baris kosong di bawah komentar ini, lalu simpan. GitHub mengganti file itu dengan alamat yang bisa diputar langsung di halaman ini. -->

<a href="docs/malin-kundang.mp4"><img src="docs/malin-kundang.webp" alt="Cuplikan film Malin Kundang (klik untuk film lengkap)" width="100%"></a>

**[Film lengkap: docs/malin-kundang.mp4](docs/malin-kundang.mp4)** (4 menit 57 detik, 24 MB, dengan suara). Cuplikan di atas tanpa suara.

Film ini dibuat seluruhnya dengan skill ini: 48 klip video AI, 21 di antaranya berisi tokoh yang berbicara, ditambah narator, teks dialog, dan musik Minang sintetis. Semua datanya (naskah, arahan tiap klip, susunan waktu, partitur) ada di [`contoh/malin-kundang`](contoh/malin-kundang).

<table>
<tr>
<td width="33%"><img src="docs/mk-01.jpg" alt="Kait: film dibuka di puncak cerita"><br><sub>1. Kait: film dibuka di puncak cerita</sub></td>
<td width="33%"><img src="docs/mk-02.jpg" alt="Tokoh dikenalkan dengan nama di layar"><br><sub>2. Tokoh dikenalkan dengan nama di layar</sub></td>
<td width="33%"><img src="docs/mk-03.jpg" alt="Tokoh berbicara sendiri di dalam klip"><br><sub>3. Tokoh berbicara sendiri di dalam klip</sub></td>
</tr>
<tr>
<td width="33%"><img src="docs/mk-04.jpg" alt="Teks dialog dan nama penutur"><br><sub>4. Teks dialog dan nama penutur</sub></td>
<td width="33%"><img src="docs/mk-05.jpg" alt="Emosi yang terlihat dan terdengar"><br><sub>5. Emosi yang terlihat dan terdengar</sub></td>
<td width="33%"><img src="docs/mk-06.jpg" alt="Bertahun-tahun menunggu di pantai"><br><sub>6. Bertahun-tahun menunggu di pantai</sub></td>
</tr>
<tr>
<td width="33%"><img src="docs/mk-07.jpg" alt="Malin pulang sebagai saudagar"><br><sub>7. Malin pulang sebagai saudagar</sub></td>
<td width="33%"><img src="docs/mk-08.jpg" alt="Sang ibu mengenali anaknya"><br><sub>8. Sang ibu mengenali anaknya</sub></td>
<td width="33%"><img src="docs/mk-09.jpg" alt="Kalimat yang mengubah segalanya"><br><sub>9. Kalimat yang mengubah segalanya</sub></td>
</tr>
<tr>
<td width="33%"><img src="docs/mk-10.jpg" alt="Doa sang ibu"><br><sub>10. Doa sang ibu</sub></td>
<td width="33%"><img src="docs/mk-11.jpg" alt="Malin membatu"><br><sub>11. Malin membatu</sub></td>
<td width="33%"><img src="docs/mk-12.jpg" alt="Penutup"><br><sub>12. Penutup</sub></td>
</tr>
</table>

Semua gambar dan video adalah ilustrasi AI.

## Yang dikerjakan skill ini

| Bagian | Dikerjakan oleh |
|---|---|
| Klip video 5 sampai 10 detik | model video (Muse Video 2 atau model lain di endpoint kamu) |
| Lembar tokoh dan gambar diam | model gambar |
| Cek fakta, cerita, arahan klip, susunan adegan | agent |
| Potongan, gerak lambat, teks, kartu judul, rasio 21:9 | kode (`kit/film.js`, Canvas 2D, dirender Chrome tanpa layar) |
| Musik: gamelan Jawa, degung dan kacapi suling Sunda, talempong-saluang-rabab Minang, lapisan trailer | kode (`kit/bunyi.cjs`, disintesis, tanpa sampel) |
| Narator (opsional) | rekaman dari layanan suara apa pun, dipotong per kalimat oleh `scripts/potong-narasi.py` |
| Dialog tokoh (opsional) | ucapan di dalam klip, dicampur lewat jalur `dialog` supaya musik menunduk |
| Campuran suara −14 LUFS dan pemeriksaan file jadi | kode (`scripts/campur.py`, `scripts/cek.sh`) |

## Memasang

Folder skill harus bernama `film-sejarah`.

**Claude Code**

```bash
git clone https://github.com/setyamickala/film-sejarah ~/.claude/skills/film-sejarah
```

**Muse Code (Meta)**

```bash
git clone https://github.com/setyamickala/film-sejarah ~/.agents/skills/film-sejarah
```

**OpenAI Codex**

```bash
git clone https://github.com/setyamickala/film-sejarah ~/.codex/skills/film-sejarah
```

Lalu, sekali saja, pasang perender di dalam folder skill:

```bash
npm install --prefix ~/.claude/skills/film-sejarah
```

(ganti jalurnya sesuai tempat kamu memasang).

Cara lain:

- **Satu proyek saja:** salin ke `<proyek>/.agents/skills/film-sejarah`.
- **Claude di claude.ai:** unduh zip dari halaman Releases, lalu unggah sebagai skill.
- **Asisten obrolan yang tidak bisa menjalankan perintah** (ChatGPT, Meta AI, dan sejenisnya): tempel isi [`OBROLAN.md`](OBROLAN.md) ke obrolan. Asisten menulis data filmnya; perakitan tetap dijalankan di komputer.

Menurut dokumen Muse Code, ia juga membaca `~/.claude/skills` dan `~/.codex/skills`, jadi satu pemasangan bisa terbaca beberapa agent.

## Butuh

- Node 18+, Python 3, ffmpeg, Chrome atau Chromium.
- Akses ke model video, gambar, dan teks, dengan salah satu cara:
  - API resmi Meta: `MODEL_API_KEY`
  - perantara kompatibel OpenAI: `OPENAI_API_KEY` + `OPENAI_BASE_URL`
- Untuk memotong narator: `whisper-cli` dan satu model `ggml`.

Kunci diisi sendiri oleh pemilik akun di `.env` proyek (contoh: [`templat/env-contoh.txt`](templat/env-contoh.txt)). Skill ini tidak membawa kunci, dan agent diperintahkan untuk tidak menulis atau mencetaknya.

## Memakai

Setelah terpasang, minta saja ke agent:

```text
Bikin film sejarah 60 detik tentang Perjanjian Giyanti, bentuk trailer bioskop.
```

```text
Bikin film legenda Sangkuriang 2 menit, rasio 21:9, musik Sunda, pakai narator.
```

Agent akan menyebut perkiraan waktu dan biaya, mengetes **satu** klip dulu, dan menunggu persetujuan sebelum membuat sisanya.

## Contoh di dalam repo

![Enam bingkai dari film contoh lain](docs/contoh.jpg)

Tiap contoh adalah film lengkap sebagai data (arahan, susunan, partitur), tanpa media.

| Folder | Bentuk | Panjang |
|---|---|---|
| `contoh/mataram` | cerita bertulis, gamelan Jawa | 60 detik |
| `contoh/giyanti` | cerita bertulis, layar belah | 60 detik |
| `contoh/sambernyawa` | trailer bioskop, kartu hitam | 60 detik |
| `contoh/sangkuriang` | film cerita 21:9, lembar tokoh, musik Sunda, narator | 2 menit |
| `contoh/sangkuriang-10` | film panjang yang dipandu narator, 91 adegan | 10 menit |
| `contoh/malin-kundang` | kait, perkenalan tokoh, 21 kalimat dialog yang diucapkan tokoh, musik Minang | 5 menit |

## Biaya

Model video dibayar per detik klip, dan harganya berbeda di tiap penyedia. Patokan jumlah bahan:

| Film | Klip | Detik klip |
|---|---|---|
| 60 detik | 13 | 65 |
| 2 menit | 24 | 120 |
| 10 menit | sekitar 60 baru | sekitar 400 |

Kalikan dengan harga per detik di penyedia kamu. `python3 scripts/klip.py biaya <proyek>` membaca biaya yang sebenarnya terpotong.

## Status uji

- Diuji dari awal sampai MP4 dengan Claude Code di macOS, lewat perantara kompatibel OpenAI. Kelima film contoh dibuat dengan cara ini.
- Tokoh yang berbicara di klip teruji di `contoh/malin-kundang` (bahasa Indonesia, 21 klip, semuanya sesuai naskah).
- **Belum diuji:** dijalankan oleh Muse Code dan oleh OpenAI Codex (formatnya mengikuti spesifikasi Agent Skills), dialek API resmi Meta di `klip.py` (ditulis dari dokumennya), dan huruf di luar macOS (isi `huruf` di `film.json`).

Laporan dari yang mencoba di agent atau sistem lain sangat diterima lewat Issues.

## Aturan yang dipegang skill ini

- Fakta dicek ke sumber sebelum ditulis; klaim populer tanpa sumber tidak dipakai.
- Tidak mengunduh foto, video, atau musik milik orang lain. Semua gambar dibuat baru, musik disintesis.
- Wajah tokoh sejarah digambar dari belakang, siluet, atau dalam bayangan.
- Hasilnya adalah **ilustrasi AI**. Tulis keterangan itu saat mengunggah.

## Lisensi

[MIT](LICENSE). Bebas dipakai, diubah, dan disebarkan dengan tetap mencantumkan keterangan hak cipta. Lisensi ini berlaku untuk kode dan petunjuk di repo ini; film yang kamu buat dengannya adalah milikmu, dan tunduk pada ketentuan penyedia model yang kamu pakai.

## Isi repo

`SKILL.md` petunjuk utama · `AGENTS.md` pintu masuk untuk agent yang membaca AGENTS.md · `OBROLAN.md` versi tempel · `kit/` mesin film, pustaka bunyi, perender · `scripts/` klip, gambar, siapkan, narasi, campur, cek · `panduan/` cerita, arahan, data film, musik, pemeriksaan · `contoh/` enam film · `templat/` proyek kosong.
