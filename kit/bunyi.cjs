// bunyi.cjs - pustaka bunyi untuk musik film: gamelan Jawa (pelog dan slendro) dan lapisan film (dentum, gesek, braam), semua disintesis, tanpa sampel.
// Dipakai lewat kit/musik.cjs; partitur ada di <proyek>/musik.cjs dan hanya memanggil fungsi di bawah dengan waktu dalam detik.
//   const B = require('./bunyi.cjs')({ detik: 60, senyap: [[6.8, 7.0, .06]] }); B.gongAgeng(7, 1); B.selesai('music-raw.wav');
// Nada: hz(P, n, oktaf) untuk pelog (n = 1 2 3 4 5 6 7), hz(S, n, oktaf) untuk slendro (n = 1 2 3 5 6). Dasar 294 Hz = nada 1 oktaf 0.
const fs = require('fs');
module.exports = function buat(opsi = {}) {
const SR = 48000, DETIK = opsi.detik || 60, DUR = DETIK + .5, N = Math.round(SR * DUR), TAU = Math.PI * 2, SENYAP = opsi.senyap || [];
const L = new Float64Array(N), R = new Float64Array(N), SL = new Float64Array(N), SRV = new Float64Array(N);
let seed = 20261221; const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
function put(t0, len, fn, pan = 0, send = .2, gain = 1) { const a = Math.round(t0 * SR), n = Math.round(len * SR), gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4), fi = Math.round(.003 * SR), fo = Math.round(.02 * SR);
  for (let i = 0; i < n; i++) { const k = a + i; if (k < 0 || k >= N) continue; let v = fn(i / SR, i) * gain; if (i < fi) v *= i / fi; if (i > n - fo) v *= (n - i) / fo; L[k] += v * gl; R[k] += v * gr; SL[k] += v * gl * send; SRV[k] += v * gr * send; } }
