// musik.cjs - partitur "SAMBERNYAWA". Dijalankan dengan: node kit/musik.cjs <proyek>
// Semua waktu dalam detik dan harus sama dengan potongan di film.json. Fungsi bunyi dijelaskan di panduan/musik.md.
module.exports = {
  senyap: [[12.12, 12.4, 0.05], [37.5, 39.0, 0.2]], // [mulai, akhir, sisa]: musik ditahan (hening sebelum hantaman)
  tulis(B) {
  const { put, hz, rnd, PELOG, SLENDRO, P, S, TAU, SR, gongAgeng, kempul, kenong, kethuk, saron, bonang, gender, suling, dong, tung, tak, bedug, hantam, naik, desir, dengung, senar, braam, petik, angin, tembak, salvo, detak } = B;

  // ===== BABAK 1 (0 - 18,4 d): sunyi, satu suling, kartu hitam
  angin(0, 6.2, .05); dengung(0, 12.1, 36.75, .03); gender(.25, P, 1, -1, .16);
  senar(1.0, 4.6, 1, -1, .1, -.3); senar(1.0, 4.6, 5, -1, .08, .3);
  suling(1.7, [[P, 6, 1, .7], [P, 5, 1, .5], [P, 3, 1, 1.0], [P, 0, 0, .3], [P, 2, 1, .4], [P, 3, 1, .6]], .085);
  hantam(5.2, .34); kempul(5.2, P, 1, .3); senar(5.2, 5.2, 6, -2, .14, 0); senar(5.2, 5.2, 3, -1, .07, .3);
  kenong(7.4, P, 3, .16); [[3, 7.6], [2, 8.3], [1, 9.0], [6, 9.6]].forEach(([n, t], i) => gender(t, P, n, n === 6 ? -1 : 0, .16, i % 2 ? .3 : -.3));
  hantam(10.2, .3); kempul(10.2, P, 5, .26); senar(10.2, 2.0, 1, -1, .1, -.2); senar(10.2, 2.0, 5, -1, .09, .2);
  bedug(12.4, 1.0); hantam(12.4, .75); braam(12.4, 1, -2, .34, 2.4); dengung(12.4, 6.2, 36.75, .05); // "KECUALI SATU ORANG."
  [14.4, 15.4, 16.4, 16.9].forEach((t, i) => detak(t, .3 + i * .06)); senar(14.4, 4.2, 1, -2, .16, 0); senar(15.4, 3.2, 5, -1, .09, .3, .12);
  braam(17.15, 1, -2, .6, 2.2); bedug(17.15, .8); naik(17.5, .9, .12); for (let i = 0, t = 17.7; t < 18.38; i++) { dong(t, .14 + i * .015); tak(t, .09 + i * .012); t += Math.max(.05, .13 - i * .012); }
  // ===== BABAK 2 (18,4 - 37,5 d): pengejaran. Ostinato 1/8 naik bertahap, braam di tiap potongan besar
  braam(18.4, 1, -2, .7); hantam(18.4, .6); braam(20.0, 1, -2, .85); gongAgeng(20.0, .7); hantam(20.0, .7);
  const OST = [1, 1, 5, 1, 6, 1, 5, 1, 1, 1, 5, 1, 2, 1, 6, 5];
  for (let i = 0, t = 18.4; t < 33.5 - 1e-6; i++, t += .25) { const tenang = t >= 27.5 && t < 29.5, k = clamp01((t - 18.4) / 15), v = (tenang ? .1 : .13 + .12 * k);
    petik(t, OST[i % 16], -1, v, i % 2 ? .35 : -.35); if (t >= 20) petik(t, OST[i % 16], 0, v * .55, i % 2 ? -.5 : .5);
    if (t >= 20 && !tenang && Math.abs((t * 2) % 1) < 1e-6) bedug(t, (.3 + .18 * k) * (Math.abs(t % 1) < 1e-6 ? 1 : .7));
    if (t >= 22.5 && !tenang) { tak(t + .125, .07 + .04 * k, i % 2 ? .3 : -.3); if (i % 2) tak(t, .1); } }
  function clamp01(x) { return Math.max(0, Math.min(1, x)); }
  const SAMPAK = [5, 5, 5, 5, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 6, 6, 6, 6];
  for (const [m0, m1, kuat] of [[22.5, 27.5, .85], [29.5, 33.5, 1.0]]) for (let i = 0, t = m0; t < m1 - 1e-6; i++, t += .25) { const n = SAMPAK[i % 20]; saron(t, P, n, -1, .26 * kuat, -.3, 4); saron(t, P, n, 0, .22 * kuat, .2, 5); saron(t + .125, P, n, 0, .14 * kuat, .35, 6); kenong(t, P, n, .1 * kuat); if (i % 2) kempul(t, P, n, .2 * kuat); if (i % 4 === 2) tung(t, .18); }
  [[22.5, .7], [25.0, .55], [26.5, .4], [29.5, .8], [31.5, .7], [32.5, .5]].forEach(([t, v]) => { braam(t, t > 31 ? 2 : 1, -2, v, 2.4); hantam(t, v * .8); });
  gongAgeng(22.5, .6); salvo(24.28, .3); salvo(31.55, .28); [24.0, 25.0, 26.5, 30.5, 32.0, 33.0].forEach(t => bedug(t, .7));
  braam(27.5, 6, -3, .75, 2.2); hantam(27.5, .6); senar(27.5, 2.2, 5, 0, .08, 0, .14); // "ENAM BELAS TAHUN"
  senar(29.5, 4.2, 1, 0, .07, -.3, .14); senar(31.5, 2.2, 5, 0, .08, .3, .16); naik(32.4, 1.1, .15);
  // serbuan gerak lambat: semua menipis, dentum berat makin rapat, naik sampai putus
  gongAgeng(33.5, .9); hantam(33.5, .95); braam(33.5, 1, -2, .8, 3.6); senar(33.5, 4.0, 5, 0, .12, -.3, .14); senar(33.5, 4.0, 1, 1, .09, .3, .16); senar(35.5, 2.0, 2, 1, .09, 0, .18); dengung(33.5, 4.0, 36.75, .06);
  [34.5, 35.5, 36.25, 36.75, 37.0, 37.2, 37.35].forEach((t, i) => { bedug(t, .5 + i * .07); hantam(t, .2 + i * .04); }); naik(35.3, 2.2, .24);
  // ===== HENING lalu JUDUL (37,5 - 41,2 d). Musik ditahan 0,2 kali, maka detak ditulis 5 kali lebih keras
  detak(37.95, 1.6); detak(38.6, 1.9);
  gongAgeng(39.0, 1.0); hantam(39.0, 1.0); braam(39.0, 1, -2, 1.0, 4.2); braam(39.0, 1, -3, .7, 4.2); saron(39.0, P, 1, -1, .36, -.3, 1.4); saron(39.0, P, 5, -1, .32, .3, 1.4); kenong(39.0, P, 1, .3); bonang(39.0, P, 1, 1, .2);
  // ===== BABAK 3 (41,2 - 60 d): tema agung, tumbuh sampai empat istana
  senar(41.0, 5.6, 1, -1, .13, -.3); senar(41.0, 5.6, 5, -1, .1, .3); senar(41.0, 5.6, 3, 0, .05, 0, .12);
  [[3, 41.5], [5, 42.3], [6, 43.1], [5, 43.9]].forEach(([n, t], i) => gender(t, P, n, 0, .2, i % 2 ? .3 : -.3));
  suling(41.7, [[P, 6, 1, .8], [P, 1, 2, .9], [P, 6, 1, .5], [P, 5, 1, .9]], .08);
  hantam(44.7, .4); kempul(44.7, P, 6, .3); senar(44.7, 2.0, 6, -2, .15, 0);
  senar(46.5, 3.2, 1, -1, .13, -.3); senar(46.5, 3.2, 5, -1, .1, .3); kempul(46.5, P, 1, .3);
  [3, 5, 6, 5, 3, 2].forEach((n, i) => { const t = 46.5 + i * .5, v = .2 + i * .02; saron(t, P, n, -1, v, -.3, 2.6); saron(t, P, n, 0, v * .6, .15); gender(t, P, n, 0, .12, .3); if (i % 2 === 0) kenong(t, P, n, .16); });
  bedug(48.4, .7); hantam(48.4, .3); // tangan menekan perjanjian
  braam(49.5, 1, -2, .4, 1.8); hantam(49.5, .35); senar(49.5, 1.7, 5, -1, .12, 0); senar(49.5, 1.7, 2, 0, .07, .3);
  gongAgeng(51.0, .9); hantam(51.0, .5); senar(51.0, 3.2, 1, -1, .15, -.3); senar(51.0, 3.2, 5, -1, .12, .3); senar(51.0, 3.2, 3, 0, .08, 0, .13); senar(52.0, 2.2, 1, 1, .05, 0, .16);
  [1, 2, 3, 5, 6, 5].forEach((n, i) => { const t = 51.0 + i * .5, v = .32 + i * .02; saron(t, P, n, -1, v, -.3, 2.6); saron(t, P, n, 0, v * .75, .15); saron(t, P, n, 1, .1, .5, 7); saron(t + .25, P, n, 1, .09, .5, 7); bonang(t + .125, P, n, 1, .11, -.5); bonang(t + .375, P, n, 1, .11, .55); gender(t, P, n, 0, .12, .3); if (i % 4 === 0) { dong(t, .32); kenong(t, P, n, .22); } else if (i % 4 === 2) { kempul(t, P, n, .28); tung(t, .2); } else kethuk(t, .1); tak(t + .25, .1); });
  // 1812: gelap sebentar
  braam(54.0, 6, -3, .8, 1.8); hantam(54.0, .7); for (let i = 0; i < 6; i++) { bedug(54.0 + i * .25, .5); tak(54.125 + i * .25, .12); } salvo(54.35, .26); salvo(55.0, .22);
  // empat istana: satu nada tiap istana, naik
  gongAgeng(55.5, .85); hantam(55.5, .5); senar(55.5, 2.9, 1, -1, .15, -.3); senar(55.5, 2.9, 5, -1, .12, .3);
  [[1, 55.5], [3, 55.75], [5, 56.0], [6, 56.6]].forEach(([n, t], i) => { saron(t, P, n, -1, .34, -.6 + i * .4, 2); saron(t, P, n, 0, .26, -.6 + i * .4); gender(t, P, n, 0, .18, -.6 + i * .4); kempul(t, P, n, .26); bonang(t, P, n, 1, .14); });
  hantam(57.0, .5); kenong(57.0, P, 1, .26); saron(57.0, P, 1, 0, .3, 0, 1.6); saron(57.0, P, 5, 0, .26, .3, 1.6); senar(57.0, 1.5, 1, 0, .09, 0, .16);
  gongAgeng(58.3, 1.0); hantam(58.3, .7); braam(58.3, 1, -2, .6, 2.2); kenong(58.3, P, 1, .3); saron(58.3, P, 1, -1, .36, -.3, 1.2); saron(58.3, P, 5, -1, .3, .3, 1.2); saron(58.3, P, 1, 0, .22, 0, 1.6); bonang(58.3, P, 1, 1, .18); gender(58.3, P, 5, 0, .16, .3);
  },
};
