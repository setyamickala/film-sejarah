// musik.cjs - partitur "MATARAM". Dijalankan dengan: node kit/musik.cjs <proyek>
// Semua waktu dalam detik dan harus sama dengan potongan di film.json. Fungsi bunyi dijelaskan di panduan/musik.md.
module.exports = {
  senyap: [[6.8, 7.0, 0.06]], // [mulai, akhir, sisa]: musik ditahan (hening sebelum hantaman)
  tulis(B) {
  const { put, hz, rnd, PELOG, SLENDRO, P, S, TAU, SR, gongAgeng, kempul, kenong, kethuk, saron, bonang, gender, suling, dong, tung, tak, bedug, hantam, naik, desir, dengung, senar, braam, petik, angin, tembak, salvo, detak } = B;

  // ===== 0 - 2,5 d  pembuka: meriam (suara dari klip), dengung, satu gong
  dengung(0, 7.0, 49, .055); gongAgeng(.65, .55); hantam(.65, .35); bedug(1.5, .3); bedug(2.05, .36);
  // ===== 2,5 - 7 d  pengepungan: bedug perang makin rapat, slendro rendah
  for (let i = 0, t = 2.5; t < 5.5; i++) { bedug(t, .42 + i * .035); if (i % 2 === 1) tung(t + .3, .2); t += i < 4 ? .6 : .3; }
  [6, 5, 3, 2, 6, 5, 3, 2, 6, 5].forEach((n, i) => saron(2.5 + i * .3, S, n, -1, .1 + i * .012, -.2));
  bedug(5.5, .85); hantam(5.5, .5); kempul(5.5, S, 2, .5); // "DUA KALI."
  naik(5.6, 1.22, .16); for (let i = 0, t = 5.95; t < 6.8; i++) { tak(t, .1 + i * .012); dong(t, .12 + i * .012); t += Math.max(.05, .16 - i * .012); }
  // ===== 7 - 10,5 d  judul
  gongAgeng(7.0, 1.0); hantam(7.0, .8); kenong(7.0, P, 1, .3); saron(7.0, P, 1, -1, .34, -.3, 1.6); saron(7.0, P, 5, -1, .3, .3, 1.6); bonang(7.0, P, 1, 1, .2);
  [[3, 7.9], [5, 8.5], [6, 9.1], [5, 9.7]].forEach(([n, t], i) => { gender(t, P, n, 0, .22, i % 2 ? .3 : -.3); bonang(t + .3, P, n, 1, .08, .2); });
  suling(8.1, [[P, 6, 1, .55], [P, 5, 1, .35], [P, 3, 1, .8], [P, 0, 0, .1], [P, 2, 1, .55]], .075);
  // ===== 10,5 - 20,5 d  asal-usul: pelan, tumbuh
  dengung(10.3, 10.4, 73.5, .022);
  const B3 = [2, 3, 2, 1, 3, 5, 3, 2, 5, 6, 5, 3, 2, 3, 2, 1, 6, 5, 3, 2];
  B3.forEach((n, i) => { const t = 10.5 + i * .5, k = i / 19, v = .16 + .16 * k; saron(t, P, n, -1, v, -.25, 2.6); gender(t + .25, P, n, 0, .1 + .05 * k, .35); if (i >= 7) { saron(t, P, n, 1, .05 + .05 * k, .45, 6); saron(t + .25, P, n, 1, .04 + .05 * k, .45, 6); } if (i >= 7 && i % 4 === 0) dong(t, .16 + .1 * k); if (i >= 7 && i % 2 === 1) tak(t + .25, .05 + .04 * k); if (i % 4 === 3) kethuk(t, .08); });
  desir(10.5, .05); kempul(10.5, P, 6, .3); desir(14, .06); kenong(14, P, 2, .22); kempul(14, P, 2, .34); desir(17, .07); gongAgeng(17, .5); kenong(17, P, 5, .24);
  suling(11.0, [[P, 3, 1, .7], [P, 5, 1, .5], [P, 6, 1, 1.0], [P, 0, 0, .4], [P, 5, 1, .4], [P, 3, 1, .4], [P, 2, 1, .9], [P, 0, 0, .7], [P, 5, 1, .6], [P, 6, 1, .5], [P, 1, 2, 1.1], [P, 6, 1, .45], [P, 5, 1, 1.0]], .07);
  // ===== 20,5 - 36 d  masa keemasan: gamelan penuh, irama mantap
  const B4 = [6, 5, 3, 2, 3, 5, 6, 7, 6, 7, 6, 5, 3, 5, 3, 2];
  for (let i = 0; i < 31; i++) { const t = 20.5 + i * .5, n = B4[i % 16], k = i / 30, v = .28 + .1 * k, senyap = (t >= 31.5 && t < 33.5) ? .75 : 1;
    saron(t, P, n, -1, v * senyap, -.3, 2.8); saron(t, P, n, 0, v * .7 * senyap, .1); saron(t, P, n, 1, .09 * senyap, .5, 7); saron(t + .25, P, n, 1, .08 * senyap, .5, 7);
    bonang(t + .125, P, n, 1, .1, -.5); bonang(t + .375, P, B4[(i + 1) % 16], 1, .1, .55); bonang(t + .25, P, n, 0, .07, -.1);
    if (i % 4 === 0) { dong(t, .3); kenong(t, P, n, .2); } else if (i % 4 === 2) { kempul(t, P, n === 7 ? 6 : n, .26); tung(t, .2); } else kethuk(t, .1);
    tak(t + .25, .1); if (i % 2) tak(t + .375, .07, .3); }
  gongAgeng(20.5, .75); hantam(20.5, .3); desir(20.5, .07); gongAgeng(24.0, .6); desir(24, .05); desir(26, .05); gongAgeng(28.5, .6); desir(31.5, .05); gongAgeng(33.5, .62);
  kenong(22.5, P, 6, .3); kempul(22.5, P, 6, .4); // "SULTAN AGUNG"
  suling(24.3, [[P, 6, 1, .5], [P, 7, 1, .4], [P, 2, 2, .9], [P, 7, 1, .4], [P, 6, 1, .8], [P, 0, 0, 1.2], [P, 3, 1, .4], [P, 5, 1, .4], [P, 6, 1, 1.0]], .06);
  // ===== 36 - 39,5 d  menatap ke barat: barisan, tegang naik
  dengung(35.8, 3.9, 55, .05); for (let i = 0; i < 7; i++) { const t = 36 + i * .5; bedug(t, .36 + i * .05); tak(t + .25, .09 + i * .01); tak(t + .375, .07 + i * .01, .3); saron(t, S, [2, 3, 5, 6, 2, 3, 5][i], -1, .16 + i * .02, -.2); saron(t + .25, S, [2, 3, 5, 6, 2, 3, 5][i], -1, .1 + i * .02, .2); }
  hantam(38.0, .65); kempul(38.0, S, 1, .5); bedug(38.0, .8); naik(38.45, 1.05, .18); for (let i = 0, t = 38.8; t < 39.48; i++) { dong(t, .16 + i * .015); tak(t, .1 + i * .012); t += Math.max(.05, .13 - i * .012); }
  // ===== 39,5 - 43 d  1628: sampak (bentuk perang wayang), slendro, cepat
  gongAgeng(39.5, .9); hantam(39.5, .85);
  const SP = [2, 2, 2, 2, 3, 3, 3, 3, 1, 1, 1, 1, 6, 6];
  SP.forEach((n, i) => { const t = 39.5 + i * .25; saron(t, S, n, -1, .34, -.3, 4); saron(t, S, n, 0, .3, .2, 5); saron(t + .125, S, n, 0, .2, .35, 6); saron(t, S, n, 1, .1, .5, 8); saron(t + .125, S, n, 1, .1, .5, 8); kenong(t, S, n, .15); if (i % 2 === 1) kempul(t, S, n === 3 ? 6 : n, .26); bedug(t, i % 4 === 0 ? .5 : .28); tak(t + .0625, .09); tak(t + .125, .12, .3); tak(t + .1875, .09); if (i % 4 === 2) tung(t, .22); });
  kempul(40.35, S, 6, .45); // "GAGAL."
  // ===== 43 - 46,5 d  1629: semua berhenti, hujan (suara dari klip)
  gongAgeng(43.0, .34); hantam(43.0, .22); dengung(43.0, 7.2, 46, .03); bedug(43.85, .34);
  [[6, 44.0], [5, 44.8], [3, 45.6], [2, 46.4]].forEach(([n, t]) => { saron(t, P, n, -1, .15, 0, 1.3); gender(t, P, n, -1, .11, -.2); });
  // ===== 46,5 - 50 d  Imogiri: paling sunyi
  [1, 3, 5, 6, 5, 3, 1].forEach((n, i) => gender(46.5 + i * .5, P, n, 0, .17, i % 2 ? .35 : -.35)); kempul(46.5, P, 1, .22);
  suling(46.9, [[P, 6, 1, .8], [P, 5, 1, .5], [P, 3, 1, .5], [P, 2, 1, 1.1]], .08);
  // ===== 50 - 53,5 d  Giyanti: satu pukulan, lalu terbelah (kiri dan kanan)
  gongAgeng(50.0, .8); hantam(50.0, .6); kenong(50.9, P, 5, .2); kenong(51.6, P, 3, .2); dengung(50.0, 3.6, 62, .04);
  bedug(52.0, .7); hantam(52.0, .4); saron(52.0, P, 3, -1, .34, -.9, 1.4); saron(52.0, P, 5, -1, .34, .9, 1.4); saron(52.5, P, 3, 0, .2, -.9, 2); saron(52.75, P, 5, 0, .2, .9, 2);
  naik(52.7, .8, .1);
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