// laras: pelog untuk istana, slendro untuk perang. Dasar 294 Hz = nada 1.
const PELOG = { 1: 0, 2: 120, 3: 270, 4: 540, 5: 670, 6: 785, 7: 950 }, SLENDRO = { 1: 0, 2: 240, 3: 480, 5: 720, 6: 960 };
const hz = (lar, n, okt = 0) => 294 * Math.pow(2, (lar[n] + 1200 * okt) / 1200);
// ---- instrumen
function gongAgeng(t0, vol) { const f = 46; put(t0, 10, t => { const om = 1 + .28 * Math.sin(TAU * 1.5 * t); return ((Math.sin(TAU * f * t) * om + .55 * Math.sin(TAU * f * 2.02 * t) * Math.exp(-t * .8) + .3 * Math.sin(TAU * f * 3.01 * t) * Math.exp(-t * 1.4) + .22 * Math.sin(TAU * f * 4.02 * t) * Math.exp(-t * 1.6) + .1 * Math.sin(TAU * f * 6.3 * t) * Math.exp(-t * 4)) * (1 - Math.exp(-t * 45)) * Math.exp(-t * .62)) * vol; }, 0, .35); }
function kempul(t0, lar, n, vol) { const f = hz(lar, n, -1); put(t0, 3.2, t => { const ff = f * (1 - .012 * (1 - Math.exp(-t * 3))); return (Math.sin(TAU * ff * t) * (1 + .12 * Math.sin(TAU * 3 * t)) + .4 * Math.sin(TAU * ff * 2.01 * t) * Math.exp(-t * 2.4) + .14 * Math.sin(TAU * ff * 3.2 * t) * Math.exp(-t * 5)) * Math.exp(-t * 1.5) * vol; }, -.25, .3); }
function kenong(t0, lar, n, vol) { const f = hz(lar, n, 1); put(t0, 2.4, t => (Math.sin(TAU * f * t) + .45 * Math.sin(TAU * f * 2.0 * t) * Math.exp(-t * 3) + .2 * Math.sin(TAU * f * 3.02 * t) * Math.exp(-t * 6) + .1 * Math.sin(TAU * f * 5.1 * t) * Math.exp(-t * 14)) * Math.exp(-t * 2.2) * vol, .3, .3); }
const kethuk = (t0, vol) => put(t0, .1, t => (Math.sin(TAU * 330 * t) + .5 * Math.sin(TAU * 500 * t)) * Math.exp(-t * 50) * vol, .15, .12);
function saron(t0, lar, n, okt, vol, pan = 0, luruh = 3.4) { const f = hz(lar, n, okt); put(t0, 1.5, t => (Math.sin(TAU * f * t) * Math.exp(-t * luruh) + .42 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 9) + .2 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 22) + .12 * (rnd() * 2 - 1) * Math.exp(-t * 140)) * vol, pan, .22); }
function bonang(t0, lar, n, okt, vol, pan = 0) { const f = hz(lar, n, okt); put(t0, 1.3, t => (Math.sin(TAU * f * t) + .32 * Math.sin(TAU * f * 2.0 * t) * Math.exp(-t * 6) + .16 * Math.sin(TAU * f * 3.01 * t) * Math.exp(-t * 12)) * Math.exp(-t * 4.2) * vol, pan, .26); }
function gender(t0, lar, n, okt, vol, pan = 0) { const f = hz(lar, n, okt); put(t0, 3.4, t => (Math.sin(TAU * f * t) * (1 + .1 * Math.sin(TAU * 4.2 * t)) + .12 * Math.sin(TAU * f * 4 * t) * Math.exp(-t * 9)) * (1 - Math.exp(-t * 180)) * Math.exp(-t * 1.25) * vol, pan, .42); }
function suling(t0, frasa, vol) { let t = t0; for (const [lar, n, okt, d] of frasa) { if (n) { const f = hz(lar, n, okt), ph = rnd() * 6; let lp = 0; put(t, d + .08, x => { const vib = 1 + .007 * Math.sin(TAU * 5.4 * x + ph) * Math.min(1, x / .25), naik = 1 - .02 * Math.exp(-x * 30), fr = f * vib * naik; lp += .25 * ((rnd() * 2 - 1) - lp); const env = Math.min(1, x / .07) * Math.min(1, (d + .08 - x) / .1); return (Math.sin(TAU * fr * x) + .22 * Math.sin(TAU * fr * 2 * x) + .08 * Math.sin(TAU * fr * 3 * x) + lp * .2) * env * vol; }, -.15, .5); } t += d; } }
const dong = (t0, vol) => put(t0, .34, t => (Math.sin(TAU * (92 * t - 55 * t * t)) + .3 * Math.sin(TAU * 185 * t) * Math.exp(-t * 30)) * Math.exp(-t * 11) * vol, 0, .14);
const tung = (t0, vol) => put(t0, .18, t => Math.sin(TAU * (150 * t - 90 * t * t)) * Math.exp(-t * 22) * vol, .12, .14);
const tak = (t0, vol, pan = -.25) => put(t0, .05, t => (Math.sin(TAU * 520 * t) + .5 * Math.sin(TAU * 1180 * t) + .4 * (rnd() * 2 - 1)) * Math.exp(-t * 90) * vol, pan, .12);
function bedug(t0, vol) { let lp = 0; put(t0, .9, t => { lp += .08 * ((rnd() * 2 - 1) - lp); return (Math.sin(TAU * (76 * t - 22 * t * t)) * Math.exp(-t * 5.5) + .5 * Math.sin(TAU * 152 * t) * Math.exp(-t * 16) + lp * 2.2 * Math.exp(-t * 26)) * vol; }, 0, .3); }
function hantam(t0, vol) { let lp = 0; put(t0, 2.2, t => { lp += .05 * ((rnd() * 2 - 1) - lp); return (Math.sin(TAU * (58 * t - 7 * t * t)) * Math.exp(-t * 2.4) + .5 * Math.sin(TAU * 116 * t) * Math.exp(-t * 5) + lp * 3 * Math.exp(-t * 7)) * vol; }, 0, .4); }
function naik(t0, len, vol) { let lp = 0, bp = 0; put(t0, len, t => { const k = t / len, a = .02 + .3 * k * k; lp += a * ((rnd() * 2 - 1) - lp); bp += .5 * (lp - bp); return (lp - bp * .6) * Math.pow(k, 2.4) * vol * 3 + Math.sin(TAU * (90 + 500 * k * k) * t) * Math.pow(k, 3) * vol * .25; }, 0, .3); }
function desir(t0, vol) { let lp = 0; put(t0 - .28, .6, t => { lp += .12 * ((rnd() * 2 - 1) - lp); return lp * Math.pow(Math.sin(Math.PI * t / .6), 2) * vol * 2.5; }, 0, .3); }
function dengung(t0, len, f, vol) { let lp = 0; put(t0, len, t => { lp += .01 * ((rnd() * 2 - 1) - lp); const env = Math.min(1, t / 1.2) * Math.min(1, (len - t) / 1.0); return (Math.sin(TAU * f * t) + .5 * Math.sin(TAU * f * 1.5 * t + Math.sin(t * .7)) + .35 * Math.sin(TAU * f * 2 * t) + .25 * Math.sin(TAU * f * 4.01 * t) * (.6 + .4 * Math.sin(t * 1.3)) + lp * 5) * env * vol; }, 0, .35); }
const P = PELOG, S = SLENDRO;
const gergaji = (f, t) => 2 * ((f * t) % 1) - 1;
function senar(t0, len, n, okt, vol, pan = 0, buka = .09) { const f = Array.isArray(n) ? hz(n[0], n[1], okt) : hz(P, n, okt), dt = [1, 1.004, .996, 1.009, .991], ph = dt.map(() => rnd()); let lp = 0, lp2 = 0; put(t0, len, t => { let x = 0; for (let i = 0; i < 5; i++) x += gergaji(f * dt[i], t + ph[i]); lp += buka * (x * .2 - lp); lp2 += buka * (lp - lp2); const env = Math.min(1, t / .9) * Math.min(1, (len - t) / .9); return lp2 * env * vol * (1 + .06 * Math.sin(TAU * 5 * t)); }, pan, .45); }
function braam(t0, n, okt, vol, len = 3.2) { const f = Array.isArray(n) ? hz(n[0], n[1], okt) : hz(P, n, okt); let lp = 0, lp2 = 0; put(t0, len, t => { const x = gergaji(f, t) + gergaji(f * 1.006, t + .3) + gergaji(f * .994, t + .7) + .7 * gergaji(f * 2.003, t + .1) + .5 * gergaji(f * 1.5, t + .5), a = .03 + .3 * Math.exp(-t * 2.2); lp += a * (x * .3 - lp); lp2 += a * (lp - lp2); const env = Math.min(1, t / .03) * Math.exp(-t * 1.15) * Math.min(1, (len - t) / .3); return (Math.tanh(lp2 * 3.2) * .8 + Math.sin(TAU * f * .5 * t) * .7) * env * vol; }, 0, .4); }
function petik(t0, n, okt, vol, pan = 0) { const f = Array.isArray(n) ? hz(n[0], n[1], okt) : hz(P, n, okt); let lp = 0; put(t0, .2, t => { const x = gergaji(f, t) + gergaji(f * 1.007, t + .4); lp += .2 * (x * .5 - lp); return lp * Math.exp(-t * 17) * vol; }, pan, .3); }
function angin(t0, len, vol) { let lp = 0, bp = 0; put(t0, len, t => { const x = rnd() * 2 - 1, a = .02 + .015 * Math.sin(t * .9); lp += a * (x - lp); bp += .002 * (lp - bp); return (lp - bp) * 7 * Math.min(1, t / 1.2) * Math.min(1, (len - t) / 1.2) * vol * (1 + .4 * Math.sin(t * 1.7)); }, 0, .3); }
function tembak(t0, vol, pan = 0) { let lp = 0, lp2 = 0; put(t0, .9, t => { const x = rnd() * 2 - 1; lp += .45 * (x - lp); lp2 += .04 * (x - lp2); return (lp * Math.exp(-t * 38) * 1.4 + lp2 * 5 * Math.exp(-t * 6) + Math.sin(TAU * (120 * t - 60 * t * t)) * Math.exp(-t * 14) * .6) * vol; }, pan, .45); }
const salvo = (t0, vol) => { for (let i = 0; i < 7; i++) tembak(t0 + i * .045 + rnd() * .03, vol * (.6 + rnd() * .5), -.7 + i * .23); };
const detak = (t0, vol) => { bedug(t0, vol); bedug(t0 + .27, vol * .7); };
// ---- Sunda: laras degung (D). Penomoran Sunda dari atas ke bawah: 1 da (tertinggi), 2 mi, 3 na, 4 ti, 5 la (terendah).
const DEGUNG = { 5: 200, 4: 315, 3: 500, 2: 910, 1: 1000 }, D = DEGUNG;
// kacapi: senar dipetik (Karplus-Strong). okt -1 = kacapi indung (rendah), 0 atau 1 = kacapi rincik (hiasan cepat)
function kacapi(t0, lar, n, okt, vol, pan = 0, len = 1.6) { const f = hz(lar, n, okt), PJ = Math.max(2, Math.round(SR / f)), d = new Float64Array(PJ); let lp = 0; for (let i = 0; i < PJ; i++) { const x = rnd() * 2 - 1; lp += .7 * (x - lp); d[i] = lp + (i < PJ * .12 ? .5 : 0); } let k = 0, prev = 0; put(t0, len, () => { const v = d[k], nx = (v * .62 + prev * .38) * .9965; prev = v; d[k] = nx; k = (k + 1) % PJ; return v * vol; }, pan, .3); }
// ngaras: sapuan semua senar kacapi dari rendah ke tinggi; arah -1 = dari tinggi ke rendah
function ngaras(t0, vol, arah = 1) { const urut = [5, 4, 3, 2, 1]; for (let i = 0; i < 15; i++) { const j = arah > 0 ? i : 14 - i; kacapi(t0 + i * .026, D, urut[j % 5], Math.floor(j / 5) - 1, vol * (.5 + j * .04), -.6 + j * .085, 2.4); } }
// sulingSunda: tiupan bernapas dengan ornamen (nada hias di awal, seret naik, getar yang datang terlambat, jatuh di ujung). frasa: [[laras, n, oktaf, lama, tril?], ..]; n 0 = diam
function sulingSunda(t0, frasa, vol) { let t = t0; frasa.forEach(([lar, n, okt, d, tril], idx) => { if (n) { const f = hz(lar, n, okt), ph = rnd() * 6; let b1 = 0, b2 = 0, fase = 0;
    put(t, d + .1, x => { const hias = idx > 0 && x < .055 ? 1.09 : 1, seret = 1 - .028 * Math.exp(-x * 26), getar = 1 + .0165 * Math.sin(TAU * (5.4 + .5 * Math.sin(x * 2 + ph)) * x) * Math.min(1, Math.max(0, (x - .16) / .2)), jatuh = x > d - .07 ? 1 - .03 * (x - (d - .07)) / .07 : 1, tr = tril && x > .1 && x < d - .12 && Math.sin(TAU * 11 * x) > 0 ? 1.12 : 1;
      fase += TAU * f * hias * seret * getar * jatuh * tr / SR; const napas = rnd() * 2 - 1; b1 += .22 * (napas - b1); b2 += .22 * (b1 - b2);
      const e = Math.min(1, x / .05) * Math.min(1, Math.max(0, (d + .1 - x) / .09)); return (Math.sin(fase) + .26 * Math.sin(2 * fase) + .1 * Math.sin(3 * fase) + (b1 - b2) * 1.5 * (1 + 2.2 * Math.exp(-x * 18))) * e * vol; }, -.12, .6); } t += d; }); }
