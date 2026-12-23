#!/usr/bin/env python3
"""Campur musik dengan suara asli klip, lalu pasang keras akhir. Membaca <proyek>/campur.json:

  {"target": -14, "suasana": [["A", 0, 2.5, 10, 0.45], ["B", 2.5, 6.82, 6, 0.3, 0.6]]}

Tiap butir suasana: [klip, mulai_detik, akhir_detik, frame_awal_klip, keras, fade_masuk_detik (opsional)].
Narator (opsional): "narasi": [["audio/narasi/01.wav", 2.0], ["audio/narasi/02.wav", 7.6, 1.1]] = [berkas, mulai_detik, keras (opsional)].
Tokoh yang berbicara di klip (opsional): "dialog": [["K12", 31.0, 35.5, 0, 1.4]], bentuk butirnya sama dengan suasana.
Saat narator atau tokoh bicara, musik dan suasana menunduk otomatis; atur dengan "tunduk": {"ambang": 0.03, "rasio": 5} (rasio lebih besar = lebih menunduk).
frame_awal_klip sama dengan "geser" potongan itu di film.json, supaya suara dan gambar tetap seiring.
Keras akhir dipasang dengan gain tetap + pembatas puncak, BUKAN loudnorm: loudnorm meratakan naik turun yang sengaja dibuat.
Pembatas dipasang di -1,9 dBFS karena pengodean AAC bisa menaikkan puncak sampai sekitar 0,6 dB.

  python3 scripts/campur.py <proyek>      -> <proyek>/audio/final.wav, dan tabel keras per 5 detik
"""
import json, os, re, subprocess, sys


def keras(berkas, mulai=None, akhir=None):
    cmd = ["ffmpeg", "-hide_banner", "-nostats"] + (["-ss", str(mulai), "-to", str(akhir)] if mulai is not None else []) + ["-i", berkas, "-af", "ebur128=peak=true", "-f", "null", "-"]
    out = subprocess.run(cmd, stderr=subprocess.PIPE, universal_newlines=True).stderr
    ring = out[out.rfind("Summary"):]
    i, p = re.search(r"I:\s+(-?[\d.]+) LUFS", ring), re.search(r"Peak:\s+(-?[\d.]+) dBFS", ring)
    return (float(i.group(1)) if i else None), (float(p.group(1)) if p else None)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    proyek = sys.argv[1]
    cfg = json.load(open(os.path.join(proyek, "campur.json"), encoding="utf-8"))
    film = json.load(open(os.path.join(proyek, "film.json"), encoding="utf-8"))
    fps, detik, target = film.get("fps", 24), film.get("detik", 60), cfg.get("target", -14)
    musik, akhir = os.path.join(proyek, "audio", "music-raw.wav"), os.path.join(proyek, "audio", "final.wav")
    if not os.path.exists(musik):
        sys.exit("campur.py: audio/music-raw.wav belum ada. Jalankan: node kit/musik.cjs <proyek>")
    masuk, saring, label = ["-i", musik], [], ["[0:a]"]
    for n, butir in enumerate(cfg.get("suasana", []), 1):
        klip, a, b, geser, kuat = butir[:5]
        fade = butir[5] if len(butir) > 5 else 0.04
        wav = os.path.join(proyek, "audio", "klip", klip + ".wav")
        if not os.path.exists(wav):
            sys.exit("campur.py: suara klip tidak ada: " + wav)
        d, o = b - a, geser / fps
        fo = min(0.18, d / 4)
        masuk += ["-i", wav]
        saring.append("[%d:a]atrim=%.4f:%.4f,asetpts=PTS-STARTPTS,afade=t=in:d=%s,afade=t=out:st=%.3f:d=%.3f,volume=%s,adelay=%d:all=1[a%d]" % (n, o, o + d, fade, d - fo, fo, kuat, int(a * 1000), n))
        label.append("[a%d]" % n)
    saring.append("".join(label) + "amix=inputs=%d:normalize=0:duration=first[m]" % len(label))
    narasi, dialog, akhir_campur = cfg.get("narasi", []), cfg.get("dialog", []), "[m]"
    if narasi or dialog:
        nl, awal = [], len(label)
        for k, butir in enumerate(narasi):
            berkas, mulai = butir[0], butir[1]
            kuat = butir[2] if len(butir) > 2 else 1.0
            jalur = berkas if os.path.isabs(berkas) else os.path.join(proyek, berkas)
            if not os.path.exists(jalur):
                sys.exit("campur.py: berkas narasi tidak ada: " + jalur)
            masuk += ["-i", jalur]
            saring.append("[%d:a]aformat=channel_layouts=stereo,volume=%s,adelay=%d:all=1[n%d]" % (awal + k, kuat, int(mulai * 1000), k))
            nl.append("[n%d]" % k)
        for k, butir in enumerate(dialog):   # ucapan tokoh: ikut jalur suara orang, jadi musik menunduk di bawahnya
            klip, a, b, geser, kuat = butir[:5]
            fade = butir[5] if len(butir) > 5 else 0.04
            wav = os.path.join(proyek, "audio", "klip", klip + ".wav")
            if not os.path.exists(wav):
                sys.exit("campur.py: suara klip tidak ada: " + wav)
            d, o = b - a, geser / fps
            fo = min(0.18, d / 4)
            masuk += ["-i", wav]
            saring.append("[%d:a]aformat=channel_layouts=stereo,atrim=%.4f:%.4f,asetpts=PTS-STARTPTS,afade=t=in:d=%s,afade=t=out:st=%.3f:d=%.3f,volume=%s,adelay=%d:all=1[d%d]" % (awal + len(narasi) + k, o, o + d, fade, d - fo, fo, kuat, int(a * 1000), k))
            nl.append("[d%d]" % k)
        td = cfg.get("tunduk", {})
        saring.append("".join(nl) + "amix=inputs=%d:normalize=0:duration=longest,apad=whole_dur=%s,asplit=2[nk][nb]" % (len(nl), detik))
        saring.append("[m][nk]sidechaincompress=threshold=%s:ratio=%s:attack=15:release=350[md]" % (td.get("ambang", 0.03), td.get("rasio", 5)))
        saring.append("[md][nb]amix=inputs=2:normalize=0:duration=first[mn]")
        akhir_campur = "[mn]"

    def jalan(gain):
        f = ";".join(saring) + ";%svolume=%.2fdB,alimiter=limit=0.8:attack=3:release=60:level=disabled[o]" % (akhir_campur, gain)
        r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + masuk + ["-filter_complex", f, "-map", "[o]", "-t", str(detik), "-ar", "48000", akhir], stderr=subprocess.PIPE, universal_newlines=True)
        if r.returncode:
            sys.exit("campur.py: ffmpeg gagal: " + r.stderr[-600:])
        return keras(akhir)

    gain = 0.0
    for _ in range(3):  # pembatas puncak sedikit menggeser hasil, jadi diulang sampai pas
        i, p = jalan(gain)
        if i is None or abs(i - target) < 0.15:
            break
        gain += target - i
    print("audio/final.wav: %.1f LUFS, puncak %.1f dBFS (gain %.2f dB, target %s)" % (i, p, gain, target))
    print("Bentuk keras per 5 detik (harus mengikuti cerita: bagian tegang keras, bagian sunyi pelan):")
    t = 0
    while t < detik:
        li, _ = keras(akhir, t, min(detik, t + 5))
        print("  %4.0f-%-4.0f %s" % (t, min(detik, t + 5), "%.1f LUFS %s" % (li, "#" * max(0, int(li + 36))) if li is not None else "senyap"))
        t += 5


if __name__ == "__main__":
    main()
