#!/usr/bin/env python3
"""Memotong rekaman narator menjadi satu berkas per kalimat, dengan mencocokkan transkrip kata demi kata ke naskah.

  python3 scripts/potong-narasi.py <proyek>

Membaca <proyek>/narasi.json:
  {"bahasa": "id",
   "teks": {"S01": "Kalimat pertama.", "S02": "Kalimat kedua."},
   "rekaman": [{"berkas": "audio/narasi/rekam-1.mp3", "kalimat": ["S01", "S02"]}]}
Tiap rekaman berisi kalimat-kalimatnya berurutan, dipisah jeda (di ElevenLabs: [long pause]).

Menulis <proyek>/audio/narasi/<id>.wav (keras sudah diratakan) dan <proyek>/work/narasi-dur.json, lalu mentranskrip ulang tiap
potong dan melaporkan yang kemiripannya dengan naskah rendah. Butuh ffmpeg, whisper-cli, dan WHISPER_MODEL=/jalur/ggml-*.bin.
"""
import difflib, json, os, re, subprocess, sys

norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()


def jalan(cmd, **kw):
    return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True, **kw)


def detik(s):
    h, m, x = s.split(":")
    return int(h) * 3600 + int(m) * 60 + float(x)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    proyek = sys.argv[1]
    model = os.environ.get("WHISPER_MODEL", "")
    if not os.path.exists(model):
        sys.exit("potong-narasi.py: set WHISPER_MODEL=/jalur/ggml-*.bin (dan pasang whisper-cli)")
    cfg = json.load(open(os.path.join(proyek, "narasi.json"), encoding="utf-8"))
    teks, bahasa = cfg["teks"], cfg.get("bahasa", "id")
    kerja = os.path.join(proyek, "work"); keluar = os.path.join(proyek, "audio", "narasi")
    os.makedirs(kerja, exist_ok=True); os.makedirs(keluar, exist_ok=True)
    hasil = {}
    for n, rek in enumerate(cfg["rekaman"], 1):
        sumber, ids = os.path.join(proyek, rek["berkas"]), rek["kalimat"]
        mentah, rata, w16 = os.path.join(kerja, "nar-%d.wav" % n), os.path.join(kerja, "nar-rata-%d.wav" % n), os.path.join(kerja, "nar16-%d.wav" % n)
        jalan(["ffmpeg", "-y", "-loglevel", "error", "-i", sumber, "-ac", "1", "-ar", "48000", mentah], check=True)
        jalan(["ffmpeg", "-y", "-loglevel", "error", "-i", mentah, "-af", "highpass=f=70,loudnorm=I=-17:TP=-2:LRA=7", "-ar", "48000", rata], check=True)
        jalan(["ffmpeg", "-y", "-loglevel", "error", "-i", mentah, "-ar", "16000", w16], check=True)
        dur = float(jalan(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mentah]).stdout)
        kata = []
        for l in jalan(["whisper-cli", "-m", model, "-l", bahasa, "-np", "-ml", "1", "-sow", w16]).stdout.splitlines():
            m = re.match(r"\[(\S+) --> (\S+)\]\s*(.*)", l.strip())
            if m:
                for w in norm(m.group(3)):
                    kata.append((w, detik(m.group(1)), detik(m.group(2))))
        sen = [float(x) for x in re.findall(r"silence_(?:start|end): ([0-9.]+)", jalan(["ffmpeg", "-hide_banner", "-nostats", "-i", mentah, "-af", "silencedetect=noise=-38dB:d=0.3", "-f", "null", "-"]).stderr)]
        senyap = list(zip(sen[0::2], sen[1::2]))
        naskah = [(w, i) for i, k in enumerate(ids) for w in norm(teks[k])]
        awal, akhir = {}, {}
        for a, b, size in difflib.SequenceMatcher(None, [w for w, _ in naskah], [w for w, _, _ in kata], autojunk=False).get_matching_blocks():
            for j in range(size):
                i = naskah[a + j][1]
                awal[i] = min(awal.get(i, 1e9), kata[b + j][1]); akhir[i] = max(akhir.get(i, 0), kata[b + j][2])
        tanpa = [ids[i] for i in range(len(ids)) if i not in awal]
        if tanpa:
            sys.exit("potong-narasi.py: kalimat ini tidak ketemu di rekaman %s: %s" % (rek["berkas"], ", ".join(tanpa)))
        batas = [(0.0, 0.0)]
        for i in range(len(ids) - 1):   # batas potong = jeda terpanjang di antara akhir kalimat i dan awal kalimat i+1
            lo, hi = akhir[i] - 0.45, awal[i + 1] + 0.45
            cal = [s for s in senyap if s[1] > lo and s[0] < hi]
            batas.append(max(cal, key=lambda s: min(s[1], hi) - max(s[0], lo)) if cal else ((akhir[i] + awal[i + 1]) / 2 - .05, (akhir[i] + awal[i + 1]) / 2 + .05))
        batas.append((dur, dur))
        for i, k in enumerate(ids):
            a, b = max(0, batas[i][1] - 0.15), min(dur, batas[i + 1][0] + 0.16)
            d = b - a
            jalan(["ffmpeg", "-y", "-loglevel", "error", "-ss", "%.3f" % a, "-t", "%.3f" % d, "-i", rata, "-af", "afade=t=in:d=0.03,afade=t=out:st=%.3f:d=0.08" % (d - 0.08), os.path.join(keluar, k + ".wav")], check=True)
            hasil[k] = {"lama": round(d, 3)}
    rendah = []
    for k in hasil:   # periksa: tiap potong ditranskrip lagi dan dibandingkan dengan naskahnya
        jalan(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(keluar, k + ".wav"), "-ar", "16000", "-ac", "1", os.path.join(kerja, "n16.wav")], check=True)
        t = jalan(["whisper-cli", "-m", model, "-l", bahasa, "-nt", "-np", os.path.join(kerja, "n16.wav")]).stdout
        r = difflib.SequenceMatcher(None, " ".join(norm(teks[k])), " ".join(norm(t))).ratio()
        hasil[k]["mirip"] = round(r, 2)
        if r < 0.8:
            rendah.append((k, round(r, 2), " ".join(t.split())))
    json.dump(hasil, open(os.path.join(kerja, "narasi-dur.json"), "w"), indent=0)
    L = [v["lama"] for v in hasil.values()]
    print("%d kalimat dipotong; total suara %.1f d; terpanjang %.1f d" % (len(L), sum(L), max(L)))
    print("kemiripan dengan naskah di bawah 0,8: %d" % len(rendah))
    for k, r, t in rendah:
        print("  %s %.2f | naskah: %s | terdengar: %s" % (k, r, teks[k], t))
    print("Nama diri sering salah ditranskrip; yang dicek adalah kalimatnya lengkap. Suaranya tetap harus didengar user.")


if __name__ == "__main__":
    main()