// kendang Sunda: "dong" dengan nada naik
const dongSunda = (t0, vol) => put(t0, .34, t => (Math.sin(TAU * (62 * t + 46 * (t < .13 ? t * t / .26 : t - .065))) + .25 * Math.sin(TAU * 220 * t) * Math.exp(-t * 30)) * Math.exp(-t * 9) * vol, -.08, .14);
// lesung: alu kayu menumbuk lesung (tutunggulan)
const lesung = (t0, vol, pan = 0) => { let lp = 0; put(t0, .22, t => { lp += .3 * ((rnd() * 2 - 1) - lp); return (Math.sin(TAU * (190 * t - 120 * t * t)) * Math.exp(-t * 26) + .6 * Math.sin(TAU * 410 * t) * Math.exp(-t * 60) + lp * 1.2 * Math.exp(-t * 70)) * vol; }, pan, .35); };
// ---- Minang: talempong, saluang, rabab pasisia, gandang tambua dan tasa. Laras MINANG adalah pendekatan (laras talempong tradisi berbeda di tiap nagari).
const MINANG = { 1: 0, 2: 200, 3: 300, 4: 500, 5: 700, 6: 800, 7: 1000 }, M = MINANG;
// talempong: gong kecil perunggu dipukul kayu, terang dan pendek
function talempong(t0, lar, n, okt, vol, pan = 0) { const f = hz(lar, n, okt); put(t0, 1.1, t => (Math.sin(TAU * f * t) + .42 * Math.sin(TAU * f * 2.01 * t) * Math.exp(-t * 7) + .22 * Math.sin(TAU * f * 2.92 * t) * Math.exp(-t * 14) + .12 * Math.sin(TAU * f * 4.3 * t) * Math.exp(-t * 26)) * Math.exp(-t * 5.5) * vol, pan, .3); }
// urutan nada tersambung (untuk saluang dan rabab). frasa: [[laras, n, oktaf, lama, hias?], ..]; n 0 = diam
function jalur(frasa) { const nada = frasa.map(([lar, n, okt, d, hias]) => ({ f: n ? hz(lar, n, okt) : 0, d, hias })), mulai = []; let acc = 0; for (const x of nada) { mulai.push(acc); acc += x.d; } return { nada, mulai, tot: acc }; }
// saluang: suling bambu panjang yang sangat bernapas; nada disambung dengan seretan, getar lambat, jentikan (garitiak) di awal nada berhias
function saluang(t0, frasa, vol, pan = -.1) { const { nada, mulai, tot } = jalur(frasa), ph = rnd() * 6, kg = 1 - Math.exp(-1 / (SR * .035)); let fase = 0, b1 = 0, b2 = 0, i = 0, fNow = (nada.find(x => x.f) || { f: 294 }).f, g = 0;
  put(t0, tot + .3, x => { while (i < nada.length - 1 && x >= mulai[i + 1]) i++; const nd = nada[i], lx = x - mulai[i]; if (nd.f) fNow += (nd.f - fNow) * kg; g += ((nd.f ? 1 : 0) - g) * .0015;
    const hias = nd.hias && lx < .05 ? 1.122 : 1, getar = 1 + .013 * Math.sin(TAU * 4.6 * x + ph) * Math.min(1, lx / .35); fase += TAU * fNow * hias * getar / SR;
    const nz = rnd() * 2 - 1; b1 += .3 * (nz - b1); b2 += .08 * (b1 - b2);
    const e = Math.min(1, x / .12) * Math.min(1, Math.max(0, (tot + .3 - x) / .3)) * (.8 + .2 * Math.sin(Math.PI * Math.min(1, lx / nd.d)));
    return ((Math.sin(fase) + .18 * Math.sin(2 * fase) + .05 * Math.sin(3 * fase)) * .8 + (b1 - b2) * 2.4) * e * g * vol; }, pan, .65); }
