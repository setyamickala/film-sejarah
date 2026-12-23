# film.json

Satu file ini menentukan seluruh gambar. Lihat `contoh/*/film.json` untuk yang lengkap.

```json
{
  "judul": "SAMBERNYAWA", "fps": 24, "detik": 60,
  "tampilan": {"rasio": 2.39},
  "hantam": [[39.0, 0.7, 1.0]],
  "potong": [ ... ],
  "teks": [ ... ]
}
```

## potong

Daftar potongan berurutan. `a` dan `b` dalam detik; `b` tiap potongan = `a` potongan berikutnya; yang pertama mulai 0, yang terakhir berakhir di `detik`. `node kit/buat.cjs cek <proyek>` memeriksanya.

| jenis | Kunci | Hasil |
|---|---|---|
| `klip` | `klip`, `geser` (frame awal), `laju` (di bawah 1 = gerak lambat) | Klip video dari `fr/<klip>/`. Jumlah frame klip dihitung sendiri dari folder itu |
| `diam` | `img`, `z` [zoom awal, akhir], `ox`, `oy` (geser, bagian dari lebar/tinggi) | Gambar diam dengan zoom pelan |
| `belah` | `kiri`, `kanan`, `oy`, `label` [kiri, kanan, kecil kiri, kecil kanan] | Dua gambar berdampingan dengan garis emas |
| `kartu` | `baris` [..], `kecil`, `emas`, `ukuran` | Teks di layar hitam |
| `judul` | `teks`, `kecil`, `ukuran` | Judul emas yang menghantam |
| `panel` | `panel` [[img, nama, tahun, mulai], ..], `teks`, `teksMulai` | Beberapa gambar berdiri berjajar, menyala satu per satu |
| `akhir` | `teks`, `kecil`, `tanda` | Kartu penutup |

Tambahan untuk `klip`, `diam`, `belah`: `fi`, `fo` (fade dari dan ke hitam, detik), `gelap` (0 sampai 1) dan `gelapT` (mulai detik ke berapa), `bara` (bara api melayang), `sapu` (kilau cahaya menyapu), `nyala` (kedip lampu minyak), `sup` [besar, kecil] dan `supA` (teks kecil kiri bawah dan kapan muncul).

### Memilih `geser` dan `laju`

Klip 5 detik pada 24 fps = frame 0 sampai 119 (klip 10 detik: 0 sampai 239). Potongan sepanjang `d` detik memakai `d × 24 × laju` frame mulai dari `geser`; jumlahnya tidak boleh lewat panjang klip. `buat.cjs cek` menolak potongan yang kehabisan klip.

1. Buka `work/klip-X.jpg` (frame 0, 36, 72, 108) untuk tahu isi klip.
2. Cari frame kejadian. Untuk kilatan (tembakan, ledakan), kecerahan rata-rata per frame cukup:
   `ffmpeg -i klip/X.mp4 -vf signalstats,metadata=print:key=lavfi.signalstats.YAVG -an -f null - 2>&1 | grep -o "YAVG=[0-9.]*"`
3. Atur `geser` supaya kejadian jatuh 0,3 sampai 0,7 detik setelah potongan dimulai, dan teks atau dentuman musik jatuh tepat di situ.
4. Satu klip boleh dipakai di beberapa potongan dengan `geser` berbeda. Itulah cara 13 klip menjadi 30 potongan di trailer.

## teks

Teks di atas adegan: `[mulai, akhir, gaya, utama, kecil]`. `|` memecah baris.

| gaya | Tampilan |
|---|---|
| `tahun` | Angka sangat besar di tengah |
| `tahun2` | Angka besar + kata emas di bawahnya (muncul 0,55 detik kemudian) |
| `judul` | Judul besar + keterangan emas |
| `baris` | Kalimat di sepertiga bawah, boleh dua baris, + keterangan kecil |
| `tegas` | Kalimat pendek besar |
| `nama` | Nama tokoh atau tanggal + keterangan |
| `ucap` | Kalimat yang diucapkan tokoh: huruf biasa di bagian bawah, `kecil` = nama penutur di atasnya |
| `akhir` | Judul penutup + satu kalimat |

## Kunci lain

- `hantam`: `[detik, kilat, guncang]`. Kilat putih (0 sampai 1) dan guncangan layar di detik itu. Pasang di tempat gong atau braam jatuh.
- `hitam`: `[[mulai, akhir]]` layar meredup ke hitam (hening sebelum judul).
- `redup`: `[[mulai, kuat, lama]]` gambar digelapkan supaya teks penutup terbaca.
- `tutup`: detik mulai fade ke hitam di akhir.
- `tampilan`: `rasio` (2.39 bioskop, 2.2 lebih lega), `zoom`, `kontras`, `jenuh`, `terang`, `bloom`, `vinyet`, `butir`, `getar`, `kilat`. Bawaan sudah gaya trailer.
- `huruf`: `{"serif": "...", "angka": "...", "rapat": "..."}` kalau huruf bawaan tidak ada di sistem.

## Perintah

```
node kit/buat.cjs cek   <proyek>
node kit/buat.cjs sheet <proyek> work/lembar.jpg 0.5,3,7.5,12,20
node kit/buat.cjs video <proyek> <proyek>/out/film.mp4 <proyek>/audio/final.wav
```

Hasil 1920x1080. Klip aslinya 1280x720 dan diperbesar, jadi jangan menyebutnya 4K.
