# susun.py - menyusun film.json, campur.json dan work/jadwal.json untuk MALIN KUNDANG dari naskah.py.
#   python3 susun.py
# Adegan narasi (N): jeda depan + narasi + jeda belakang (diskala supaya total mendekati 300 detik).
# Adegan dialog (D): klip diputar dengan kecepatan asli, dipotong di sekitar ucapannya (work/ucap.json); suaranya masuk jalur "dialog".
# Adegan senyap (S): panjang tetap, musik saja.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from naskah import A

FPS, TARGET = 24, 300.0
JUDUL, KARTU, AKHIR = 4.0, 4.6, 4.4
DEPAN = 0.5
BELAKANG = {"tenang": 2.0, "hangat": 1.9, "riang": 1.4, "sedih": 2.5, "megah": 2.0, "tegang": 1.6, "badai": 1.3, "sunyi": 2.7, "gelap": 1.8}
SUASANA = {"H1": "badai", "H2": "gelap", "H3": "gelap",
  "A1": "tenang", "A2": "tenang", "A3": "hangat", "A4": "riang", "A5": "riang", "A6": "hangat", "A7": "hangat", "A8": "hangat", "A9": "sunyi", "A10": "sunyi", "A11": "sedih", "A12": "hangat",
  "B1": "megah", "B2": "sedih", "B3": "sedih", "B4": "sedih", "B5": "megah", "B6": "sedih", "B7": "sedih", "B8": "sedih",
  "C1": "megah", "C2": "megah", "C3": "hangat", "C4": "hangat", "C5": "tegang", "C6": "tegang", "C7": "megah",
  "D1": "riang", "D2": "riang", "D3": "hangat", "D4": "hangat", "D5": "tegang", "D6": "tegang", "D7": "tegang", "D8": "sedih", "D9": "tegang", "D10": "sedih", "D11": "gelap",
  "E1": "badai", "E2": "badai", "E3": "badai", "E4": "badai", "E5": "sunyi", "E6": "sunyi", "F1": "sunyi", "F2": "sedih", "F3": "sedih"}
SENYAP = {"A5": 3.2, "D2": 3.4, "D6": 4.2, "E1": 3.4, "E3": 3.6}
SUARA = 0.75                                # semua suara (narator, dialog, suasana) dikali ini, supaya musik lebih terasa
PRA, PASCA = 0.85, 1.2                       # ruang sebelum dan sesudah ucapan di adegan dialog (detik)
PASCA_KHUSUS = {"A10": 1.3, "B3": 1.6, "C5": 1.4, "D7": 1.2, "D8": 1.6, "D11": 1.9, "A7": 1.2}
PRA_KHUSUS = {"C5": 1.4, "D7": 1.0}
SUP = {"A1": ["PANTAI AIR MANIS", "Sumatera Barat"], "A2": ["MANDE RUBAYAH", "Seorang ibu, hidup dari laut"], "A4": ["MALIN", "Anak tunggalnya"],
       "B1": ["MALIN", "Bertahun-tahun kemudian"], "C1": ["NEGERI SEBERANG"], "C3": ["ISTRI MALIN", "Putri seorang terpandang"]}
BAB = {"A1", "B1", "C1", "D1", "E5", "F1"}                # muncul dari hitam
HANTAM = {"E3": (.3, .8), "D9": (.12, .5)}               # (kilat, guncang) di awal adegan
# potongan khusus hasil periksa rapat
PECAH = {"A3": [(0, 34, .26), (78, None, .74)]}          # tutup kepala ibu berubah warna di frame 36-70: bagian itu dilewati
RENTANG = {"E5": (0, 52)}                                 # lelaki bercaping masuk layar sesudah frame 62
UCAP_TANGAN = {"E4": (2.3, 3.6)}                          # jeritan Malin; suara badai membuat pengukuran otomatis meleset
PENUTUR = {"Mande Rubayah": "MANDE RUBAYAH", "Malin": "MALIN", "Malin kecil": "MALIN", "Istri Malin": "ISTRI MALIN", "Orang kampung": "ORANG KAMPUNG"}
load = lambda p, d: json.load(open(p)) if os.path.exists(p) else d
NAR, UCAP, GESER = load("work/narasi-dur.json", {}), load("work/ucap.json", {}), load("work/geser.json", {})
KERAS, BUANG = load("work/keras-klip.json", {}), set(load("work/buang-suara.json", []))
DUR = json.load(open("klip/durasi.json"))
r = lambda x: round(x * FPS) / FPS

def nframe(k):
    d = os.path.join("fr", k)
    n = len([x for x in os.listdir(d) if x.endswith(".jpg")]) if os.path.isdir(d) else 0
    return n or int(DUR.get(k, 5)) * FPS

