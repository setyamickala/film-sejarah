#!/usr/bin/env python3
"""Buat gambar diam lewat endpoint kompatibel OpenAI (/images/generations). Tiap gambar yang berhasil memotong saldo.

  python3 scripts/gambar.py <proyek> [-z 3840x2160] [-m MODEL] [-j 4]   buat img/X.png untuk tiap img/X.txt yang belum punya gambar

Tidak pernah membuat ulang gambar yang sudah ada: hapus dulu file PNG-nya kalau memang mau diulang.
Model bawaan dibaca dari OPENAI_IMAGE_MODEL, kalau kosong oai/gpt-image-2.6-sunburst.
"""
import argparse, base64, glob, json, os, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import lingkungan, panggil  # noqa: E402


def satu(arahan, keluar, model, ukuran, kunci, basis):
    t0 = time.time()
    data = panggil(basis + "/images/generations", kunci, {"model": model, "prompt": open(arahan, encoding="utf-8").read().strip(), "size": ukuran, "n": 1}, 420)
    butir = (data.get("data") or [{}])[0]
    if butir.get("b64_json"):
        open(keluar, "wb").write(base64.b64decode(butir["b64_json"]))
    elif butir.get("url"):
        urllib.request.urlretrieve(butir["url"], keluar)
    else:
        return "%s: GAGAL, tidak ada gambar di jawaban" % os.path.basename(keluar)
    return "%s: selesai %.0f d, biaya %s" % (os.path.basename(keluar), time.time() - t0, (data.get("usage") or {}).get("cost"))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("proyek")
    p.add_argument("-z", "--ukuran", default="3840x2160")
    p.add_argument("-m", "--model")
    p.add_argument("-j", "--sekaligus", type=int, default=4)
    a = p.parse_args()
    env, kunci, basis = lingkungan(a.proyek)
    model = a.model or env.get("OPENAI_IMAGE_MODEL") or "oai/gpt-image-2.6-sunburst"
    kerja = [(f, f[:-4] + ".png") for f in sorted(glob.glob(os.path.join(a.proyek, "img", "*.txt"))) if not os.path.exists(f[:-4] + ".png")]
    if not kerja:
        print("semua gambar sudah ada, tidak ada yang dibuat")
        return
    with ThreadPoolExecutor(max_workers=max(1, min(6, a.sekaligus))) as ex:
        for hasil in ex.map(lambda k: satu(k[0], k[1], model, a.ukuran, kunci, basis), kerja):
            print(hasil)


if __name__ == "__main__":
    main()
