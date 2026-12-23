// musik.cjs - partitur awal untuk templat/film.json (20 detik). Dijalankan dengan: node kit/musik.cjs <proyek>
// Semua waktu dalam detik dan harus sama dengan potongan di film.json. Fungsi bunyi dijelaskan di panduan/musik.md.
module.exports = {
  senyap: [[6.8, 7.0, 0.06]], // hening sekejap sebelum judul menghantam di detik 7
  tulis(B) {
    const { P, gongAgeng, kempul, kenong, saron, gender, suling, bedug, hantam, naik, dengung, senar, braam, angin } = B;
    // 0 - 7 d: sunyi, satu suling
    angin(0, 6.5, .05); dengung(0, 7, 36.75, .03); senar(1.0, 5.6, 1, -1, .1, -.3); senar(1.0, 5.6, 5, -1, .08, .3);
    suling(1.7, [[P, 6, 1, .7], [P, 5, 1, .5], [P, 3, 1, 1.0], [P, 0, 0, .3], [P, 2, 1, .6]], .085);
    hantam(5.2, .3); kempul(5.2, P, 1, .3); naik(5.8, 1.0, .12);
    // 7 d: judul
    gongAgeng(7.0, 1.0); hantam(7.0, 1.0); braam(7.0, 1, -2, .9, 3.5); saron(7.0, P, 1, -1, .34, -.3, 1.4); saron(7.0, P, 5, -1, .3, .3, 1.4);
    // 9,5 - 17 d: tema pelan, tumbuh
    senar(9.5, 7.6, 1, -1, .13, -.3); senar(9.5, 7.6, 5, -1, .1, .3);
    [3, 5, 6, 5, 3, 2, 1, 2, 3, 5, 6, 5, 3, 2, 1].forEach((n, i) => { const t = 9.5 + i * .5; saron(t, P, n, -1, .2 + i * .01, -.3, 2.6); gender(t + .25, P, n, 0, .11, .35); if (i % 4 === 0) kenong(t, P, n, .16); if (i % 4 === 2) kempul(t, P, n, .2); });
    bedug(13.5, .5);
    // 17 d: penutup
    gongAgeng(17.0, 1.0); hantam(17.0, .6); kenong(17.0, P, 1, .3); saron(17.0, P, 1, -1, .36, -.3, 1.2); saron(17.0, P, 5, -1, .3, .3, 1.2);
  },
};
