// musik.cjs - partitur "SANGKURIANG" (120 detik). Dijalankan dengan: node kit/musik.cjs <proyek>
// Inti: kacapi suling dan degung Sunda (laras degung D: 1 da, 2 mi, 3 na, 4 ti, 5 la). Lapisan film (dentum, braam, gesek) hanya di hantaman besar.
// Semua waktu dalam detik dan sama dengan potongan di film.json.
const TENDANG = 109.9; // saat perahu ditendang di klip C10 (dicari dari klipnya)
const LUKA = 67.8;      // saat sisir berhenti di bekas luka di klip B05
module.exports = {
  senyap: [[41.1, 41.3, 0.06], [71.1, 71.3, 0.06], [107.3, 108.8, 0.15]],
  tulis(B) {
    const { D, gongAgeng, kempul, kenong, kethuk, saron, bonang, gender, bedug, hantam, naik, desir, dengung, senar, braam, petik, angin, tak, detak, kacapi, ngaras, sulingSunda, dongSunda, lesung } = B;
    const indung = (t0, t1, pola, vol, langkah = .5) => { for (let i = 0, t = t0; t < t1 - 1e-6; i++, t += langkah) kacapi(t, D, pola[i % pola.length], -1, vol * (i % 4 === 0 ? 1.15 : 1), -.25, 1.8); };
    const rincik = (t0, t1, pola, vol, langkah = .25) => { for (let i = 0, t = t0; t < t1 - 1e-6; i++, t += langkah) kacapi(t, D, pola[i % pola.length], 0, vol, .35, .9); };
    const POLA = [5, 3, 2, 3, 1, 3, 2, 3], ISI = [3, 2, 1, 2, 3, 4, 3, 2];

    // ===== I. 0 - 41,3  masa kecil: kacapi suling, lalu gelap
    angin(0, 9, .04); dengung(0, 9.6, 36.7, .022); ngaras(.35, .15);
    indung(1.5, 9.5, POLA, .17);
    sulingSunda(2.3, [[D, 3, 1, .9], [D, 2, 1, .5, 1], [D, 1, 1, 1.2], [D, 0, 0, .4], [D, 2, 1, .5], [D, 3, 1, .5], [D, 5, 1, 1.3]], .07);
    kempul(9.5, D, 5, .3); hantam(9.5, .2); kacapi(10.2, D, 5, -1, .2); kacapi(11.2, D, 4, -1, .2); // sumpah
    gongAgeng(12.5, .4); [[5, 12.7], [3, 13.7], [2, 14.7], [3, 15.6]].forEach(([n, t], i) => gender(t, D, n, -1, .2, i % 2 ? .3 : -.3)); // si Tumang datang
    sulingSunda(13.2, [[D, 5, 1, 1.0], [D, 4, 1, .6], [D, 5, 1, 1.4]], .06);
    kenong(16.5, D, 3, .2); kempul(16.5, D, 3, .24); kacapi(17.2, D, 3, -1, .2); kacapi(17.9, D, 2, -1, .2);
    // anak dan anjing berlari: riang
    indung(18.5, 25.5, POLA, .2); rincik(18.5, 22.5, ISI, .11);
    for (let t = 18.5; t < 22.5 - 1e-6; t += 1) { dongSunda(t, .26); tak(t + .5, .09); tak(t + .75, .07, .3); }
    sulingSunda(18.9, [[D, 3, 1, .4], [D, 2, 1, .3, 1], [D, 1, 1, .5], [D, 2, 1, .3], [D, 3, 1, .5], [D, 0, 0, .2], [D, 2, 1, .3, 1], [D, 1, 1, .9]], .075);
    dengung(22.5, 19, 36.7, .03); kempul(22.5, D, 5, .28); // perburuan: tegang
    bedug(26.0, .8); hantam(26.0, .6); gongAgeng(26.0, .5); // panah
    [[2, 29.0], [3, 30.0], [4, 31.0], [5, 32.0]].forEach(([n, t]) => kacapi(t, D, n, -1, .22, 0, 2.2));
    sulingSunda(29.3, [[D, 2, 1, 1.0], [D, 3, 1, .7], [D, 5, 1, 1.3]], .065);
    for (let i = 0, t = 32.5; t < 34.2; i++, t += .25) saron(t, D, 5, -1, .05 + i * .012, i % 2 ? .3 : -.3, 6); // centong: tremolo naik
    naik(33.0, 1.3, .1); bedug(34.3, .8); hantam(34.3, .4); hantam(36.0, .45);
    sulingSunda(36.4, [[D, 1, 1, 1.0], [D, 2, 1, .6], [D, 3, 1, 1.3]], .075); kacapi(37.0, D, 5, -1, .18, 0, 2.2); kacapi(38.5, D, 5, -1, .16, 0, 2.2);
    kempul(39.5, D, 5, .26); kacapi(40.2, D, 4, -1, .16, 0, 2);
    // ===== II. 41,3  judul
    gongAgeng(41.3, 1.0); hantam(41.3, .9); braam(41.3, [D, 5], -2, .65, 3.2); ngaras(41.3, .28); saron(41.3, D, 5, -1, .34, -.3, 1.4); saron(41.3, D, 2, -1, .3, .3, 1.4); kenong(41.3, D, 5, .26);
    desir(44.5, .04); kacapi(44.7, D, 3, -1, .18, 0, 2.2);
    // ===== III. 46 - 71,3  pertemuan: tema cinta, degung lembut
    gongAgeng(46.0, .5); senar(46.0, 4.6, [D, 5], -1, .11, -.3); senar(46.0, 4.6, [D, 2], -1, .09, .3);
    indung(46.0, 50.5, POLA, .2); for (let t = 46.0; t < 50.5 - 1e-6; t += 1) dongSunda(t, .24);
    sulingSunda(46.6, [[D, 5, 1, .6], [D, 3, 1, .5], [D, 2, 1, .6], [D, 1, 1, 1.4]], .075);
    const TEMA = [3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 2];
    TEMA.forEach((n, i) => { const t = 50.5 + i * .5; saron(t, D, n, -1, .17, -.3, 2.6); bonang(t + .25, D, n, 0, .08, .4); if (i % 4 === 0) kenong(t, D, n, .14); if (i % 4 === 2) kempul(t, D, n, .18); });
    gongAgeng(50.5, .4); indung(50.5, 57.5, POLA, .16); rincik(54.0, 57.5, ISI, .08);
    sulingSunda(51.0, [[D, 3, 1, .8], [D, 2, 1, .4], [D, 1, 1, 1.0], [D, 2, 1, .4, 1], [D, 3, 1, 1.2], [D, 0, 0, .3], [D, 2, 1, .5], [D, 1, 1, 1.2]], .075);
    kenong(57.5, D, 3, .18); kacapi(58.3, D, 3, -1, .18, 0, 2); kacapi(59.2, D, 2, -1, .18, 0, 2);
    [3, 2, 1, 2, 3, 4, 3].forEach((n, i) => { const t = 60.0 + i * .5; saron(t, D, n, -1, .2, -.3, 2.6); saron(t, D, n, 0, .12, .15); saron(t + .25, D, n, 1, .05, .5, 7); bonang(t + .25, D, n, 0, .09, .4); if (i % 2 === 0) dongSunda(t, .2); else tak(t, .07); });
    gongAgeng(60.0, .45); indung(60.0, 63.5, POLA, .18); rincik(60.0, 63.5, ISI, .09); senar(60.0, 3.6, [D, 5], -1, .08, 0);
    sulingSunda(60.3, [[D, 1, 1, .8], [D, 2, 1, .4, 1], [D, 3, 1, .6], [D, 2, 1, .4], [D, 1, 1, 1.1]], .08);
    kempul(63.5, D, 3, .26); ngaras(63.6, .18);
    indung(65.0, LUKA, [3, 2, 3, 1], .16, .6); // menyisir rambut: hanya kacapi, pelan
    gender(LUKA, D, 4, -1, .22); dengung(LUKA, 6.2, 41, .05); // sisir berhenti
    detak(69.7, .36); detak(70.55, .42);
    gongAgeng(71.3, .9); hantam(71.3, .9); braam(71.3, [D, 5], -3, .7, 2.6); // "ANAKNYA SENDIRI"
    // ===== IV. 73,8 - 81,8  ngeri, lalu syarat
    dengung(73.6, 8.4, 36.7, .05); detak(74.6, .3); detak(76.1, .34);
    indung(73.8, 77.0, [5, 5, 4, 5], .14);
    kempul(77.0, D, 5, .3); kacapi(77.8, D, 4, -1, .18, 0, 2);
    hantam(79.0, .4); kenong(79.0, D, 5, .22); kacapi(79.9, D, 5, -1, .2, 0, 2); kacapi(80.6, D, 3, -1, .2, 0, 2); naik(80.8, 1.0, .12);
    // ===== V. 81,8 - 98,5  kerja semalam: makin rapat
    gongAgeng(81.8, .8); hantam(81.8, .6); braam(81.8, [D, 5], -2, .65, 3); senar(81.8, 3.6, [D, 1], 0, .08, 0, .13);
    const OST = [5, 5, 3, 5, 2, 5, 3, 5];
    for (let i = 0, t = 81.8; t < 98.5 - 1e-6; i++, t += .25) { const tenang = t >= 92.8, k = Math.min(1, (t - 81.8) / 8), v = tenang ? .1 : .1 + .12 * k; petik(t, [D, OST[i % 8]], -1, v, i % 2 ? .35 : -.35); if (t >= 85.3 && !tenang) { kacapi(t, D, OST[i % 8], 0, .09, i % 2 ? -.4 : .4, .5); if (Math.abs((t - 85.3) % .5) < 1e-6) bedug(t, .42); tak(t + .125, .08, i % 2 ? .3 : -.3); } }
    for (let i = 0, t = 84.5; t < 85.28; i++) { dongSunda(t, .16 + i * .02); t += Math.max(.06, .14 - i * .012); }
    const SAMPAK = [3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 2, 2, 2, 2];
    for (let i = 0, t = 85.3; t < 92.8 - 1e-6; i++, t += .25) { const n = SAMPAK[i % 16]; saron(t, D, n, -1, .24, -.3, 4); saron(t, D, n, 0, .18, .2, 5); if (i % 2) kempul(t, D, n, .16); if (i % 4 === 0) dongSunda(t, .26); }
    [[85.3, .75], [86.8, .6], [88.3, .6], [89.8, .5], [90.8, .45], [91.8, .45]].forEach(([t, v]) => { braam(t, [D, 5], -2, v, 2.2); hantam(t, v * .85); });
    gongAgeng(85.3, .6); gongAgeng(92.8, .7); hantam(92.8, .6); senar(92.8, 5.6, [D, 2], 0, .08, -.3, .13); senar(94.3, 4.1, [D, 1], 1, .06, .3, .16); naik(94.8, 1.5, .12);
    braam(96.3, [D, 5], -2, .45, 2.2); hantam(96.3, .35);
    // ===== VI. 98,5 - 107,3  fajar palsu: kain putih, lesung, guriang lenyap
    ngaras(98.5, .28); ngaras(100.1, .26); ngaras(101.5, .22);
    senar(98.5, 4.2, [D, 1], 1, .07, -.3, .18); senar(98.5, 4.2, [D, 3], 1, .06, .3, .18); senar(98.5, 8.6, [D, 5], -1, .07, 0);
    [[5, 98.9], [3, 99.7], [2, 100.5], [1, 101.3]].forEach(([n, t], i) => { gender(t, D, n, 1, .16, i % 2 ? .4 : -.4); bonang(t, D, n, 1, .1); });
    [0, .3, .6, .75, 1.05, 1.35, 1.65, 1.8, 2.1].forEach((d, i) => lesung(102.5 + d, .5, i % 2 ? .35 : -.35)); // tutunggulan
    sulingSunda(104.9, [[D, 1, 1, .5], [D, 2, 1, .4], [D, 3, 1, .4], [D, 4, 1, .4], [D, 5, 1, .7]], .075); desir(104.8, .06); desir(106.2, .05);
    detak(107.75, 1.6); detak(108.4, 1.9); // hening: musik ditahan 0,15, jadi ditulis keras
    // ===== VII. 108,8 - 120  tendangan, gunung, penutup
    dengung(108.8, 2.2, 36.7, .06); naik(TENDANG - 1.4, 1.4, .2);
    gongAgeng(TENDANG, 1.0); hantam(TENDANG, 1.0); braam(TENDANG, [D, 5], -2, .9, 3.2); braam(TENDANG, [D, 5], -3, .6, 3.2); bedug(TENDANG, .9);
    gongAgeng(112.8, .7); ngaras(112.8, .3); senar(112.8, 3.7, [D, 5], -1, .14, -.3); senar(112.8, 3.7, [D, 2], -1, .11, .3); senar(113.8, 2.7, [D, 5], 0, .07, 0, .13);
    [5, 4, 3, 2, 1, 2, 3].forEach((n, i) => { const t = 112.8 + i * .5, v = .28 + i * .02; saron(t, D, n, -1, v, -.3, 2.6); saron(t, D, n, 0, v * .7, .15); saron(t + .25, D, n, 1, .08, .5, 7); bonang(t + .25, D, n, 0, .1, .4); kacapi(t, D, n, -1, .18, -.2); if (i % 2 === 0) { dongSunda(t, .28); kenong(t, D, n, .18); } else kempul(t, D, n, .22); });
    sulingSunda(113.1, [[D, 3, 1, .6], [D, 2, 1, .5], [D, 1, 1, 1.6]], .085);
    gongAgeng(116.3, 1.0); hantam(116.3, .8); braam(116.3, [D, 5], -2, .55, 2.2); saron(116.3, D, 5, -1, .34, -.3, 1.3); saron(116.3, D, 2, -1, .3, .3, 1.3); kenong(116.3, D, 5, .26);
    gongAgeng(118.4, .85); ngaras(118.45, .26, -1); kacapi(119.0, D, 5, -1, .22, 0, 2.5);
  },
};