// rabab pasisia: biola pesisir yang digesek, sengau, getar lebar, nada diseret
function rabab(t0, frasa, vol, pan = .15) { const { nada, mulai, tot } = jalur(frasa), ph = rnd() * 6, kg = 1 - Math.exp(-1 / (SR * .05)); let p1 = 0, p2 = 0, lp = 0, lp2 = 0, i = 0, fNow = (nada.find(x => x.f) || { f: 294 }).f, g = 0;
  put(t0, tot + .25, x => { while (i < nada.length - 1 && x >= mulai[i + 1]) i++; const nd = nada[i], lx = x - mulai[i]; if (nd.f) fNow += (nd.f - fNow) * kg; g += ((nd.f ? 1 : 0) - g) * .002;
    const getar = 1 + .019 * Math.sin(TAU * 5.6 * x + ph) * Math.min(1, lx / .25); p1 += fNow * getar / SR; p2 += fNow * getar * 2.004 / SR;
    const s = 2 * (p1 - Math.floor(p1 + .5)) + .3 * 2 * (p2 - Math.floor(p2 + .5)) + (rnd() * 2 - 1) * .05; lp += .22 * (s - lp); lp2 += .22 * (lp - lp2);
    const e = Math.min(1, x / .09) * Math.min(1, Math.max(0, (tot + .25 - x) / .22)) * (.72 + .28 * Math.min(1, lx / .09));
    return (lp2 * .85 + (lp - lp2) * .9) * e * g * vol; }, pan, .5); }
