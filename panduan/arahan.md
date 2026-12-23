# Arahan klip video dan gambar

Arahan ditulis dalam bahasa Inggris, satu file per klip (`klip/A.txt`) atau per gambar (`img/C.txt`). Nama file bebas tanpa spasi; nama itu dipakai di `film.json`.

## Klip video

Bentuk arahan (lihat `templat/klip/A.txt`): tulis seperti satu shot, yaitu **siapa, di mana, apa yang terjadi, dan kameranya**.

1. **Pembuka gaya** yang sama untuk semua klip satu film, supaya tampak satu film.
2. **Waktu dan cahaya**: "Night, heavy rain", "Dawn, extreme wide shot".
3. **Satu kejadian**, dengan subjek, pakaian, dan latar yang konkret. Satu klip, satu kejadian.
4. **Gerak kamera** yang cocok dengan kejadiannya: "Slow push-in", "Handheld camera", "Low tracking shot". Kamera diam pada adegan lari jarang berhasil.
5. **Penutup gaya dan suara**: "every object in frame belongs to the period. Natural location sound only: no speech, no music." Untuk klip tempat tokoh berbicara, penutupnya lain: lihat "Dialog" di bawah.

### Yang dikatakan panduan resmi Muse Video 2

- **Tulis hanya yang harus terlihat dan terdengar.** Catatan produksi ikut digambar.
- **Pakai kalimat positif.** Menyebut benda yang tidak diinginkan bisa justru memunculkannya. Karena itu templat menulis "every object in frame belongs to the period", bukan daftar larangan.
- **Suara diatur lewat arahan**, tidak ada tombolnya: "no speech" dan "no music". Musik kadang tetap muncul; kalau begitu, jangan campur suara klip itu.
- **Tulisan di layar** hanya benar kalau kata-katanya ditulis persis dalam tanda kutip. Film ini menaruh semua teks lewat kode, jadi jangan minta tulisan; surat dan peta: "the handwriting blurred and unreadable".
- Klip sekitar 20 detik ke atas bisa disisipi potongan. Minta "One continuous shot".
- **Ditolak**: selebritas papan atas, politisi nasional, dan tokoh studio terkenal, baik disebut namanya maupun lewat gambar rujukan. Raja dan tokoh sejarah lama tidak termasuk, tapi tulis sebagai peran ("a Javanese king"), bukan sebagai orang nyata masa kini.

### Durasi, rasio, harga (API resmi Meta, saat skill ini ditulis)

| | |
|---|---|
| Durasi | 4 sampai 30 detik. Mesin ini memakai klip 5 detik (`-s 5`); potongan film paling panjang 4,5 detik |
| Rasio | 16:9 (1280x720), 21:9 (1680x720), 9:16, 4:3, 3:4, 1:1. Untuk trailer pakai `-r 21:9`: lebih banyak piksel terpakai di layar lebar. Satu film, satu rasio |
| Resolusi | Hanya 720p. Film jadi 1080p adalah hasil perbesaran |
| Harga | USD 0,08 per detik, jadi klip 5 detik sekitar USD 0,40 |
| Simpanan | Hasil disimpan 30 hari. Unduh segera |

Perantara kompatibel OpenAI bisa berbeda: di perantara tempat skill ini dibuat, klip 5 detik sekitar USD 0,20 (16:9 maupun 21:9), `-r 21:9` dan gambar rujukan diterima, dan hasil hanya disimpan sekitar 24 jam. Baca biaya dari tes pertama (`python3 scripts/klip.py biaya <proyek>`), sebut ke user, baru lanjut.

### Tokoh yang sama di banyak klip

Tanpa rujukan, wajah tokoh berbeda di tiap klip. Dua cara:

1. **Dari belakang** (selalu bisa): "seen from behind", "in silhouette", "his face never visible", dengan satu kalimat ciri yang sama persis di tiap arahan (rambut, ikat kepala, warna baju, selempang, senjata). Model kadang tetap memperlihatkan wajah di akhir klip: pilih bagian klip sebelum itu.
2. **Gambar rujukan** (cara yang dianjurkan): buat satu lembar tokoh dari `templat/img/tokoh.txt` (tokoh yang sama dari depan, samping, dan belakang, latar polos), tulis `img/tokoh.png` di `klip/X.ref`, dan sebut di arahan pada penyebutan pertama: "the prince from @Image1". Kirim rujukan yang sama di **setiap** klip tokoh itu. Sebutkan benda kecil yang harus tetap ada (keris, selempang). Wajah tokoh sejarah tetap rekaan: bilang ke user.
   Teruji di perantara tempat skill ini dibuat: satu klip 21:9 dengan satu lembar tokoh menghasilkan wajah, ikat kepala, pola jaket, selempang, dan keris yang sama dengan rujukannya, dengan harga klip yang sama. Belum diuji: beberapa tokoh sekaligus, dan API resmi Meta.

### Dialog: tokoh yang berbicara

Di adegan penting, tokohnya sendiri yang bicara dan memperlihatkan emosinya. Koreksi pada film contoh 10 menit: semua klipnya ditulis "no speech", sehingga seluruh cerita dibawa narator.

**Teruji di `contoh/malin-kundang`** (Muse Video 2 lewat perantara, bahasa Indonesia): 21 klip berdialog, semuanya mengucapkan kalimatnya sesuai naskah pada percobaan pertama, dengan gerak bibir dan emosi yang terlihat. Tetap **tes satu klip berdialog dulu** di tiap proyek, transkrip suaranya, dan minta user mendengarnya sebelum menulis sisanya: model lain atau bahasa lain bisa berbeda.

