#!/bin/bash
# cek.sh <proyek> <film.mp4> : periksa FILE JADI, bukan rakitannya. Keluar dengan kode bukan nol kalau ada yang salah.
P=${1:?pakai: cek.sh <proyek> <film.mp4>}; F=${2:?pakai: cek.sh <proyek> <film.mp4>}; salah=0
baca() { python3 -c "import json,sys; c=json.load(open('$P/film.json')); print(c.get('$1',$2))"; }
FPS=$(baca fps 24); DETIK=$(baca detik 60); HARUS=$(python3 -c "print(round($FPS*$DETIK))")
info=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height,color_space,color_primaries,color_transfer -of csv=p=0 "$F")
echo "video: $info (lebar,tinggi,ruang warna,transfer,primer,frame)"
echo "$info" | grep -q ",$HARUS\$" || { echo "SALAH: jumlah frame bukan $HARUS"; salah=1; }
echo "$info" | grep -q "^1920,1080," || { echo "SALAH: ukuran bukan 1920x1080"; salah=1; }
echo "$info" | grep -q "bt709,bt709,bt709" || { echo "SALAH: tanda warna Rec.709 tidak lengkap"; salah=1; }
suara=$(ffmpeg -hide_banner -nostats -i "$F" -af ebur128=peak=true -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{printf "%s ", $2} s&&/Peak:/{printf "%s", $2}')
echo "suara: $suara (LUFS, puncak dBFS)"; set -- $suara
[ -n "$1" ] || { echo "SALAH: tidak ada suara"; salah=1; }
[ -n "$1" ] && python3 -c "import sys; sys.exit(0 if -16.5 <= $1 <= -12.5 and $2 <= -0.9 else 1)" || { echo "SALAH: keras di luar -16,5..-12,5 LUFS atau puncak di atas -0,9 dBFS"; salah=1; }
echo "bagian tanpa gerak (kartu judul hitam memang wajar di sini; adegan yang beku tidak):"
ffmpeg -hide_banner -nostats -i "$F" -vf "freezedetect=n=-50dB:d=0.6" -an -f null - 2>&1 | grep -oE "freeze_(start|duration): [0-9.]+" | paste - - | sed 's/^/  /'
mkdir -p "$P/work"; ffmpeg -y -loglevel error -i "$F" -vf "select='not(mod(n\,$((HARUS/16))))',scale=640:-2,tile=4x4" -frames:v 1 -q:v 3 "$P/work/cek.jpg" && echo "lembar: $P/work/cek.jpg  <- BUKA dan lihat sebelum bilang selesai"
[ $salah = 0 ] && echo "LOLOS cek otomatis" || echo "ADA YANG SALAH"; exit $salah