// gandang tambua (besar, dalam) dan tasa (kecil, nyaring); gulung = pukulan tasa beruntun
const tambua = (t0, vol) => { let lp = 0; put(t0, .8, t => { lp += .1 * ((rnd() * 2 - 1) - lp); return (Math.sin(TAU * (72 * t - 26 * t * t)) * Math.exp(-t * 6.5) + lp * 1.3 * Math.exp(-t * 34)) * vol; }, 0, .2); };
const tasa = (t0, vol, pan = .2) => { let lp = 0, hp = 0; put(t0, .16, t => { const x = rnd() * 2 - 1; lp += .5 * (x - lp); hp = x - lp; return (hp * .8 * Math.exp(-t * 46) + Math.sin(TAU * 430 * t) * .5 * Math.exp(-t * 38)) * vol; }, pan, .18); };
const gulung = (t0, len, vol, rapat = .0625) => { for (let t = 0, k = 0; t < len; t += rapat, k++) tasa(t0 + t, vol * (.45 + .55 * t / len) * (k % 4 === 0 ? 1.25 : 1), k % 2 ? .3 : .1); };
function gema(X, off) { const out = new Float64Array(N), CB = [1687, 1601, 2053, 2251].map(v => v + off), bf = CB.map(n => new Float64Array(n)), ix = [0, 0, 0, 0], lpf = [0, 0, 0, 0];
  const AP = [347 + off, 113 + off], ab = AP.map(n => new Float64Array(n)), ai = [0, 0];
  for (let i = 0; i < N; i++) { let s = 0; for (let c = 0; c < 4; c++) { const y = bf[c][ix[c]]; lpf[c] += .35 * (y - lpf[c]); bf[c][ix[c]] = X[i] + lpf[c] * .86; ix[c] = (ix[c] + 1) % CB[c]; s += y; } s *= .25;
    for (let a = 0; a < 2; a++) { const y = ab[a][ai[a]], v = s + y * .5; ab[a][ai[a]] = v; ai[a] = (ai[a] + 1) % AP[a]; s = y - v * .5; } out[i] = s; } return out; }
