#!/bin/sh
# Cek lalu bungkus skill jadi zip: sh scripts/pack.sh [folder-hasil]
set -e
SK=$(cd "$(dirname "$0")/.." && pwd); OUT=${1:-$(dirname "$SK")}; V=$(cat "$SK/VERSION"); NAME=$(sed -n 's/^name: *//p' "$SK/SKILL.md" | head -1)
mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
echo "== $NAME v$V"
if grep -rnE "/Users/|/home/[a-z]|/private/tmp|C:\\\\Users" "$SK" --include="*.js" --include="*.cjs" --include="*.py" --include="*.md" --include="*.sh" --include="*.json" --include="*.txt" --include="*.html" --exclude-dir=node_modules --exclude-dir=.git | grep -v "scripts/pack.sh"; then echo "GAGAL: ada jalur pribadi"; exit 1; fi
if grep -rnE "(sk-[A-Za-z0-9]{20}|AIza[0-9A-Za-z_-]{30}|Bearer [A-Za-z0-9_-]{20}|OPENAI_API_KEY=[^[:space:]])" "$SK" --include="*.js" --include="*.cjs" --include="*.py" --include="*.md" --include="*.json" --include="*.txt" --include="*.sh" | grep -v "scripts/pack.sh"; then echo "GAGAL: ada yang mirip kunci API"; exit 1; fi
[ -z "$(find "$SK" -name '.env*' -o -name '*.pem' -o -name '*.key' -o -name 'klip-id.json')" ] || { echo "GAGAL: ada file rahasia atau catatan pekerjaan"; exit 1; }
echo "ok: tidak ada jalur pribadi, kunci, atau file rahasia"
for f in kit/buat.cjs kit/bunyi.cjs kit/musik.cjs templat/musik.cjs; do node --check "$SK/$f"; done
node -e "const s=require('fs').readFileSync('$SK/kit/film.js','utf8'); new Function(s.replace(/const cv = document.*\n/,'const cv={},c={};\n'))"
python3 -m py_compile "$SK"/scripts/*.py; rm -rf "$SK/scripts/__pycache__"
sh -n "$SK/scripts/pack.sh"; bash -n "$SK/scripts/siapkan.sh"; bash -n "$SK/scripts/cek.sh"
echo "ok: semua skrip lolos cek sintaks"
python3 - "$SK" <<'PY'
# Aturan spesifikasi Agent Skills (agentskills.io/specification) untuk SKILL.md
import re, sys, os
for berkas in ('SKILL.md', 'OBROLAN.md'):
    s = open(os.path.join(sys.argv[1], berkas), encoding='utf-8').read()
    assert s.startswith('---\n'), berkas + ': tidak diawali frontmatter'
    fm = s[4:s.index('\n---\n', 4)]; ambil = lambda k: (re.search(r'^%s: *(.*)$' % k, fm, re.M) or [None, ''])[1].strip()
    nama, des, komp = ambil('name'), ambil('description'), ambil('compatibility')
    assert re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', nama) and len(nama) <= 64, berkas + ': name tidak sah'
    assert 1 <= len(des) <= 1024, berkas + ': description harus 1 sampai 1024 huruf (sekarang %d)' % len(des)
    assert len(komp) <= 500, berkas + ': compatibility lebih dari 500 huruf'
    assert s.count('\n') < 500, berkas + ': lebih dari 500 baris'
    print('ok: %s sesuai spesifikasi Agent Skills (name %s, description %d huruf, %d baris)' % (berkas, nama, len(des), s.count('\n')))
PY
for d in "$SK"/contoh/* "$SK/templat"; do n=$(basename "$d"); python3 - "$d" "$n" <<'PY'
import json, os, sys
d, n = sys.argv[1], sys.argv[2]
c = json.load(open(os.path.join(d, 'film.json'))); P = c['potong']
assert P[0]['a'] == 0 and abs(P[-1]['b'] - c['detik']) < 1e-6, 'awal atau akhir salah'
assert all(abs(P[i]['b'] - P[i + 1]['a']) < 1e-6 for i in range(len(P) - 1)), 'potongan tidak nyambung'
klip = {s['klip'] for s in P if s['jenis'] == 'klip'}; img = {s[k] for s in P for k in ('img', 'kiri', 'kanan') if s.get(k)} | {q[0] for s in P for q in s.get('panel', [])}
kurang = [k for k in klip if not os.path.exists(os.path.join(d, 'klip', k + '.txt'))] + [g for g in img if not os.path.exists(os.path.join(d, 'img', g + '.txt'))]
assert not kurang, 'arahan tidak ada untuk: ' + ', '.join(kurang)
for s in P:
    if s['jenis'] == 'klip': assert s['geser'] + (s['b'] - s['a']) * c.get('fps', 24) * s.get('laju', 1) <= s.get('frame', 120) + .5, 'klip %s habis di potongan %s' % (s['klip'], s['a'])
json.load(open(os.path.join(d, 'campur.json')))
print('ok: %s, %d potongan, %d klip, %d gambar, semua arahan ada' % (n, len(P), len(klip), len(img)))
PY
  mkdir -p "$T/m-$n/work"; cp "$d/film.json" "$d/musik.cjs" "$T/m-$n/"; [ -f "$d/work/jadwal.json" ] && cp "$d/work/jadwal.json" "$T/m-$n/work/"; node "$SK/kit/musik.cjs" "$T/m-$n" >/dev/null; [ -s "$T/m-$n/audio/music-raw.wav" ] && echo "ok: partitur $n menghasilkan audio"; done
mkdir "$T/$NAME"; (cd "$SK" && tar cf - --exclude=.git --exclude=node_modules --exclude=__pycache__ --exclude='*.zip' --exclude='*.mp4' --exclude='*.wav' --exclude='*.png' --exclude='*.jpg' --exclude=.DS_Store .) | (cd "$T/$NAME" && tar xf -)
if [ -d "$SK/docs" ]; then mkdir -p "$T/$NAME/docs"; rm -f "$T/$NAME"/docs/*.webp "$T/$NAME"/docs/*.gif; cp "$SK"/docs/*.jpg "$T/$NAME/docs/"; fi; Z="$OUT/$NAME-v$V.zip"; rm -f "$Z"; (cd "$T" && zip -qr "$Z" "$NAME")
echo "ok: $Z ($(du -h "$Z" | cut -f1), $(unzip -l "$Z" | tail -1 | awk '{print $2}') file)"
