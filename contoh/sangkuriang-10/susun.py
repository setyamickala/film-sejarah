# susun.py - menyusun film.json, campur.json dan work/jadwal.json dari adegan.py + panjang narasi sebenarnya.
#   python3 susun.py           -> menulis ketiganya dan mencetak ringkasan
# Waktu tiap adegan = jeda depan + panjang narasinya + jeda belakang; jeda belakang diskala supaya total tepat 600 detik.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from adegan import A

FPS, TOTAL = 24, 600.0
JUDUL, JUDUL_AKHIR, KARTU_AKHIR = 4.0, 3.6, 6.0
DEPAN = 0.6
BELAKANG = {"megah": 2.4, "sakral": 2.3, "sedih": 2.2, "cinta": 1.9, "tenang": 1.7, "gelap": 1.8, "riang": 1.5, "tegang": 1.5, "kerja": 1.2}
NAR = json.load(open("work/narasi-dur.json"))
TEKS = json.load(open("work/narasi-final.json"))

def nframe(k):
    d = os.path.join("fr", k)
    if os.path.isdir(d):
        n = len([x for x in os.listdir(d) if x.endswith(".jpg")])
        if n: return n
    dur = json.load(open("klip/durasi.json"))
    return int(dur.get(k, 5)) * FPS

# potongan khusus: adegan -> [(klip, frame_awal, frame_akhir, bagian)]. frame_akhir None = sampai habis.
KHUSUS = {
    "S15": [("A01", 0, 26, .3), ("A01", 54, None, .7)],      # rumah dari jauh, lalu ia menenun (melewati cacat "muncul tiba-tiba")
    "S17": [("K17", 0, .58, 1)], "S18": [("K17", .58, None, 1)],
    "S23": [("A01", 0, 26, .34), ("K24", 0, .45, .66)], "S24": [("K24", .45, None, 1)],
    "S59": [("B05", 10, None, 1)],
    "S60": [("A07", 62, 112, .45), ("A08", 0, 66, .55)],     # kilas balik: centong, lalu anak itu lari
    "S61": [("C01", 0, None, 1)],
    "S71": [("C05", 0, 84, 1)], "S72": [("C05", 84, None, 1)],
    "S75": [("C07", 20, None, 1)],
    "S74": [("K74", 0, 96, 1)],
    "S81": [("C10", 0, 38, 1)], "S83": [("C10", 23, None, 1)],
}
AWAL = {"A02": 14, "A03": 14, "A04": 8, "A05": 30, "A06": 0, "A07": 0, "A08": 0, "B01": 0, "B02": 0, "B03": 34, "B04": 20, "C02": 20, "C03": 0, "C04": 0, "C06": 0, "C08": 10, "C09": 0, "C11": 20}
GANTI = {"S58": "K58", "S76": "K76"}   # adegan yang akhirnya diberi klip sendiri
BAB = {"S06", "S12", "S23", "S42", "S50", "S66", "S90"}   # awal bab: muncul dari hitam
SUP = {"S04": ["TUMANG"], "S05": ["CELENG WAYUNGYANG"], "S12": ["DAYANG SUMBI"], "S27": ["SANGKURIANG"], "S46": ["SANG PERTAPA"],
       "S64": ["SUNGAI CITARUM"], "S70": ["BUKIT TUNGGUL", "dan Gunung Burangrang"], "S82": ["GUNUNG MANGLAYANG"], "S87": ["GUNUNG PUTRI"],
       "S89": ["UJUNG BERUNG"], "S90": ["BANDUNG", "Dahulu dasar sebuah danau"]}
GESER = json.load(open("work/geser.json")) if os.path.exists("work/geser.json") else {}   # koreksi tangan: {"S07": 12} atau {"K07": 12}
HANTAM = {"S03": (.15, .5), "S34": (.12, .4), "S59": (.2, .5), "S66": (.3, .6), "S82": (.25, .8), "S84": (.3, .7)}  # (kilat, guncang) di awal adegan

lama, post = {}, {}
for a in A:
    sid, mood = a[0], a[4]
    n = NAR.get(sid, {}).get("lama", 0)
    post[sid] = BELAKANG[mood]
    lama[sid] = n
tetap = JUDUL + JUDUL_AKHIR + KARTU_AKHIR + sum(DEPAN + lama[a[0]] for a in A if lama[a[0]]) + 2.6  # S72 tanpa narasi = 2,6 d
sisa = TOTAL - tetap
skala = sisa / sum(post[a[0]] for a in A if lama[a[0]])
assert 0.5 < skala < 1.6, ("jeda belakang perlu diskala terlalu jauh", skala)