def narlama(sid, teks):
    return NAR[sid]["lama"] if sid in NAR else round(len(teks) / 14 + 0.3, 2)   # tanpa rekaman: perkiraan 14 huruf per detik

# ---- rencana tiap adegan: daftar (klip, frame_awal, frame_akhir atau None, lama_detik atau None)
rencana, tetap, lentur = [], JUDUL + KARTU + AKHIR, 0.0
for sid, bab, jenis, siapa, ucapan, gambar in A:
    k = {"H1": "E4", "H3": "H2"}.get(sid, sid); n = nframe(k); mood = SUASANA[sid]
    x = {"sid": sid, "klip": k, "jenis": jenis, "mood": mood, "siapa": siapa, "ucapan": ucapan, "n": n}
    if jenis == "D":
        u = UCAP.get(k) or {}
        aw, ak = (u.get("awal"), u.get("akhir")) if u.get("awal") is not None else (1.0, n / FPS - 1.2)
        if k in UCAP_TANGAN: aw, ak = UCAP_TANGAN[k]
        if sid == "H1": g0, g1 = 40, 104                                                                        # kait: merangkak dan menjerit, sebelum ia mulai membatu
        elif sid == "E4": g0, g1 = 22, n - 1                                                                    # utuh sampai jadi batu
        else: g0, g1 = int(max(0, aw - PRA_KHUSUS.get(sid, PRA)) * FPS), int(min(n - 1, (ak + PASCA_KHUSUS.get(sid, PASCA)) * FPS))
        g0 = GESER.get(sid, g0)
        x.update(g0=g0, g1=g1, lama=(g1 - g0) / FPS, u0=aw, u1=ak); tetap += x["lama"]
    elif jenis == "S":
        g0 = GESER.get(sid, 6); x.update(g0=g0, g1=min(n - 1, g0 + int(SENYAP[sid] * FPS)), lama=SENYAP[sid]); tetap += x["lama"]
    else:
        nl = narlama(sid, ucapan)
        g0, g1 = RENTANG.get(sid, (GESER.get(sid, 4), n - 1))
        if sid == "H2": g1 = int(n * .5)
        if sid == "H3": g0 = int(n * .5)
        bagian = [(a, n - 1 if b is None else b, w) for a, b, w in PECAH.get(sid, [(g0, g1, 1)])]
        x.update(g0=bagian[0][0], g1=bagian[-1][1], bagian=bagian, nar=nl, pasca=BELAKANG[mood]); tetap += DEPAN + nl; lentur += BELAKANG[mood]
    rencana.append(x)
skala = max(0.75, min(1.6, (TARGET - tetap) / lentur))

potong, jadwal, narasi, dialog, suasana, hantam, teks, peringatan = [], [], [], [], [], [], [], []
t = 0.0
for x in rencana:
    sid, k, jenis = x["sid"], x["klip"], x["jenis"]
    if jenis == "N":
        maks = sum(b - a for a, b, w in x["bagian"]) / FPS / 0.55      # jangan lebih lambat dari 0,55
        x["lama"] = min(DEPAN + x["nar"] + x["pasca"] * skala, maks)
        if x["lama"] < DEPAN + x["nar"] + .5: peringatan.append("%s: klip terlalu pendek untuk narasinya (%.1f d, narasi %.1f d)" % (sid, x["lama"], x["nar"]))
    a0, a1 = r(t), r(t + x["lama"]); d = a1 - a0
    bagian = x.get("bagian") or [(x["g0"], x["g1"], 1)]; berat = sum(w for _, _, w in bagian); tc = a0
    for i, (g0, g1, w) in enumerate(bagian):
        tb = a1 if i == len(bagian) - 1 else r(tc + d * w / berat)
        laju = min(1.0, (g1 - g0) / ((tb - tc) * FPS))
        p = {"a": tc, "b": tb, "jenis": "klip", "klip": k, "geser": g0, "frame": x["n"]}
        if laju < .999: p["laju"] = round(laju, 3)
        if i == 0 and (sid == "H1" or sid in BAB): p["fi"] = 0.5
        if i == 0 and sid in SUP: p["sup"] = SUP[sid]; p["supA"] = 0.8
        potong.append(p)
        if jenis != "D": suasana.append((k, tc, tb, g0, laju))
        tc = tb
    if sid in HANTAM: hantam.append([a0, HANTAM[sid][0], HANTAM[sid][1]])
    j = {"id": sid, "a": a0, "b": a1, "suasana": x["mood"], "jenis": jenis}
    if jenis == "N":
        narasi.append(["audio/narasi/%s.wav" % sid, round(a0 + DEPAN, 3), SUARA]); j["nar"] = round(a0 + DEPAN, 3); j["nar_lama"] = x["nar"]
    elif jenis == "S": pass
    else:
        u0, u1 = a0 + x["u0"] - x["g0"] / FPS, a0 + x["u1"] - x["g0"] / FPS
        j["ucap"] = [round(u0, 3), round(u1, 3)]
        L = KERAS.get(k, -20); vol = max(0.6, min(3.0, 10 ** ((-17.5 - L) / 20))) * SUARA
        dialog.append([k, round(a0, 3), round(a1, 3), x["g0"], round(vol, 2)])
        kal = x["ucapan"]
        if len(kal) > 40:                                           # pecah jadi dua baris di spasi terdekat ke tengah
            tengah = len(kal) // 2; i = min((i for i, ch in enumerate(kal) if ch == " "), key=lambda i: abs(i - tengah)); kal = kal[:i] + "|" + kal[i + 1:]
        teks.append([round(max(a0 + .1, u0 - .15), 3), round(min(a1 - .05, u1 + .7), 3), "ucap", kal, PENUTUR[x["siapa"]]])
    jadwal.append(j); t = a1
    if sid == "H3":
        potong[-1]["fo"] = 0.35
        potong.append({"a": t, "b": r(t + JUDUL), "jenis": "judul", "teks": "MALIN KUNDANG", "kecil": "LEGENDA DARI PANTAI AIR MANIS"})
        hantam.append([t, .6, 1.0]); jadwal.append({"id": "JUDUL", "a": t, "b": r(t + JUDUL), "suasana": "judul", "jenis": "J"}); t = r(t + JUDUL)
