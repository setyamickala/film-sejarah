# Musik dan suara

Musik ditulis sebagai partitur `musik.cjs`: daftar panggilan fungsi bunyi dengan waktu dalam detik. Tidak ada sampel dan tidak ada lagu orang lain.

```
node kit/musik.cjs <proyek>          -> audio/music-raw.wav
python3 scripts/campur.py <proyek>   -> audio/final.wav + tabel keras
```

## Prinsip

1. **Waktu di partitur = waktu di film.json.** Gong, braam, dan dentum jatuh tepat di potongan, di munculnya kalimat penting, dan di kejadian dalam klip.
2. **Keras harus punya bentuk.** Pembuka pelan, perang paling keras, kekalahan dan makam paling sunyi, penutup naik lagi. Baca tabel dari `campur.py`; kalau rata, musiknya salah.
3. **Hening adalah alat.** `senyap: [[mulai, akhir, sisa]]` menahan semua bunyi; dipakai 0,2 detik sebelum judul, atau 1,5 detik sebelum judul trailer. Bunyi yang ditulis di dalam rentang senyap ikut ditahan, jadi tulis lebih keras (bagi dengan `sisa`).
4. **Tema daerah memakai ansambel daerahnya.** Untuk Jawa: gamelan. Lapisan film (gesek, braam) hanya untuk bentuk trailer, dan disetel ke nada pelog supaya menyatu.

## Fungsi bunyi

Nada: `P` = pelog (1 2 3 4 5 6 7), `S` = slendro (1 2 3 5 6), `D` = degung Sunda (1 da tertinggi, 2 mi, 3 na, 4 ti, 5 la terendah). Oktaf 0 = tengah, -1 lebih rendah. `vol` sekitar 0,1 (halus) sampai 1 (penuh). `pan` -1 kiri sampai 1 kanan.

| Fungsi | Bunyi |
|---|---|
| `gongAgeng(t, vol)` | Gong besar. Untuk judul, awal babak, penutup |
| `kempul(t, laras, n, vol)` · `kenong(t, laras, n, vol)` · `kethuk(t, vol)` | Penanda kalimat lagu |
| `saron(t, laras, n, oktaf, vol, pan, luruh)` | Balungan. Oktaf -1 = demung, 1 = peking |
| `bonang(t, laras, n, oktaf, vol, pan)` · `gender(t, laras, n, oktaf, vol, pan)` | Hiasan dan nada panjang yang lembut |
| `suling(t, [[laras, n, oktaf, lama], ..], vol)` | Melodi tunggal. `n` 0 = diam |
| `dong` `tung` `tak` `(t, vol)` | Kendang |
| `bedug(t, vol)` · `detak(t, vol)` | Dentum perang · detak jantung |
| `hantam(t, vol)` | Hantaman rendah untuk potongan besar |
| `naik(t, lama, vol)` · `desir(t, vol)` | Suara naik menuju hantaman · desir di potongan |
| `dengung(t, lama, hz, vol)` · `angin(t, lama, vol)` | Latar gelap · angin |
| `senar(t, lama, n, oktaf, vol, pan)` | Gesek panjang (pelog) |
| `braam(t, n, oktaf, vol, lama)` | Tiupan rendah ala trailer |
| `petik(t, n, oktaf, vol, pan)` | Gesek pendek untuk ostinato |

Untuk `senar`, `braam`, dan `petik`, `n` biasa berarti nada pelog. Untuk laras lain tulis `[laras, n]`, misalnya `senar(t, 4, [D, 5], -1, .1)`.
| `tembak(t, vol, pan)` · `salvo(t, vol)` | Satu tembakan · rentetan senapan |
| `kacapi(t, laras, n, oktaf, vol, pan, lama)` · `ngaras(t, vol, arah)` | Sunda: senar kacapi dipetik · sapuan semua senar |
| `sulingSunda(t, [[laras, n, oktaf, lama, tril], ..], vol)` | Sunda: suling dengan ornamen |
| `dongSunda(t, vol)` · `lesung(t, vol, pan)` | Kendang Sunda · alu menumbuk lesung |

