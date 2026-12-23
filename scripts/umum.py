"""Bagian bersama: membaca kunci dari lingkungan atau .env, dan memanggil endpoint kompatibel OpenAI.

Kunci dibaca dari OPENAI_API_KEY dan OPENAI_BASE_URL, atau MODEL_API_KEY untuk API resmi Meta (variabel lingkungan, atau file .env
di folder kerja atau folder proyek).
Kunci tidak pernah ditulis ke file, ke log, atau ke baris perintah.
"""
import json, os, sys, urllib.request, urllib.error

sys.dont_write_bytecode = True


def mati(pesan, kode=1):
    print(os.path.basename(sys.argv[0]) + ": " + pesan, file=sys.stderr)
    sys.exit(kode)


def lingkungan(*folder):
    env = dict(os.environ)
    for d in (".",) + folder:
        f = os.path.join(d, ".env")
        if os.path.exists(f):
            for baris in open(f, encoding="utf-8"):
                baris = baris.strip()
                if baris and not baris.startswith("#") and "=" in baris:
                    k, v = baris.split("=", 1)
                    env.setdefault(k.strip(), v.strip().strip("\"'"))
    # Dua cara mengisi: OPENAI_API_KEY + OPENAI_BASE_URL (perantara kompatibel OpenAI), atau MODEL_API_KEY saja (API resmi Meta).
    kunci = env.get("OPENAI_API_KEY") or env.get("MODEL_API_KEY") or ""
    basis = (env.get("OPENAI_BASE_URL") or ("https://api.meta.ai/v1" if env.get("MODEL_API_KEY") and not env.get("OPENAI_API_KEY") else "https://api.openai.com/v1")).rstrip("/")
    if not kunci:
        mati("OPENAI_API_KEY (atau MODEL_API_KEY) kosong. Pemilik akun mengisinya sendiri di variabel lingkungan atau di file .env.", 2)
    if not basis.startswith("https://"):
        mati("OPENAI_BASE_URL harus diawali https://", 2)
    return env, kunci, basis


def panggil(url, kunci, badan=None, batas=120, mentah=False):
    data = json.dumps(badan).encode() if badan is not None else None
    kepala = {"Authorization": "Bearer " + kunci}
    if data:
        kepala["Content-Type"] = "application/json"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=kepala), timeout=batas) as r:
            isi = r.read()
            return isi if mentah else json.loads(isi)
    except urllib.error.HTTPError as e:
        mati("HTTP %s dari %s: %s" % (e.code, url.split("/v1")[-1], e.read()[:600].decode("utf-8", "replace")))
    except Exception as e:  # noqa: BLE001
        mati("gagal terhubung: %s" % e)
