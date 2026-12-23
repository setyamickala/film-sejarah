#!/usr/bin/env python3
"""Buat klip video AI (Muse Video atau model lain) lewat API /videos. TIAP KLIP YANG BERHASIL MEMOTONG SALDO.

  python3 scripts/klip.py kirim  <proyek> X [-s 5] [-r 16:9] [-m MODEL]   kirim satu klip (untuk tes pertama)
  python3 scripts/klip.py semua  <proyek> [-s 5] [-r 16:9] [-m MODEL]     kirim klip/X.txt yang belum punya klip/X.mp4, tunggu, unduh
  python3 scripts/klip.py tunggu <proyek>                                 lanjut menunggu dan mengunduh yang sudah dikirim
  python3 scripts/klip.py biaya  <proyek>                                 jumlahkan biaya
  tambahkan --coba pada kirim atau semua untuk melihat isi permintaan TANPA mengirim (gratis)

Dua dialek API, dipilih otomatis dari alamat endpoint (atau paksa dengan VIDEO_API=meta|openai):
  meta    api.meta.ai: memakai "duration" (4 sampai 30) dan "ratio" (16:9, 9:16, 4:3, 3:4, 1:1, 21:9), model muse-video-2.0
  openai  perantara kompatibel OpenAI: memakai "seconds" (+ "ratio", "size", "reference_images" kalau diminta), model mengikuti
          perantara (bawaan mai/muse-video-2.0)

Gambar rujukan: tulis jalur gambar, satu per baris, di klip/X.ref (misalnya img/tokoh.png). Gambar pertama disebut
@Image1 di arahan, yang kedua @Image2. Dipakai supaya wajah dan pakaian tokoh tetap sama antar klip.

Nomor pekerjaan dicatat di <proyek>/work/klip-id.json. Klip yang sudah punya nomor TIDAK dikirim ulang: menunggu lagi itu gratis,
mengirim lagi itu bayar lagi. Hasil disimpan penyedia hanya sementara (API Meta 30 hari; perantara bisa hanya sekitar 24 jam),
jadi unduh segera.
"""
import argparse, base64, glob, json, os, re, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import lingkungan, mati, panggil  # noqa: E402

RASIO = ("16:9", "9:16", "4:3", "3:4", "1:1", "21:9")
UKURAN = {"16:9": "1280x720", "9:16": "720x1280", "4:3": "960x720", "3:4": "720x960", "1:1": "720x720", "21:9": "1680x720"}
HARGA_META = 0.08  # dolar per detik menurut halaman harga Meta saat skill ini ditulis; dipakai hanya sebagai perkiraan


def catatan(proyek, isi=None):
    f = os.path.join(proyek, "work", "klip-id.json")
    if isi is None:
        return json.load(open(f, encoding="utf-8")) if os.path.exists(f) else {}
    os.makedirs(os.path.dirname(f), exist_ok=True)
    json.dump(isi, open(f, "w", encoding="utf-8"), indent=1)


def rujukan(proyek, nama):
    f = os.path.join(proyek, "klip", nama + ".ref")
    if not os.path.exists(f):
        return []
    hasil = []
    for baris in open(f, encoding="utf-8"):
        jalur = baris.strip()
        if not jalur or jalur.startswith("#"):
            continue
        penuh = jalur if os.path.isabs(jalur) else os.path.join(proyek, jalur)
        if not os.path.exists(penuh):
            mati("gambar rujukan tidak ada: " + penuh)
        if os.path.getsize(penuh) > 50000000:
            mati("gambar rujukan lebih dari 50 MB: " + penuh)
        jenis = {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "webp": "image/webp"}.get(penuh.rsplit(".", 1)[-1].lower())
        if not jenis:
            mati("gambar rujukan harus PNG, JPG, atau WebP: " + penuh)
        hasil.append({"image_url": "data:%s;base64,%s" % (jenis, base64.b64encode(open(penuh, "rb").read()).decode())})
    if len(hasil) > 20:
        mati("paling banyak 20 gambar rujukan per klip")
    return hasil


def badan(proyek, nama, model, detik, rasio, dialek):
    arahan = os.path.join(proyek, "klip", nama + ".txt")
    if not os.path.exists(arahan):
        mati("arahan tidak ada: " + arahan)
    teks = open(arahan, encoding="utf-8").read().strip()
    ref = rujukan(proyek, nama)
    if dialek == "meta":
        if not 4 <= detik <= 30:
            mati("dialek meta: durasi harus 4 sampai 30 detik")
        b = {"model": model, "prompt": teks, "duration": detik, "ratio": rasio}
        if ref:
            b["reference_images"] = ref
        return b
    # Perantara: bentuk dasar yang terbukti adalah model + prompt + seconds. Rasio dan gambar rujukan ditambahkan hanya kalau diminta;
    # keduanya teruji di perantara tempat skill ini dibuat (klip 21:9 1680x720 dengan satu gambar rujukan). Perantara lain bisa menolak.
    b = {"model": model, "prompt": teks, "seconds": str(detik)}
    if rasio != "16:9":
        b["ratio"], b["size"] = rasio, UKURAN[rasio]
    if ref:
        b["reference_images"] = ref
    if "@Image" in teks and not ref:
        mati("%s: arahan memakai @Image tapi klip/%s.ref tidak ada" % (nama, nama))
    return b