- **Satu klip, satu penutur, satu kalimat pendek**: paling banyak sekitar 10 kata untuk klip 5 detik. Percakapan dibuat dengan memotong bolak-balik: ia bicara, potong, lawannya menjawab.
- **Tulis ucapannya persis dalam tanda kutip**, dengan bahasa dan cara mengucapkannya: `She says in Indonesian, in a low trembling voice: "Kau anakku, Sangkuriang."`
- **Gambar dekat atau setengah badan**, wajah ke arah kamera, supaya gerak bibir terlihat. Emosi ditulis sebagai hal yang terlihat: mata berkaca, rahang mengeras, napas tertahan, tangan gemetar.
- **Penutup suara** diganti: "Her spoken line and natural location sound only: no music."
- Sesudah `siapkan.sh`, **cocokkan transkrip suara klip dengan kalimat yang kamu tulis**. Kata atau bahasanya salah: jangan pakai suaranya (pakai gambarnya di bawah narator), atau tulis ulang arahannya. Membuat ulang klip berarti bayar lagi: tanya user dulu.
- Kalimat yang diucapkan tetap ditulis di layar (`teks`), supaya film terbaca tanpa suara.
- **Kapan ucapannya mulai dan selesai** diukur dari tenaga suara di pita 250 sampai 3.500 Hz, bukan dari waktu kata whisper (terlalu kasar untuk klip pendek). Potong klipnya sekitar 0,85 detik sebelum ucapan sampai 1,2 detik sesudahnya, dan putar dengan kecepatan asli: gerak lambat merusak gerak bibir. Di adegan bising (badai) ukur dengan mata dari lembar bingkai.
- Model kadang **menyisipkan pergantian sudut kamera** di dalam satu klip. Cari dengan `ffmpeg -i klip/X.mp4 -vf "select=gt(scene\,0.32),showinfo" -an -f null -` dan putuskan: dipakai sebagai potongan, atau dihindari.
- **Benda yang harus sama di beberapa klip** (di contoh: batu Malin): ambil satu bingkai dari klip pertama sebagai gambar rujukan klip berikutnya (`ffmpeg -sseof -0.3 -i klip/E4.mp4 -frames:v 1 img/batu.jpg`).
- Di `campur.json` masukkan sebagai `dialog`, bukan `suasana`, supaya musik menunduk saat tokoh bicara (`panduan/musik.md`).
- Kalau ucapan dari model video tidak layak: rekam kalimat tokoh dengan layanan suara (satu suara per tokoh, sebut biayanya dulu), dan pilih gambar yang bibirnya tidak jelas terlihat (dari samping, dari belakang, wajah dalam bayangan).
- **Tokoh sejarah nyata:** ucapan rekaan tidak disajikan sebagai kutipan. Pakai ucapan yang ada sumbernya, atau beri keterangan "dialog rekaan". Untuk legenda dan cerita rakyat, dialog rekaan wajar.

Lihat isi permintaan tanpa mengirim (gratis): `python3 scripts/klip.py kirim <proyek> A --coba`.

### Catatan lain

- **Klip kait harus bergerak di detik pertama.** Tulis "In the very first second the cannon fires". Kejadian tetap bisa telat setengah sampai satu detik; `geser` di `film.json` yang memotong awalnya.
- **Sebut benda, jangan nama gaya**: "a tall rounded fez-like hat of dark cloth with gold bands", bukan hanya "kuluk".
- Klip 16:9 kadang datang **sudah berbingkai hitam** atas-bawah. Tidak apa-apa: mesin menutupnya dengan bilahnya sendiri.
- Arahan di `contoh/` adalah yang benar-benar menghasilkan tiga film itu. Mereka ditulis sebelum panduan resmi dibaca, jadi masih memakai daftar larangan di akhir; untuk film baru pakai bentuk di `templat/`.

Yang sudah terbukti bagus dibuat model: pasukan berbaris, kuda berlari, meriam dan senapan menembak, hujan, api, kabut, kain robek, tangan menandatangani, wayang, penari dari belakang. Yang lemah: wajah yang konsisten tanpa rujukan, tulisan, bangunan nyata yang persis.

## Gambar diam

Dipakai untuk makro (keris, batik, peta, surat), bangunan, dan layar belah dua. Bentuk di `templat/img/C.txt`.

- Untuk judul di atas gambar: minta "keep the upper-middle of the frame dark and calm".
- Untuk `belah` dan `panel`, hanya bagian tengah gambar yang tampil: tulis "the subject stands exactly in the centre of the frame".
- Dua gambar yang dibandingkan (dua blangkon, dua singgasana): tulis cirinya dengan tegas, termasuk apa yang TIDAK ada ("with NO bulge at all").
- Arahan boleh ditulis model teks: `python3 scripts/tanya.py -f work/gambar.json "<perintah>"`. Baca hasilnya; pastikan ciri pentingnya tidak hilang.

## Biaya gambar dan klip yang gagal

Gambar 3840x2160 sekitar USD 0,01 di perantara tempat skill ini dibuat.

Klip gagal atau jelek: betulkan arahannya, hapus entri klip itu dari `work/klip-id.json` dan file `.mp4`-nya, lalu `kirim` lagi. Itu bayar lagi, jadi bilang ke user. Klip yang ditolak aturan konten tidak boleh dikirim apa adanya: ubah isinya. Contoh nyata: adegan anak membidikkan panah ke binatang ditolak (tanpa biaya); penggantinya memperlihatkan anjing yang menolak bergerak dan babi hutan yang pergi, tanpa anak dan tanpa senjata, dan ceritanya tetap sampai. Kekerasan terhadap anak tidak diperlihatkan sama sekali: cukup akibatnya.