potong, jadwal, narasi, suasana, hantam, peringatan = [], [], [], [], [], []
t = 0.0
def r(x): return round(x * FPS) / FPS
for a in A:
    sid, klip, mood = a[0], GANTI.get(a[0], a[2]), a[4]
    dur = (DEPAN + lama[sid] + post[sid] * skala) if lama[sid] else 2.6
    a0, a1 = r(t), r(t + dur)
    if sid == "S01": dur_fi = 1.6
    cuts = KHUSUS.get(sid) or [(klip, GESER.get(sid, GESER.get(klip, AWAL.get(klip, 4))), None, 1)]
    tot = sum(c[3] for c in cuts); tc = a0
    for i, (k, g0, g1, bag) in enumerate(cuts):
        n = nframe(k)
        g0 = int(g0 * n) if isinstance(g0, float) and g0 < 1 else int(g0)
        g1 = n - 1 if g1 is None else (int(g1 * n) if isinstance(g1, float) and g1 < 1 else int(g1))
        b = a1 if i == len(cuts) - 1 else r(tc + (a1 - a0) * bag / tot)
        d = b - tc
        laju = min(1.0, (g1 - g0) / (d * FPS))
        if laju < 0.5: peringatan.append("%s %s: laju %.2f (butuh %.1f d dari %d frame)" % (sid, k, laju, d, g1 - g0))
        p = {"a": tc, "b": b, "jenis": "klip", "klip": k, "geser": g0, "frame": n}
        if laju < 0.999: p["laju"] = round(laju, 3)
        if i == 0 and sid == "S01": p["fi"] = 1.6
        elif i == 0 and sid in BAB: p["fi"] = 0.5
        if i == 0 and sid in SUP: p["sup"] = SUP[sid]; p["supA"] = round(DEPAN + min(1.5, lama[sid] * .3), 2)
        potong.append(p)
        suasana.append((k, tc, b, g0, laju))
        tc = b
    if sid in HANTAM: hantam.append([a0, HANTAM[sid][0], HANTAM[sid][1]])
    if lama[sid]: narasi.append(["audio/narasi/%s.wav" % sid, round(a0 + DEPAN, 3)])
    jadwal.append({"id": sid, "a": a0, "b": a1, "suasana": mood, "nar": round(a0 + DEPAN, 3) if lama[sid] else None, "nar_lama": lama[sid], "teks": TEKS.get(sid, "")})
    t = a1
    if sid == "S05":   # judul sesudah prolog
        potong[-1]["fo"] = 0.4
        potong.append({"a": t, "b": r(t + JUDUL), "jenis": "judul", "teks": "SANGKURIANG", "kecil": "LEGENDA TANGKUBAN PERAHU"})
        hantam.append([t, 0.6, 1.0]); jadwal.append({"id": "JUDUL", "a": t, "b": r(t + JUDUL), "suasana": "judul", "nar": None, "nar_lama": 0, "teks": ""}); t = r(t + JUDUL)
# adegan sebelum awal bab meredup ke hitam
for i, p in enumerate(potong[:-1]):
    if potong[i + 1].get("fi") and p["jenis"] == "klip" and "fo" not in p: p["fo"] = 0.4
potong[-1]["fo"] = 0.6
potong.append({"a": t, "b": r(t + JUDUL_AKHIR), "jenis": "judul", "teks": "TANGKUBAN PERAHU", "kecil": "PERAHU YANG TERTELUNGKUP", "ukuran": 150})
hantam.append([t, 0.55, 0.9]); jadwal.append({"id": "JUDUL2", "a": t, "b": r(t + JUDUL_AKHIR), "suasana": "judul", "nar": None, "nar_lama": 0, "teks": ""}); t = r(t + JUDUL_AKHIR)
potong.append({"a": t, "b": TOTAL, "jenis": "akhir", "teks": "SANGKURIANG", "kecil": "Cerita rakyat Sunda dari Jawa Barat.", "tanda": "GAMBAR DAN VIDEO ADALAH ILUSTRASI AI"})
jadwal.append({"id": "AKHIR", "a": t, "b": TOTAL, "suasana": "akhir", "nar": None, "nar_lama": 0, "teks": ""})
assert abs(t + KARTU_AKHIR - TOTAL) < 0.3, ("total meleset", t + KARTU_AKHIR)
for i in range(len(potong) - 1): assert abs(potong[i]["b"] - potong[i + 1]["a"]) < 1e-6, i

baris = lambda o: json.dumps(o, ensure_ascii=False)
film = {"judul": "SANGKURIANG", "fps": FPS, "detik": TOTAL, "tampilan": {"rasio": 2.39}, "hantam": sorted(hantam)}
out = "{\n" + "".join("  %s: %s,\n" % (json.dumps(k), baris(v)) for k, v in film.items()) + '  "potong": [\n' + ",\n".join("    " + baris(p) for p in potong) + "\n  ]\n}\n"
json.loads(out); open("film.json", "w").write(out)
json.dump(jadwal, open("work/jadwal.json", "w"), ensure_ascii=False, indent=0)

# suara asli klip: keras diatur supaya tetap di bawah narator (sekitar -30 LUFS), kecuali yang ditandai tidak dipakai
keras = json.load(open("work/keras-klip.json")) if os.path.exists("work/keras-klip.json") else {}
buang = set(json.load(open("work/buang-suara.json"))) if os.path.exists("work/buang-suara.json") else set()
sua = []
for k, a0, b, g0, laju in suasana:
    L = keras.get(k)
    if L is None or k in buang or not os.path.exists(os.path.join("audio", "klip", k + ".wav")): continue
    vol = max(0.25, min(2.5, 10 ** ((-29 - L) / 20)))
    lama_asli = (nframe(k) - g0) / FPS
    b2 = min(b, a0 + lama_asli - 0.05)      # suara berjalan dengan kecepatan asli, jadi bisa habis lebih dulu pada gerak lambat
    if b2 - a0 > 0.6: sua.append([k, round(a0, 3), round(b2, 3), g0, round(vol, 2)])
c = '{\n  "target": -14,\n  "tunduk": {"ambang": 0.03, "rasio": 9},\n  "suasana": [\n' + ",\n".join("    " + json.dumps(x) for x in sua) + '\n  ],\n  "narasi": [\n' + ",\n".join("    " + json.dumps(x) for x in narasi) + "\n  ]\n}\n"
json.loads(c); open("campur.json", "w").write(c)
print("%d potongan, %d adegan, %d narasi, %d suara klip; skala jeda belakang %.2f" % (len(potong), len(A), len(narasi), len(sua), skala))
print("rata-rata panjang adegan %.1f d; gerak lambat di bawah 0,6: %d potongan" % ((TOTAL - JUDUL - JUDUL_AKHIR - KARTU_AKHIR) / len(A), sum(1 for p in potong if p.get("laju", 1) < .6)))
for w in peringatan: print("PERINGATAN", w)