def kirim(proyek, nama, model, detik, rasio, dialek, kunci, basis, cat, coba):
    if nama in cat and not coba:
        print("%s: sudah dikirim (%s), tidak dikirim ulang" % (nama, cat[nama]["id"]))
        return
    b = badan(proyek, nama, model, detik, rasio, dialek)
    if coba:
        lihat = dict(b, prompt=b["prompt"][:70] + "...")
        if "reference_images" in lihat:
            lihat["reference_images"] = ["<gambar %d, %d huruf base64>" % (i + 1, len(r["image_url"])) for i, r in enumerate(b["reference_images"])]
        print("%s [dialek %s] TIDAK dikirim: %s" % (nama, dialek, json.dumps(lihat, ensure_ascii=False)))
        return
    job = panggil(basis + "/videos", kunci, b, 120)
    if not job.get("id"):
        mati("endpoint tidak memberi nomor pekerjaan: " + json.dumps(job)[:300])
    cat[nama] = {"id": job["id"], "model": model, "detik": detik, "rasio": rasio, "dialek": dialek, "waktu": time.strftime("%F %T")}
    catatan(proyek, cat)
    print("%s: terkirim %s" % (nama, job["id"]))


def tunggu(proyek, kunci, basis, cat, batas):
    akhir, sisa = time.time() + batas, [n for n in sorted(cat) if not os.path.exists(os.path.join(proyek, "klip", n + ".mp4")) and cat[n].get("status") != "gagal"]
    while sisa:
        for nama in list(sisa):
            ident = cat[nama]["id"]
            if not re.match(r"^[A-Za-z0-9_-]+$", ident):
                mati("nomor pekerjaan tidak wajar: " + ident)
            job = panggil(basis + "/videos/" + ident, kunci, batas=30)
            st = job.get("status")
            if st == "completed":
                out = os.path.join(proyek, "klip", nama + ".mp4")
                open(out + ".part", "wb").write(panggil(basis + "/videos/" + ident + "/content", kunci, batas=300, mentah=True))
                os.replace(out + ".part", out)
                biaya = (job.get("usage") or {}).get("cost")
                cat[nama].update(status="selesai", biaya=biaya)
                if biaya is None and cat[nama].get("dialek") == "meta":
                    cat[nama]["perkiraan"] = round(float(cat[nama].get("detik", 0)) * HARGA_META, 4)
                catatan(proyek, cat)
                sisa.remove(nama)
                print("%s: selesai -> %s (biaya %s)" % (nama, out, biaya if biaya is not None else "tidak dilaporkan, perkiraan %s" % cat[nama].get("perkiraan", "?")))
            elif st in ("failed", "cancelled", "expired"):
                galat = job.get("error") or job
                cat[nama].update(status="gagal", galat=json.dumps(galat)[:400])
                catatan(proyek, cat)
                sisa.remove(nama)
                pesan = "Arahan ditolak aturan konten: ubah isinya, jangan dikirim apa adanya." if isinstance(galat, dict) and galat.get("code") == "content_policy_violation" else "Betulkan arahannya."
                print("%s: GAGAL %s. %s Lalu hapus entri ini dari work/klip-id.json dan kirim lagi." % (nama, cat[nama]["galat"], pesan))
        if sisa and time.time() > akhir:
            mati("masih diproses: %s. Jalankan 'tunggu' lagi (gratis), jangan kirim ulang." % ", ".join(sisa), 3)
        if sisa:
            time.sleep(10)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("perintah", choices=["semua", "kirim", "tunggu", "biaya"])
    p.add_argument("proyek")
    p.add_argument("nama", nargs="?")
    p.add_argument("-m", "--model")
    p.add_argument("-s", "--detik", type=int, default=5)
    p.add_argument("-r", "--rasio", default="16:9", choices=RASIO)
    p.add_argument("--coba", action="store_true")
    p.add_argument("--batas-tunggu", type=int, default=560)
    a = p.parse_args()
    cat = catatan(a.proyek)
    if a.perintah == "biaya":
        b = [float(v["biaya"]) for v in cat.values() if v.get("biaya") is not None]
        k = [float(v["perkiraan"]) for v in cat.values() if v.get("biaya") is None and v.get("perkiraan") is not None]
        print("%d klip tercatat. Dilaporkan endpoint: %d klip, total %.4f. Perkiraan (tidak dilaporkan): %d klip, sekitar %.4f." % (len(cat), len(b), sum(b), len(k), sum(k)))
        return
    env, kunci, basis = lingkungan(a.proyek)
    dialek = (env.get("VIDEO_API") or "").lower() or ("meta" if "api.meta.ai" in basis else "openai")
    if dialek not in ("meta", "openai"):
        mati("VIDEO_API harus meta atau openai")
    model = a.model or env.get("OPENAI_VIDEO_MODEL") or ("muse-video-2.0" if dialek == "meta" else "mai/muse-video-2.0")
    if a.perintah == "kirim":
        if not a.nama:
            mati("kirim butuh nama klip, contoh: kirim <proyek> A")
        fd = os.path.join(a.proyek, "klip", "durasi.json")
        dk = json.load(open(fd, encoding="utf-8")).get(a.nama, a.detik) if os.path.exists(fd) else a.detik
        kirim(a.proyek, a.nama, model, int(dk), a.rasio, dialek, kunci, basis, cat, a.coba)
    # klip/durasi.json (opsional): {"A": 8, "B": 6} memberi panjang klip per nama; yang tidak disebut memakai -s
    fd = os.path.join(a.proyek, "klip", "durasi.json")
    durasi = json.load(open(fd, encoding="utf-8")) if os.path.exists(fd) else {}
    if a.perintah == "semua":
        for f in sorted(glob.glob(os.path.join(a.proyek, "klip", "*.txt"))):
            nama = os.path.basename(f)[:-4]
            if not os.path.exists(os.path.join(a.proyek, "klip", nama + ".mp4")):
                kirim(a.proyek, nama, model, int(durasi.get(nama, a.detik)), a.rasio, dialek, kunci, basis, cat, a.coba)
    if not a.coba:
        tunggu(a.proyek, kunci, basis, cat, a.batas_tunggu)


if __name__ == "__main__":
    main()
