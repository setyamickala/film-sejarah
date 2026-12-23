// film.js - mesin film pendek sinematik berbasis data. Semua isi film datang dari film.json; file ini tidak diubah per proyek.
// render(f) menggambar satu frame dan merupakan fungsi murni dari f (tidak ada jam, tidak ada acak tanpa benih).
const W = 1920, H = 1080, TAU = Math.PI * 2;
const cv = document.getElementById('c'), c = cv.getContext('2d');
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), halus = k => { k = clamp(k); return k * k * (3 - 2 * k); }, keluar = k => 1 - Math.pow(1 - clamp(k), 3);
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const kanvas = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
const muat = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('gagal muat ' + src)); i.src = src; });
let CFG = null, BASE = '', FPS = 24, TOTAL = 1440, BAR = 138, T = {}, HR = {};
const SIMPAN = new Map(), TEX = {};
async function gambar(src) { if (!SIMPAN.has(src)) { if (SIMPAN.size > 8) SIMPAN.delete(SIMPAN.keys().next().value); SIMPAN.set(src, await muat(BASE + src)); } return SIMPAN.get(src); }
const TAMPILAN = { rasio: 2.39, zoom: [1.035, 1.065], kontras: 1.1, jenuh: 1.04, terang: .97, bloom: .2, vinyet: .5, butir: .12, getar: .8, kilat: .16 };
const HURUF = { serif: 'Baskerville, "Baskerville Old Face", "Libre Baskerville", Georgia, "Times New Roman", serif', angka: 'Didot, "Bodoni 72", "Playfair Display", Georgia, serif', rapat: '"DIN Condensed", "Avenir Next Condensed", "Oswald", "Arial Narrow", sans-serif' };
const KRIM = '#FFF8E7', EMAS = '#E9B872';
// satu baris teks; terlalu lebar dikecilkan otomatis sampai 86% lebar layar
function isi(teks, font, ukuran, x, y, a, jarak, warna = KRIM, berat = 600, rata = 'tengah') { if (a <= 0 || !teks) return; c.save(); const pasang = () => { c.font = `${berat} ${ukuran}px ${font}`; c.letterSpacing = jarak + 'px'; return c.measureText(teks).width - jarak; }; c.textBaseline = 'middle'; let w = pasang(); if (w > W * .86) { const k = W * .86 / w; ukuran *= k; jarak *= k; w = pasang(); }
  const x0 = rata === 'tengah' ? x - w / 2 : x; c.globalAlpha = a; c.fillStyle = warna; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = ukuran * .32; c.shadowOffsetY = ukuran * .04; c.fillText(teks, x0, y); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = ukuran * .9; c.fillText(teks, x0, y); c.restore(); }
