#!/usr/bin/env python3
"""Lembar periksa rapat: enam frame dari TIAP potongan klip, persis rentang frame yang dipakai film.

  python3 scripts/rapat.py <proyek>      -> <proyek>/work/rapat-1.jpg, rapat-2.jpg, ... (sembilan potongan per lembar)

Dipakai untuk menangkap cacat buatan model video yang tidak terlihat dari empat frame per klip: orang atau benda yang muncul atau
hilang begitu saja, wajah yang berubah, tangan yang salah. Buka tiap lembar dan baca tiap baris dari kiri ke kanan.
Butuh `siapkan.sh` sudah dijalankan (folder fr/).
"""
import json, os, subprocess, sys


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    proyek = sys.argv[1]
    c = json.load(open(os.path.join(proyek, "film.json"), encoding="utf-8"))
    fps, potong = c.get("fps", 24), [p for p in c["potong"] if p["jenis"] == "klip"]
    os.makedirs(os.path.join(proyek, "work", "strip"), exist_ok=True)
    baris = []
    for i, p in enumerate(potong):
        folder = os.path.join(proyek, "fr", p["klip"])
        ada = len([x for x in os.listdir(folder) if x.endswith(".jpg")])
        n = (p["b"] - p["a"]) * fps * p.get("laju", 1)
        frame = [min(ada - 1, round(p["geser"] + n * k / 5)) for k in range(6)]
        masuk = []
        for f in frame:
            masuk += ["-i", os.path.join(folder, "%04d.jpg" % f)]
        out = os.path.join(proyek, "work", "strip", "%02d.jpg" % i)
        saring = "".join("[%d]scale=400:-2[s%d];" % (k, k) for k in range(6)) + "".join("[s%d]" % k for k in range(6)) + "hstack=inputs=6"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + masuk + ["-filter_complex", saring, "-q:v", "4", out], check=True)
        baris.append((p["klip"], p["a"], out))
    for g in range(0, len(baris), 9):
        b, masuk = baris[g:g + 9], []
        for _, _, o in b:
            masuk += ["-i", o]
        out = os.path.join(proyek, "work", "rapat-%d.jpg" % (g // 9 + 1))
        if len(b) == 1:
            os.replace(b[0][2], out)
        else:
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + masuk + ["-filter_complex", "vstack=inputs=%d" % len(b), "-q:v", "4", out], check=True)
        print("%s  (baris dari atas: %s)" % (out, ", ".join("%s mulai %sd" % (k, a) for k, a, _ in b)))
    print("BUKA tiap lembar. Cari: orang atau benda yang muncul atau hilang tiba-tiba, wajah berubah, tangan atau benda yang salah.")


if __name__ == "__main__":
    main()
