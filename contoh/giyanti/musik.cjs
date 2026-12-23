// musik.cjs - partitur "GIYANTI 1755". Dijalankan dengan: node kit/musik.cjs <proyek>
// Semua waktu dalam detik dan harus sama dengan potongan di film.json. Fungsi bunyi dijelaskan di panduan/musik.md.
module.exports = {
  senyap: [[6.8, 7.0, 0.06]], // [mulai, akhir, sisa]: musik ditahan (hening sebelum hantaman)
  tulis(B) {
  const { put, hz, rnd, PELOG, SLENDRO, P, S, TAU, SR, gongAgeng, kempul, kenong, kethuk, saron, bonang, gender, suling, dong, tung, tak, bedug, hantam, naik, desir, dengung, senar, braam, petik, angin, tembak, salvo, detak } = B;

  // ===== 0 - 2,5 d  kain batik robek (suara dari klip), satu gong
  dengung(0, 7.0, 49, .05); gongAgeng(.58, .5); hantam(.58, .3); bedug(1.6, .26); bedug(2.1, .3);
  // ===== 2,5 - 7 d  satu kerajaan: agung dan tenang, lalu pecah
  [6, 5, 3, 2, 3, 5].forEach((n, i) => { const t = 2.5 + i * .5; saron(t, P, n, -1, .26, -.3, 2.6); saron(t, P, n, 0, .18, .15); saron(t, P, n, 1, .07, .5, 7); saron(t + .25, P, n, 1, .06, .5, 7); bonang(t + .125, P, n, 1, .08, -.5); bonang(t + .375, P, n, 1, .08, .5); gender(t, P, n, 0, .1, .3); if (i % 2 === 0) { dong(t, .22); kenong(t, P, n, .16); } else kempul(t, P, n, .2); tak(t + .25, .07); });
  kempul(2.5, P, 6, .3);
  bedug(5.5, .85); hantam(5.5, .55); kempul(5.5, S, 2, .5); saron(5.5, P, 3, -1, .3, -.9, 1.4); saron(5.5, P, 4, -1, .3, .9, 1.4); // "LALU PECAH."
  naik(5.6, 1.22, .16); for (let i = 0, t = 5.95; t < 6.8; i++) { tak(t, .1 + i * .012); dong(t, .12 + i * .012); t += Math.max(.05, .16 - i * .012); }
  // ===== 7 - 10,5 d  judul
  gongAgeng(7.0, 1.0); hantam(7.0, .8); kenong(7.0, P, 1, .3); saron(7.0, P, 1, -1, .34, -.3, 1.6); saron(7.0, P, 5, -1, .3, .3, 1.6); bonang(7.0, P, 1, 1, .2);
  [[5, 7.9], [3, 8.5], [2, 9.1], [1, 9.7]].forEach(([n, t], i) => { gender(t, P, n, 0, .22, i % 2 ? .3 : -.3); bonang(t + .3, P, n, 1, .08, .2); });
  suling(8.1, [[P, 6, 1, .5], [P, 5, 1, .4], [P, 3, 1, .7], [P, 0, 0, .1], [P, 2, 1, .6]], .075);
  // ===== 10,5 - 17 d  pindah ibu kota, lalu janji
  dengung(10.3, 6.9, 73.5, .02);
  [2, 3, 5, 3, 2, 1, 2, 3, 5, 6, 5, 3, 2].forEach((n, i) => { const t = 10.5 + i * .5, k = i / 12, v = .18 + .12 * k; saron(t, P, n, -1, v, -.25, 2.6); gender(t + .25, P, n, 0, .11, .35); saron(t, P, n, 1, .06, .45, 6); saron(t + .25, P, n, 1, .05, .45, 6); if (i % 4 === 0) dong(t, .2); if (i % 2 === 1) tak(t + .25, .06); if (i % 4 === 3) kethuk(t, .08); if (i % 4 === 2) kempul(t, P, n, .16); });
  desir(10.5, .05); kempul(10.5, P, 6, .3); desir(14, .06); kenong(14, P, 2, .22); kempul(14, P, 2, .3);
  suling(11.0, [[P, 3, 1, .7], [P, 5, 1, .5], [P, 6, 1, 1.0], [P, 0, 0, .4], [P, 5, 1, .4], [P, 3, 1, .4], [P, 2, 1, .9], [P, 0, 0, .5], [P, 3, 1, .5], [P, 2, 1, .5], [P, 1, 1, .9]], .07);
  // ===== 17 - 20,5 d  janji dibatalkan: gelap
  dengung(17.0, 3.7, 46, .05); desir(17, .06); bedug(17.3, .7); hantam(17.3, .45); kempul(17.3, P, 1, .4);
  saron(18.9, P, 4, -1, .2, 0, 1.3); gender(18.9, P, 4, -1, .14, -.2); saron(19.6, P, 3, -1, .2, 0, 1.3);
  naik(19.5, 1.0, .14); for (let i = 0, t = 19.8; t < 20.48; i++) { dong(t, .14 + i * .015); tak(t, .09 + i * .012); t += Math.max(.05, .13 - i * .012); }
  // ===== 20,5 - 27,5 d  perang: sampak slendro
  gongAgeng(20.5, .9); hantam(20.5, .8); gongAgeng(24.0, .75); hantam(24.0, .6);
  [2, 2, 2, 2, 3, 3, 3, 3, 1, 1, 1, 1, 6, 6, 6, 6, 5, 5, 5, 5, 3, 3, 3, 3, 2, 2, 2, 2].forEach((n, i) => { const t = 20.5 + i * .25; saron(t, S, n, -1, .32, -.3, 4); saron(t, S, n, 0, .28, .2, 5); saron(t + .125, S, n, 0, .18, .35, 6); saron(t, S, n, 1, .09, .5, 8); saron(t + .125, S, n, 1, .09, .5, 8); kenong(t, S, n, .13); if (i % 2 === 1) kempul(t, S, n === 3 ? 6 : n, .24); bedug(t, i % 4 === 0 ? .46 : .24); tak(t + .0625, .08); tak(t + .125, .11, .3); tak(t + .1875, .08); if (i % 4 === 2) tung(t, .2); });
  salvo(24.45, .3); salvo(25.7, .26); salvo(26.75, .3);
  // ===== 27,5 - 36 d  raja sekarat, VOC melantik raja, perang tak selesai: ratapan
  gongAgeng(27.5, .4); hantam(27.5, .25); dengung(27.5, 8.7, 46, .032);
  [[6, 28.4], [5, 29.2], [3, 30.0], [2, 30.8]].forEach(([n, t]) => { saron(t, P, n, -1, .15, 0, 1.3); gender(t, P, n, -1, .11, -.2); });
  kempul(31.0, P, 1, .26); desir(31, .04); [1, 2, 4, 2].forEach((n, i) => gender(31.4 + i * .5, P, n, 0, .15, i % 2 ? .35 : -.35));
  suling(28.6, [[P, 6, 1, .8], [P, 5, 1, .5], [P, 4, 1, .9]], .07);
  bedug(33.5, .3); desir(33.5, .04); suling(33.9, [[P, 3, 1, .6], [P, 2, 1, .5], [P, 1, 1, .9]], .075); saron(34.4, P, 2, -1, .14, 0, 1.3); saron(35.2, P, 1, -1, .14, 0, 1.3);
  // ===== 36 - 39,5 d  Giyanti: tegang
  dengung(35.8, 7.4, 55, .04); kempul(36.3, P, 5, .4); kenong(36.3, P, 5, .24); hantam(36.3, .35);
  for (let i = 0; i < 6; i++) { const t = 36.5 + i * .5; bedug(t, .24 + i * .03); saron(t, P, [5, 6, 5, 3, 5, 6][i], -1, .15 + i * .015, -.2, 3); kethuk(t + .25, .08); }
  // ===== 39,5 - 43 d  tanda tangan: hening, detak
  for (let i = 0; i < 7; i++) { const t = 39.5 + i * .5; kethuk(t, .1); kethuk(t + .25, .06); if (i % 2 === 0) gender(t, P, [1, 2, 3, 5][i / 2], 0, .15, i % 4 ? .3 : -.3); }
  naik(42.0, .98, .15);
  // ===== 43 - 46,5 d  dibelah dua: gong, lalu dua suara di kiri dan kanan
  gongAgeng(43.0, 1.0); hantam(43.0, .8);
  [3, 2, 3, 5, 3, 2, 3].forEach((n, i) => { saron(43.0 + i * .5, P, n, -1, .3, -.95, 2.2); saron(43.0 + i * .5, P, n, 0, .14, -.8); });
  [6, 5, 6, 7, 6, 5, 6].forEach((n, i) => { saron(43.25 + i * .5, P, n, -1, .3, .95, 2.2); saron(43.25 + i * .5, P, n, 0, .14, .8); });
  kenong(44.5, P, 3, .18); kenong(45.5, P, 6, .18);
  // ===== 46,5 - 50 d  Yogyakarta berdiri: naik, penuh harap
  kempul(46.5, P, 1, .34); desir(46.5, .05);
  [1, 2, 3, 5, 6, 5, 6].forEach((n, i) => { const t = 46.5 + i * .5, v = .22 + i * .025; saron(t, P, n, -1, v, -.3, 2.6); saron(t, P, n, 0, v * .7, .15); saron(t, P, n, 1, .08, .5, 7); saron(t + .25, P, n, 1, .07, .5, 7); bonang(t + .125, P, n, 1, .09, -.5); bonang(t + .375, P, n, 1, .09, .5); gender(t, P, n, 0, .1, .3); if (i % 4 === 0) dong(t, .26); else if (i % 4 === 2) { kempul(t, P, n, .22); tung(t, .18); } else kethuk(t, .09); tak(t + .25, .08); });
  suling(46.9, [[P, 5, 1, .5], [P, 6, 1, .5], [P, 1, 2, 1.0], [P, 6, 1, .9]], .07);
  // ===== 50 - 53,5 d  blangkon: ringan
  gongAgeng(50.0, .5); desir(50, .05);
  [3, 5, 6, 5, 3, 2, 1].forEach((n, i) => { const t = 50.0 + i * .5; saron(t, P, n, -1, .18, -.25, 3); bonang(t, P, n, 1, .12, -.5); bonang(t + .125, P, n, 0, .09, .5); bonang(t + .25, P, n, 1, .12, -.5); bonang(t + .375, P, n, 0, .09, .5); kethuk(t + .25, .1); if (i % 2 === 0) tung(t, .14); });
  naik(52.8, .7, .08);
  // ===== 53,5 - 60 d  penutup: megah, lalu gong terakhir
  gongAgeng(53.5, .95); hantam(53.5, .6);
  const B10 = [3, 5, 6, 5, 3, 2, 1, 2, 3, 5];
  B10.forEach((n, i) => { const t = 53.5 + i * .5, v = .36 + i * .016; saron(t, P, n, -1, v, -.3, 2.6); saron(t, P, n, 0, v * .75, .15); saron(t, P, n, 1, .11, .5, 7); saron(t + .25, P, n, 1, .1, .5, 7); bonang(t + .125, P, n, 1, .12, -.5); bonang(t + .375, P, B10[(i + 1) % 10], 1, .12, .55); gender(t, P, n, 0, .12, .3);
    if (i % 4 === 0) { dong(t, .34); kenong(t, P, n, .24); } else if (i % 4 === 2) { kempul(t, P, n, .3); tung(t, .22); } else kethuk(t, .11); tak(t + .25, .11); if (i % 2) tak(t + .375, .08, .3); });
  suling(53.9, [[P, 5, 1, .5], [P, 6, 1, .5], [P, 1, 2, 1.0], [P, 6, 1, .4], [P, 5, 1, .5], [P, 3, 1, .5], [P, 5, 1, 1.0]], .075);
  kempul(56.5, P, 5, .36); desir(56.5, .06);
  gongAgeng(58.45, 1.0); hantam(58.45, .5); kenong(58.45, P, 1, .3); saron(58.45, P, 1, -1, .36, -.3, 1.2); saron(58.45, P, 5, -1, .3, .3, 1.2); saron(58.45, P, 1, 0, .22, 0, 1.6); bonang(58.45, P, 1, 1, .18); gender(58.45, P, 5, 0, .16, .3);
  },
};
