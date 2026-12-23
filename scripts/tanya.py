#!/usr/bin/env python3
"""Tanya model teks lewat endpoint kompatibel OpenAI (/chat/completions), misalnya untuk menulis arahan gambar.

  python3 scripts/tanya.py [-m MODEL] [-f lampiran.json] "pertanyaan atau perintah"   -> jawaban ke stdout

Jangan pernah melampirkan kunci, isi .env, data dompet, atau data pribadi: semua yang dikirim ke sini keluar ke pihak ketiga.
Model bawaan dibaca dari OPENAI_TEXT_MODEL, kalau kosong oai/gpt-6.3-astra.
"""
import argparse, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import lingkungan, mati, panggil  # noqa: E402


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("perintah")
    p.add_argument("-m", "--model")
    p.add_argument("-f", "--lampiran", action="append", default=[])
    a = p.parse_args()
    env, kunci, basis = lingkungan()
    isi = a.perintah
    for f in a.lampiran:
        if os.path.basename(f).startswith(".env") or f.endswith((".pem", ".key")):
            mati("menolak melampirkan file rahasia: " + f, 2)
        isi += "\n\n--- %s ---\n%s" % (os.path.basename(f), open(f, encoding="utf-8").read())
    data = panggil(basis + "/chat/completions", kunci, {"model": a.model or env.get("OPENAI_TEXT_MODEL") or "oai/gpt-6.3-astra", "messages": [{"role": "user", "content": isi}]}, 420)
    try:
        print(data["choices"][0]["message"]["content"])
    except (KeyError, IndexError):
        mati("jawaban tidak terbaca: " + str(data)[:300])


if __name__ == "__main__":
    main()