## Pola yang terbukti

- **Istana, agung**: pelog. Balungan saron tiap 0,5 detik, peking menggandakan tiap 0,25, bonang di sela, kenong dan kempul bergantian, gong di awal.
- **Perang**: bentuk sampak. Nada diulang empat kali tiap 0,25 detik, kempul tiap dua ketuk, bedug tiap ketuk. Slendro untuk film gamelan; pelog kalau dicampur gesek.
- **Kekalahan, makam**: hampir kosong. Dengung rendah, satu demung tiap 0,8 detik menurun, suling.
- **Menuju judul**: `naik` 1,2 detik + kendang makin rapat, senyap, lalu `gongAgeng` + `hantam` (+ `braam`).
- **Sunda**: kacapi suling sebagai inti. Kacapi indung (oktaf -1) memetik pola tetap tiap 0,5 detik, kacapi rincik (oktaf 0 atau 1) mengisi tiap 0,25 detik, `sulingSunda` membawa lagu, `gongAgeng` di awal kalimat. Saron dan bonang dengan laras `D` untuk bagian ramai. Contoh: proyek Sangkuriang.
- **Trailer, pengejaran**: `petik` tiap 0,25 detik dengan pola 16 nada, bedug tiap 0,5, `braam` di tiap potongan besar, sampak di atasnya.

Contoh lengkap: `contoh/mataram/musik.cjs` (gamelan), `contoh/sambernyawa/musik.cjs` (hibrida).

## Ansambel Minang

`bunyi.cjs` membawa laras `MINANG` (alias `M`, pendekatan: laras talempong tradisi berbeda di tiap nagari) dan lima bunyi: `talempong(t, M, n, oktaf, keras, pan)`, `saluang(t, frasa, keras)` dan `rabab(t, frasa, keras)` (frasa: `[[M, n, oktaf, lama, hias?], ..]`, nada tersambung dengan seretan), `tambua(t, keras)`, `tasa(t, keras)`, dan `gulung(t, lama, keras)`. Pola talempong tiga lapis (anak, induak, paningkah) ada di `contoh/malin-kundang/musik.cjs`. Semua bunyi ini tiruan sintetis dan belum dinilai oleh pemain musik Minang: katakan itu ke user.

## Suara asli klip

`scripts/siapkan.sh` melaporkan keras tiap klip dan, kalau whisper tersedia, tebakan isinya.

- Klip yang dilaporkan `[MUSIK]`: **jangan dicampur**. Musik bawaannya akan bertabrakan dengan partitur.
- Klip berisi suara kejadian (tembakan, hujan, api, sorak, robekan): masukkan ke `campur.json` dengan `frame_awal` = `geser` potongannya.
- Erangan, ucapan yang tidak jelas: lewati.
- **Klip tempat tokoh berbicara** (lihat "Dialog" di `panduan/arahan.md`): masukkan ke `"dialog"`, dengan bentuk butir yang sama dengan `suasana`: `"dialog": [["K12", 31.0, 35.5, 0, 1.4]]`. Bedanya, musik dan suasana menunduk selama tokoh bicara, seperti di bawah narator. Atur `keras` supaya ucapannya sekitar -17 LUFS (klip yang dilaporkan -23 LUFS pakai 2,0). Jangan menaruh narasi di atas dialog.
- Atur `keras` supaya suara klip di bawah musik: klip yang aslinya -12 LUFS pakai 0,3 sampai 0,4; yang -25 LUFS pakai 1 sampai 1,5.

## Narator (opsional)

Narator memakai layanan suara berbayar milik user. **Sebut dulu perkiraan biayanya dan tunggu setuju; rekam satu kali saja.**

**Pilih suaranya bersama user, sebelum merekam naskah.** Patokan untuk film sejarah dan legenda: laki-laki dewasa bersuara berat dan tenang, gaya film dokumenter. Suara pendongeng muda dinilai sebagai titik terlemah film contoh 10 menit. Rekam satu kalimat yang sama dengan dua atau tiga suara (biayanya kecil, tetap sebut dulu), kirim ke user, dan rekam seluruh naskah hanya dengan suara yang ia pilih.

