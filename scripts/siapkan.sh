#!/bin/bash
# siapkan.sh <proyek> : mengubah klip dan gambar jadi bahan mesin film, lalu melaporkan isi tiap klip.
#   klip/X.mp4 -> fr/X/0000.jpg ... (1920x1080; klip 21:9 diberi bilah hitam), audio/klip/X.wav, work/klip-X.jpg (4 frame untuk dilihat)
#   img/X.png  -> fr/X.jpg
# Laporan per klip: jumlah frame, keras suaranya, dan (kalau whisper-cli ada) tebakan isi suaranya, supaya klip yang membawa
# musik bawaan tidak ikut dicampur. Set WHISPER_MODEL=/jalur/ggml-*.bin untuk mengaktifkannya.
set -e
P=${1:?pakai: siapkan.sh <proyek>}; cd "$P"; mkdir -p fr audio/klip work
for v in klip/*.mp4; do [ -f "$v" ] || continue; k=$(basename "$v" .mp4)
  if [ ! -f "fr/$k/0000.jpg" ] || [ "$v" -nt "fr/$k/0000.jpg" ]; then mkdir -p "fr/$k"; rm -f "fr/$k"/*.jpg
    uk=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$v"); lebar=${uk%x*}; tinggi=${uk#*x}
    if [ "$tinggi" -gt "$lebar" ]; then echo "  PERINGATAN: klip $k tegak ($uk). Mesin ini untuk film mendatar; buat ulang dengan rasio 16:9 atau 21:9."; fi
    if [ $((lebar * 9)) -gt $((tinggi * 16 + 16)) ]; then vf="scale=1920:-2:flags=lanczos,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black"; else vf="scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080"; fi
    ffmpeg -y -loglevel error -i "$v" -vf "$vf,unsharp=5:5:0.5:5:5:0.0" -start_number 0 -q:v 2 "fr/$k/%04d.jpg"
    ffmpeg -y -loglevel error -i "$v" -vn -ac 2 -ar 48000 "audio/klip/$k.wav" 2>/dev/null || echo "  ($k tidak punya suara)"
    ffmpeg -y -loglevel error -i "$v" -vf "select='not(mod(n\,36))',scale=400:-2,tile=4x1" -frames:v 1 -q:v 4 "work/klip-$k.jpg"; fi
  n=$(ls "fr/$k" | wc -l | tr -d ' '); keras="-"; isi="(tidak dicek: dengarkan sendiri)"
  if [ -f "audio/klip/$k.wav" ]; then keras=$(ffmpeg -hide_banner -nostats -i "audio/klip/$k.wav" -af ebur128=peak=true -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{printf "%s LUFS", $2}')
    if command -v whisper-cli >/dev/null 2>&1 && [ -n "$WHISPER_MODEL" ] && [ -f "$WHISPER_MODEL" ]; then ffmpeg -y -loglevel error -i "$v" -vn -ac 1 -ar 16000 "work/w-$k.wav"; isi=$(whisper-cli -m "$WHISPER_MODEL" -nt -np "work/w-$k.wav" 2>/dev/null | tr '\n' ' ' | cut -c1-70); rm -f "work/w-$k.wav"; fi; fi
  echo "klip $k | $n frame ($(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$v")) | $keras | suara: $isi"
done
for g in img/*.png img/*.jpg; do [ -f "$g" ] || continue; n=$(basename "${g%.*}")
  if [ ! -f "fr/$n.jpg" ] || [ "$g" -nt "fr/$n.jpg" ]; then ffmpeg -y -loglevel error -i "$g" -vf "scale='min(2880,iw)':-2:flags=lanczos" -q:v 2 "fr/$n.jpg"; fi; echo "gambar $n -> fr/$n.jpg"; done
echo "Buka work/klip-*.jpg dan lihat tiap klip sebelum memakainya."