for i, p in enumerate(potong[:-1]):
    if potong[i + 1].get("fi") and p["jenis"] == "klip" and "fo" not in p: p["fo"] = 0.4
potong[-1]["fo"] = 0.7
potong.append({"a": t, "b": r(t + KARTU), "jenis": "kartu", "baris": ["KAPAN TERAKHIR KAMU", "MENELEPON IBUMU?"]})
jadwal.append({"id": "KARTU", "a": t, "b": r(t + KARTU), "suasana": "akhir", "jenis": "J"}); t = r(t + KARTU)
TOTAL = r(t + AKHIR)
potong.append({"a": t, "b": TOTAL, "jenis": "akhir", "teks": "MALIN KUNDANG", "kecil": "Cerita rakyat Minangkabau, Sumatera Barat.", "tanda": "GAMBAR DAN VIDEO ADALAH ILUSTRASI AI"})
jadwal.append({"id": "AKHIR", "a": t, "b": TOTAL, "suasana": "akhir", "jenis": "J"})
for i in range(len(potong) - 1): assert abs(potong[i]["b"] - potong[i + 1]["a"]) < 1e-6, i

baris = lambda o: json.dumps(o, ensure_ascii=False)
film = {"judul": "MALIN KUNDANG", "fps": FPS, "detik": TOTAL, "tampilan": {"rasio": 2.39}, "hantam": sorted(hantam)}
out = "{\n" + "".join("  %s: %s,\n" % (json.dumps(k), baris(v)) for k, v in film.items()) + '  "teks": [\n' + ",\n".join("    " + baris(x) for x in teks) + '\n  ],\n  "potong": [\n' + ",\n".join("    " + baris(p) for p in potong) + "\n  ]\n}\n"
json.loads(out); open("film.json", "w").write(out)
json.dump(jadwal, open("work/jadwal.json", "w"), ensure_ascii=False, indent=0)
sua = []
for k, a0, b, g0, laju in suasana:
    L = KERAS.get(k)
    if L is None or k in BUANG or not os.path.exists(os.path.join("audio", "klip", k + ".wav")): continue
    vol = max(0.25, min(2.5, 10 ** ((-28 - L) / 20))) * SUARA
    b2 = min(b, a0 + (nframe(k) - g0) / FPS - 0.05)
    if b2 - a0 > 0.6: sua.append([k, round(a0, 3), round(b2, 3), g0, round(vol, 2)])
nar_ada = [x for x in narasi if os.path.exists(x[0])]
blok = lambda nama, isi: '  "%s": [\n' % nama + ",\n".join("    " + json.dumps(x) for x in isi) + "\n  ]"
c = '{\n  "target": -14,\n  "tunduk": {"ambang": 0.03, "rasio": 5},\n' + ",\n".join([blok("suasana", sua), blok("dialog", dialog), blok("narasi", nar_ada)]) + "\n}\n"
json.loads(c); open("campur.json", "w").write(c)
print("%d potongan, total %.1f d (%d:%02d); narasi %d (%d terekam), dialog %d, suara klip %d; skala jeda %.2f" % (len(potong), TOTAL, TOTAL // 60, TOTAL % 60, len(narasi), len(nar_ada), len(dialog), len(sua), skala))
print("gerak lambat di bawah 0,6: %d potongan" % sum(1 for p in potong if p.get("laju", 1) < .6))
for w in peringatan: print("PERINGATAN", w)