1. Tulis naskah sebagai kalimat pendek, satu kalimat per adegan atau kartu, dengan detik mulainya (`contoh/sangkuriang/naskah-narator.txt`). Hitung kasar 14 huruf per detik; kalimat harus selesai sebelum kalimat berikutnya mulai.
2. Rekam **satu kali** untuk seluruh naskah, dengan jeda panjang di antara kalimat (di ElevenLabs: `[long pause]`), suara penutur asli bahasanya.
3. Ratakan keras narator saja (`loudnorm=I=-17` boleh untuk suara orang, tidak untuk musik), cari jeda dengan `silencedetect`, potong per kalimat dengan sisa 0,15 detik di depan dan belakang. `python3 scripts/potong-narasi.py <proyek>` mengerjakan langkah 3 dan 4 sekaligus untuk banyak kalimat, dengan mencocokkan transkrip kata demi kata.
4. **Cocokkan tiap potong dengan naskah** lewat transkrip (misalnya whisper). Nama diri sering salah ditranskrip; yang dicek adalah kalimatnya lengkap dan urutannya benar.
5. Isi `campur.json`: `"narasi": [["audio/narasi/01.wav", 2.0], ...]`. `campur.py` menundukkan musik otomatis saat narator bicara.
6. Transkrip sekali lagi dari `audio/final.wav`: kalau semua kalimat masih terbaca di atas musik, penonton juga bisa mendengarnya. Kalau satu kalimat hilang, keraskan kalimat itu saja (angka ketiga di butir `narasi`, misalnya 1,25) atau geser waktunya. Menaikkan `tunduk` berlaku untuk seluruh film; lihat "Musik jangan tenggelam".
7. Kartu teks tetap dipertahankan supaya film terbaca tanpa suara. Simpan juga versi tanpa narator.

Kamu tidak bisa mendengar hasilnya. Katakan itu ke user dan minta dia menonton dengan suara menyala.

## Musik jangan tenggelam

Koreksi pada film contoh 10 menit: "musik backsound-nya kurang". Di film itu narasi hampir tanpa jeda dan `tunduk` dinaikkan ke rasio 9 demi satu kalimat, sehingga musik menunduk hampir sepanjang film. Yang dipegang:

- **Melodi tidak boleh main bersamaan dengan narator.** Saat narator bicara hanya dasar (talempong, kacapi, nada panjang); suling, saluang, atau rabab baru masuk sesudah kalimat selesai dan mengisi jedanya. Di `contoh/malin-kundang` melodi rabab yang main bersama narator membuat satu kalimat hilang dari transkrip campuran akhir; lihat fungsi `mel` di `musik.cjs` contoh itu.
- Patokan terukur dari contoh itu: musik di jeda sekitar 1,5 sampai 3 dB di bawah narator. Cek dengan mentranskrip **tiap adegan** dari `audio/final.wav` (bukan seluruh film sekaligus: whisper melompati kalimat yang tertutup tanpa memberi tahu).
- `tunduk` mulai dari rasio 4 sampai 5. Jangan menaikkannya untuk seluruh film demi satu kalimat.
- Beri musik ruang: jeda tanpa narasi 1,5 sampai 3 detik tiap beberapa kalimat, dan beberapa adegan tanpa kata sama sekali (pemandangan, perjalanan, puncak emosi).
- Tiap suasana minimal tiga lapis: nada panjang di bawah, melodi atau petikan di tengah, denyut atau pukulan. Lapisan tengah itulah yang terdengar di pengeras HP; nada rendah saja hilang di sana.
- Baca tabel keras dari `campur.py`: bagian bernarasi tidak boleh rata. Kalau rata, musiknya tidak ikut bercerita.
- "Kurang" bisa berarti kurang keras atau kurang ramai. Kalau user hanya bilang kurang, tanyakan yang mana.