function emas(y, ukuran) { const g = c.createLinearGradient(0, y - ukuran * .5, 0, y + ukuran * .5); g.addColorStop(0, '#FFF6DC'); g.addColorStop(.45, '#F1D08F'); g.addColorStop(.55, '#C9973F'); g.addColorStop(1, '#F6E2B4'); return g; }
function siapkan() {
  TEX.puff = kanvas(128, 128); { const x = TEX.puff.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,220,150,1)'); g.addColorStop(.3, 'rgba(255,150,60,.65)'); g.addColorStop(1, 'rgba(255,100,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  TEX.butir = []; for (let k = 0; k < 4; k++) { const t = kanvas(512, 512), x = t.getContext('2d'), im = x.createImageData(512, 512), rr = rng(100 + k); for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (rr() + rr() + rr() - 1.5) * 84; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); TEX.butir.push(t); }
  TEX.kecil = kanvas(480, 270);
}
function penuh(img, z = 1, ox = 0, oy = 0, a = 1) { const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * z, w = img.naturalWidth * s, h = img.naturalHeight * s; c.globalAlpha = a; c.drawImage(img, (W - w) / 2 + ox, (H - h) / 2 + oy, w, h); c.globalAlpha = 1; }
function bara(t, kuat, seed) { const r = rng(seed); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 80; i++) { const hidup = 2.4 + r() * 3.2, q = ((t / hidup) + r()) % 1, x = r() * W + Math.sin(t * (.55 + r()) + i) * 65 + q * (r() - .5) * 310, y = H * (1.04 - q * (1.08 + r() * .3)), uk = (2.8 + r() * 8) * (1 - q * .5), a = Math.sin(Math.PI * q) * (.32 + r() * .68) * kuat; if (a <= .01) continue; c.globalAlpha = a; c.drawImage(TEX.puff, x - uk, y - uk, uk * 2, uk * 2); } c.restore(); }
const bingkai = (k, n, maks) => `fr/${k}/${String(clamp(Math.round(n), 0, maks)).padStart(4, '0')}.jpg`;
const fileGambar = n => /\.(jpe?g|png|webp)$/i.test(n) ? n : `fr/${n}.jpg`;
const saring = () => `contrast(${T.kontras}) saturate(${T.jenuh}) brightness(${T.terang})`;
// teks kecil kiri bawah di atas adegan (nama, tempat, tahun)
function sup(s, tl, dur) { if (!s.sup) return; const m = s.supA ?? .4, a = Math.min(keluar((tl - m) / .5), clamp((dur - tl - .1) / .3)); if (a <= 0) return; const x = 150, y = H - BAR - 112, gs = (1 - keluar((tl - m) / .6)) * -24;
  c.save(); c.globalAlpha = a; c.fillStyle = EMAS; c.fillRect(x + gs, y - 42, 4, s.sup[1] ? 100 : 58); c.restore();
  isi(s.sup[0], HR.rapat, 60, x + 24 + gs, y - 12, a, 10, KRIM, 700, 'kiri'); if (s.sup[1]) isi(s.sup[1], HR.serif, 38, x + 25 + gs, y + 38, a * .95, 1.5, EMAS, 400, 'kiri'); }
// teks di atas adegan: [mulai, akhir, gaya, utama, kecil]. gaya: tahun, tahun2, judul, akhir, baris, tegas, nama, ucap (kalimat yang diucapkan tokoh, di bawah, dengan nama penutur). Tanda | memecah baris.
function teksAtas(t) { for (const [m, k, gaya, utama, kecil] of CFG.teks || []) { if (t < m || t > k) continue; const masuk = keluar((t - m) / .38), a = Math.min(masuk, clamp((k - t) / .22)), buka = 1 - masuk;
    if (gaya === 'tahun') isi(utama, HR.angka, 300, W / 2, H * .5, a, 26 + buka * 40, KRIM, 400);
    else if (gaya === 'tahun2') { isi(utama, HR.angka, 190, W / 2, H * .44, a * .96, 16 + buka * 30, KRIM, 400); isi(kecil, HR.serif, 74, W / 2, H * .64, Math.min(keluar((t - m - .55) / .3), clamp((k - t) / .22)), 22, EMAS, 600); }
    else if (gaya === 'judul') { isi(utama, HR.serif, 200, W / 2, H * .47, a, 44 + buka * 70, KRIM, 600); isi(kecil, HR.rapat, 42, W / 2, H * .625, a * clamp((t - m - .5) / .4), 12, EMAS, 700); }
    else if (gaya === 'akhir') { isi(utama, HR.serif, 150, W / 2, H * .46, a, 44 + buka * 70, KRIM, 600); isi(kecil, HR.serif, 46, W / 2, H * .625, a * clamp((t - m - .5) / .4), 2.5, KRIM, 400); }
    else if (gaya === 'ucap') { const baris = String(utama).split('|'), y1 = H - BAR - 72 - (baris.length - 1) * 70, g = c.createLinearGradient(0, y1 - 170, 0, H - BAR); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${.55 * a})`); c.fillStyle = g; c.fillRect(0, y1 - 170, W, H - BAR - y1 + 170);
      if (kecil) isi(kecil, HR.rapat, 32, W / 2, y1 - 68, a * .95, 8, EMAS, 700); baris.forEach((b, i) => isi(b, HR.serif, 62, W / 2, y1 + i * 70, a, 1.5, KRIM, 500)); }
    else { const baris = String(utama).split('|'), uk = gaya === 'tegas' ? 108 : gaya === 'nama' ? 90 : 66, jr = gaya === 'tegas' ? 22 : gaya === 'nama' ? 24 : 12, y0 = H * (gaya === 'baris' ? .665 : .62) - (baris.length - 1) * uk * .62;
      const yc = y0 + (baris.length - 1) * uk * .62 + (kecil ? 30 : 0), tg = 150 + baris.length * 70 + (kecil ? 50 : 0), g = c.createLinearGradient(0, yc - tg, 0, yc + tg); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, `rgba(0,0,0,${.46 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, yc - tg, W, tg * 2);
      baris.forEach((b, i) => isi(b, HR.serif, uk, W / 2, y0 + i * uk * 1.24, a, jr + buka * 16, KRIM, 600)); if (kecil) isi(kecil, HR.rapat, 42, W / 2, y0 + (baris.length - 1) * uk * 1.24 + uk * .5 + 46, a * clamp((t - m - .3) / .35), 10, EMAS, 700); } } }