// selesai(berkas): gema ruang, senyap yang diminta, fade akhir, lalu tulis WAV 48 kHz stereo 16 bit
function selesai(berkas) { const GL = gema(SL, 0), GR = gema(SRV, 37), OL = new Float64Array(N), OR = new Float64Array(N); let puncak = 0;
  for (let i = 0; i < N; i++) { const t = i / SR; let g = 1; for (const [s0, s1, d] of SENYAP) { if (t > s0 && t < s1) g = Math.min(g, t < s0 + .05 ? 1 - (t - s0) / .05 * (1 - d) : t > s1 - .02 ? d + (t - (s1 - .02)) / .02 * (1 - d) : d); } if (t > DETIK - .7) g *= Math.max(0, 1 - (t - (DETIK - .7)) / .7);
    OL[i] = Math.tanh((L[i] + GL[i] * .8) * 1.1) * g; OR[i] = Math.tanh((R[i] + GR[i] * .8) * 1.1) * g; puncak = Math.max(puncak, Math.abs(OL[i]), Math.abs(OR[i])); }
  const n = SR * DETIK, buf = Buffer.alloc(44 + n * 4), k = .8 / (puncak || 1);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.round(OL[i] * k * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(OR[i] * k * 32767), 46 + i * 4); }
  fs.writeFileSync(berkas, buf); return puncak; }
return { put, hz, rnd, PELOG, SLENDRO, P, S, TAU, SR, gongAgeng, kempul, kenong, kethuk, saron, bonang, gender, suling, dong, tung, tak, bedug, hantam, naik, desir, dengung, senar, braam, petik, angin, tembak, salvo, detak, DEGUNG, D, kacapi, ngaras, sulingSunda, dongSunda, lesung, MINANG, M, talempong, saluang, rabab, tambua, tasa, gulung, selesai };
};