async function render(f) {
  f = clamp(f, 0, TOTAL - 1); const t = f / FPS, P = CFG.potong, s = P.find(q => t >= q.a - 1e-6 && t < q.b - 1e-6) || P[P.length - 1], tl = t - s.a, dur = s.b - s.a, u = tl / dur;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  // hantaman: [detik, kilat, guncang]
  let gx = 0, gy = 0, kilat = 0; for (const [tk, kl = 0, gc = 0] of CFG.hantam || []) { const q = t - tk; if (q < 0 || q >= .5) continue; const k = gc * Math.exp(-q * 9); gx += Math.sin(q * 95) * 16 * k; gy += Math.cos(q * 81) * 11 * k; if (q < T.kilat) kilat = Math.max(kilat, kl * (1 - q / T.kilat)); }
  if (T.getar) { const wv = rng(f + 77); gx += (wv() - .5) * T.getar; gy += (wv() - .5) * T.getar; }
  c.save(); c.translate(gx, gy);
  const adegan = s.jenis === 'klip' || s.jenis === 'diam' || s.jenis === 'belah';
  if (s.jenis === 'klip') { const n = s.geser + (f - Math.round(s.a * FPS)) * (s.laju || 1), n0 = Math.floor(n), k = n - n0, z = lerp(T.zoom[0], T.zoom[1], u), maks = (s.frame || 120) - 1;
    c.filter = saring(); penuh(await gambar(bingkai(s.klip, n0, maks)), z); if (k > .02 && n0 < maks) penuh(await gambar(bingkai(s.klip, n0 + 1, maks)), z, 0, 0, k); c.filter = 'none'; }
  if (s.jenis === 'diam') { const z = s.z || [1.0, 1.07]; c.filter = saring(); penuh(await gambar(fileGambar(s.img)), lerp(z[0], z[1], halus(u)), (s.ox || 0) * W, lerp(-8, 8, u) + (s.oy || 0) * H); c.filter = 'none'; }
  if (s.jenis === 'belah') { const A = await gambar(fileGambar(s.kiri)), B = await gambar(fileGambar(s.kanan)), buka = keluar(tl / .5), celah = 5, oy = (s.oy || 0) * H; c.filter = saring();
    c.save(); c.beginPath(); c.rect(0, 0, W / 2 - celah, H); c.clip(); c.translate(-W / 4 - (1 - buka) * 60, oy); penuh(A, 1.06 + .04 * u); c.restore();
    c.save(); c.beginPath(); c.rect(W / 2 + celah, 0, W / 2, H); c.clip(); c.translate(W / 4 + (1 - buka) * 60, oy); penuh(B, 1.06 + .04 * u); c.restore();
    c.filter = 'none'; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(233,184,114,0)'); g.addColorStop(.5, 'rgba(255,236,190,1)'); g.addColorStop(1, 'rgba(233,184,114,0)'); c.fillStyle = g; const tg = H * buka; c.fillRect(W / 2 - 2, (H - tg) / 2, 4, tg); }
  if (adegan) {
    if (s.gelap) { c.fillStyle = `rgba(0,0,0,${s.gelap * clamp((tl - (s.gelapT || 0)) / .5)})`; c.fillRect(-40, -40, W + 80, H + 80); }
    if (s.sapu) { const x = lerp(-W * .3, W * 1.3, u), g = c.createLinearGradient(x - 380, 0, x + 380, 0); g.addColorStop(0, 'rgba(255,230,180,0)'); g.addColorStop(.5, 'rgba(255,230,180,.3)'); g.addColorStop(1, 'rgba(255,230,180,0)'); c.save(); c.globalCompositeOperation = 'color-dodge'; c.transform(1, 0, -.4, 1, 200, 0); c.fillStyle = g; c.fillRect(-W, 0, W * 3, H); c.restore(); }
    if (s.nyala) { const a = .1 + .05 * Math.sin(t * 11) + .03 * Math.sin(t * 27 + 1), g = c.createRadialGradient(W * .68, H * .5, 0, W * .68, H * .5, 900); g.addColorStop(0, `rgba(255,170,70,${a})`); g.addColorStop(1, 'rgba(255,170,70,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
    if (s.bara) bara(t, s.bara, 7);
    const fa = Math.max(s.fi ? 1 - halus(tl / s.fi) : 0, s.fo ? halus((tl - (dur - s.fo)) / s.fo) : 0); if (fa > 0) { c.fillStyle = `rgba(0,0,0,${fa})`; c.fillRect(-40, -40, W + 80, H + 80); } }
  if (s.jenis === 'kartu') { bara(t, .5, 11); const masuk = keluar(tl / .45), a = Math.min(masuk, clamp((dur - tl) / .3)), z = 1 + .035 * u;
    c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
    if (s.baris) { const uk = s.ukuran || 76, y0 = H / 2 - (s.baris.length - 1) * uk * .66 - (s.kecil ? 26 : 0); s.baris.forEach((b, i) => isi(b, HR.serif, uk, W / 2, y0 + i * uk * 1.32, a, 15 + (1 - masuk) * 22, s.emas ? emas(y0 + i * uk * 1.32, uk) : '#F4EEDF', 600));
      if (s.kecil) isi(s.kecil, HR.rapat, 48, W / 2, y0 + (s.baris.length - 1) * uk * 1.32 + uk * .5 + 52, a * clamp((tl - .35) / .4), 12, EMAS, 700); }
    else if (s.kecil) isi(s.kecil, HR.rapat, 64, W / 2, H / 2, a, 20 + (1 - masuk) * 14, EMAS, 700);
    c.restore(); }
  if (s.jenis === 'judul') { bara(t, 1.1, 5); const z = 1 + .9 * Math.pow(1 - clamp(tl / .22), 3) + .05 * (1 - u), a = clamp(tl / .06) * clamp((dur - tl) / .3);
    const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 900); g.addColorStop(0, `rgba(190,90,30,${.22 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H * .47); c.scale(z, z); c.translate(-W / 2, -H * .47); isi(s.teks, HR.serif, s.ukuran || 190, W / 2, H * .47, a, 30, emas(H * .47, s.ukuran || 190), 600); c.restore();
    const a2 = clamp((tl - .55) / .4) * clamp((dur - tl) / .3); if (a2 > 0 && s.kecil) { c.save(); c.globalAlpha = a2 * .9; c.fillStyle = EMAS; const lw = 320 * keluar((tl - .55) / .6); c.fillRect(W / 2 - lw, H * .47 + 118, lw * 2, 2); c.restore(); isi(s.kecil, HR.rapat, 44, W / 2, H * .47 + 168, a2, 16, '#F4EEDF', 700); } }
  if (s.jenis === 'panel') { const n = s.panel.length, lb = W / n; for (let i = 0; i < n; i++) { const [img, nama, th, mulai = 0] = s.panel[i], q = tl - mulai; if (q < 0) continue; const buka = keluar(q / .45), x = i * lb, im = await gambar(fileGambar(img));
      c.save(); c.beginPath(); c.rect(x + 3, 0, lb - 6, H); c.clip(); c.filter = saring(); const sc = H / im.naturalHeight * (.8 + .03 * u), w = im.naturalWidth * sc, h = im.naturalHeight * sc; c.globalAlpha = buka; c.drawImage(im, x + lb / 2 - w / 2, (H - h) / 2 + (1 - buka) * 40, w, h); c.filter = 'none'; c.globalAlpha = 1;
      const gr = c.createLinearGradient(0, H * .55, 0, H - BAR); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.82)'); c.fillStyle = gr; c.fillRect(x, H * .55, lb, H * .45);
      if (q < .25 && mulai > 0) { c.fillStyle = `rgba(255,236,200,${.55 * (1 - q / .25)})`; c.fillRect(x, 0, lb, H); } c.restore();
      isi(nama, HR.rapat, 44, x + lb / 2, H - BAR - 104, buka, 8, KRIM, 700); isi(th, HR.serif, 40, x + lb / 2, H - BAR - 54, buka, 6, EMAS, 600); }
    const m = s.teksMulai ?? 1.5, a = Math.min(keluar((tl - m) / .4), clamp((dur - tl) / .2)); if (a > 0 && s.teks) { c.fillStyle = `rgba(0,0,0,${.5 * a})`; c.fillRect(0, H * .34, W, H * .2); isi(s.teks, HR.serif, 82, W / 2, H * .44, a, 16, emas(H * .44, 82), 600); } }
  if (s.jenis === 'akhir') { bara(t, .6, 9); const a = keluar(tl / .4) * clamp((dur - tl - .1) / .5); isi(s.teks, HR.serif, 96, W / 2, H * .44, a, 26, emas(H * .44, 96), 600); isi(s.kecil, HR.serif, 40, W / 2, H * .55, a * clamp((tl - .3) / .4), 2, '#F4EEDF', 400); isi(s.tanda, HR.rapat, 30, W / 2, H * .64, a * clamp((tl - .5) / .4) * .85, 12, EMAS, 700); }
  c.restore();
  for (const [r0, kuat, lama = .5] of CFG.redup || []) if (t > r0) { c.fillStyle = `rgba(0,0,0,${kuat * halus((t - r0) / lama)})`; c.fillRect(0, 0, W, H); } // gambar meredup supaya teks penutup terbaca
  for (const [h0, h1] of CFG.hitam || []) if (t > h0 && t < h1) { c.fillStyle = `rgba(0,0,0,${(t - h0) / (h1 - h0)})`; c.fillRect(0, 0, W, H); }    // gelap sesaat sebelum hantaman
  if (kilat > 0) { c.fillStyle = `rgba(255,236,208,${kilat})`; c.fillRect(0, 0, W, H); }
  // bloom, vinyet, butir film
  const kx = TEX.kecil.getContext('2d'); kx.filter = 'brightness(.6) contrast(2.2) blur(7px)'; kx.drawImage(cv, 0, 0, 480, 270); kx.filter = 'none'; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = T.bloom; c.drawImage(TEX.kecil, 0, 0, W, H); c.restore();
  const v = c.createRadialGradient(W / 2, H / 2, H * .47, W / 2, H / 2, H * 1.06); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${T.vinyet})`); c.fillStyle = v; c.fillRect(0, 0, W, H);
  const rr = rng(f + 1), tile = TEX.butir[f % 4], ox = -(rr() * 512) | 0, oy = -(rr() * 512) | 0; c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = T.butir; for (let y = oy; y < H; y += 512) for (let x = ox; x < W; x += 512) c.drawImage(tile, x, y); c.restore();
  if (adegan) sup(s, tl, dur);
  if (s.jenis === 'belah' && s.label && tl > .7) { const a = clamp((tl - .7) / .4), [l1, r1, l2, r2] = s.label, y1 = l2 ? .815 : .85; isi(l1, HR.rapat, 46, W / 4, H * y1, a, 10, EMAS, 700); isi(r1, HR.rapat, 46, W * 3 / 4, H * y1, a, 10, EMAS, 700); if (l2) { isi(l2, HR.serif, 36, W / 4, H * .865, a, 2, KRIM, 400); isi(r2, HR.serif, 36, W * 3 / 4, H * .865, a, 2, KRIM, 400); } }
  teksAtas(t);
  if (CFG.tutup != null && t > CFG.tutup) { c.fillStyle = `rgba(0,0,0,${clamp((t - CFG.tutup) / Math.max(.05, TOTAL / FPS - CFG.tutup - .05))})`; c.fillRect(0, 0, W, H); }
  c.fillStyle = '#000'; c.fillRect(0, 0, W, BAR); c.fillRect(0, H - BAR, W, BAR);
  return { shot: s.klip || s.img || s.jenis, t };
}
// periksa film.json sebelum render: potongan nyambung, kunci wajib ada
function periksa(cfg) { const salah = [], P = cfg.potong || []; if (!P.length) salah.push('potong kosong'); P.forEach((s, i) => { if (!(s.b > s.a)) salah.push(`potong ${i}: b harus lebih besar dari a`); if (i && Math.abs(s.a - P[i - 1].b) > 1e-6) salah.push(`potong ${i}: mulai ${s.a} tidak nyambung dengan akhir ${P[i - 1].b}`);
    const perlu = { klip: ['klip', 'geser'], diam: ['img'], belah: ['kiri', 'kanan'], kartu: [], judul: ['teks'], panel: ['panel'], akhir: ['teks'] }[s.jenis]; if (!perlu) salah.push(`potong ${i}: jenis "${s.jenis}" tidak dikenal`); else for (const k of perlu) if (s[k] == null) salah.push(`potong ${i} (${s.jenis}): kunci "${k}" belum diisi`);
    if (s.jenis === 'klip') { const akhir = s.geser + (s.b - s.a) * (cfg.fps || 24) * (s.laju || 1); if (akhir > (s.frame || 120) + .5) salah.push(`potong ${i}: klip ${s.klip} habis (butuh sampai frame ${Math.round(akhir)}, klip hanya ${s.frame || 120})`); } });
  if (P.length && P[0].a !== 0) salah.push('potong pertama harus mulai di 0'); if (P.length && Math.abs(P[P.length - 1].b - cfg.detik) > 1e-6) salah.push(`potong terakhir berakhir di ${P[P.length - 1].b}, seharusnya ${cfg.detik}`);
  for (const x of cfg.teks || []) if (!(x[1] > x[0]) || !x[2] || !x[3]) salah.push('teks: butuh [mulai, akhir, gaya, utama]: ' + JSON.stringify(x)); return salah; }
async function mulai(cfg, base) { CFG = cfg; BASE = base || ''; FPS = cfg.fps || 24; cfg.detik = cfg.detik || 60; TOTAL = Math.round(cfg.detik * FPS); T = Object.assign({}, TAMPILAN, cfg.tampilan || {}); HR = Object.assign({}, HURUF, cfg.huruf || {}); BAR = Math.max(0, Math.round((H - W / T.rasio) / 2)); const salah = periksa(cfg); siapkan(); await document.fonts.ready; return { total: TOTAL, fps: FPS, salah, potong: cfg.potong.map(s => [s.a, s.b, s.jenis, s.klip || s.img || '']) }; }
