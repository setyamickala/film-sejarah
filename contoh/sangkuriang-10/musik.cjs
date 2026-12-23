// musik.cjs - partitur "SANGKURIANG" 10 menit. Dijalankan dengan: node kit/musik.cjs <proyek>
// Partitur ini tidak ditulis not demi not: ia membaca work/jadwal.json (waktu dan suasana tiap adegan) dan film.json (hantaman),
// lalu memainkan pola kacapi suling dan degung Sunda sesuai suasana. Ketukan dihitung dari detik 0, jadi pola tetap nyambung antar adegan.
const fs = require('fs'), path = require('path');
const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'work', 'jadwal.json'), 'utf8'));
const F = JSON.parse(fs.readFileSync(path.join(__dirname, 'film.json'), 'utf8'));
const cari = id => J.find(x => x.id === id);
const judul = cari('JUDUL'), judul2 = cari('JUDUL2'), akhir = cari('AKHIR');
// saat perahu ditendang: frame 50 klip C10 pada potongan kedua klip itu
const pt = F.potong.filter(p => p.klip === 'C10')[1];
const TENDANG = pt ? pt.a + (50 - pt.geser) / (24 * (pt.laju || 1)) : cari('S83').a + 1.5;
module.exports = {
  senyap: [[judul.a - 0.22, judul.a, 0.06], [TENDANG - 0.25, TENDANG, 0.1], [judul2.a - 0.22, judul2.a, 0.06]],
  tulis(B) {
    const { D, gongAgeng, kempul, kenong, kethuk, saron, bonang, gender, bedug, hantam, naik, desir, dengung, senar, braam, petik, angin, tak, detak, kacapi, ngaras, sulingSunda, dongSunda, lesung, rnd } = B;
    const KT = 0.5, ket = t => Math.round(t / KT);                       // ketukan mutlak
    const POLA = [5, 3, 2, 3, 1, 3, 2, 3], ISI = [3, 2, 1, 2, 3, 4, 3, 2], GELAP = [5, 5, 4, 5], OST = [5, 5, 3, 5, 2, 5, 3, 5];
    const TEMA = [3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 2, 3, 5], AGUNG = [5, 4, 3, 2, 1, 2, 3, 2, 1, 2, 3, 5], SAMPAK = [3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 2, 2, 2, 2];
    const setiap = (a, b, langkah, fn) => { for (let k = Math.ceil(a / langkah - 1e-6); k * langkah < b - 1e-6; k++) fn(k * langkah, k); };
    // frasa suling: jalan acak berbenih di laras degung, naik atau turun sesuai suasana
    const frasa = (n, arah, okt = 1) => { let x = arah > 0 ? 4 : 2; const f = []; for (let i = 0; i < n; i++) { f.push([D, x, okt, i === n - 1 ? 1.2 : (.45 + rnd() * .45), i > 0 && rnd() < .3 ? 1 : 0]); x = Math.max(1, Math.min(5, x + (rnd() < .68 ? -arah : arah))); } return f; };
    let ke = 0;
    for (const s of J) { const { a, b, suasana: m } = s, d = b - a; ke++;
      if (m === 'tenang') { setiap(a, b, KT, (t, k) => kacapi(t, D, POLA[k % 8], -1, .17, -.25, 1.8)); if (ke % 2 === 0 && d > 4.5) sulingSunda(a + 1.2, frasa(3, -1), .055); }
      if (m === 'cinta') { setiap(a, b, KT, (t, k) => { kacapi(t, D, POLA[k % 8], -1, .17, -.25, 1.8); saron(t, D, TEMA[k % 16], -1, .13, -.3, 2.6); bonang(t + .25, D, TEMA[k % 16], 0, .06, .4); if (k % 8 === 0) kempul(t, D, TEMA[k % 16], .14); }); setiap(a, b, .25, (t, k) => kacapi(t, D, ISI[k % 8], 0, .07, .35, .9)); senar(a, d + .4, [D, 5], -1, .06, 0); if (d > 4.5) sulingSunda(a + .9, frasa(4, 1), .06); }
      if (m === 'riang') { setiap(a, b, KT, (t, k) => { kacapi(t, D, POLA[k % 8], -1, .19, -.25, 1.6); if (k % 2 === 0) dongSunda(t, .22); else tak(t, .07); }); setiap(a, b, .25, (t, k) => kacapi(t, D, ISI[k % 8], 0, .1, .35, .8)); sulingSunda(a + .6, frasa(5, 1), .065); }
      if (m === 'sakral') { ngaras(a + .05, .2); senar(a, d + .5, [D, 1], 0, .07, -.3, .15); senar(a, d + .5, [D, 3], 0, .06, .3, .15); senar(a, d + .5, [D, 5], -1, .07, 0); setiap(a + .5, b, 1.0, (t, k) => gender(t, D, [5, 3, 2, 1][k % 4], 1, .13, k % 2 ? .4 : -.4)); dengung(a, d, 36.7, .02); }
      if (m === 'megah') { gongAgeng(a, .5); senar(a, d + .5, [D, 5], -1, .12, -.3); senar(a, d + .5, [D, 2], -1, .1, .3); setiap(a, b, KT, (t, k) => { saron(t, D, AGUNG[k % 12], -1, .2, -.3, 2.6); saron(t, D, AGUNG[k % 12], 0, .12, .15); kacapi(t, D, POLA[k % 8], -1, .16, -.2); if (k % 4 === 0) { dongSunda(t, .24); kenong(t, D, AGUNG[k % 12], .14); } else if (k % 4 === 2) kempul(t, D, AGUNG[k % 12], .18); }); if (d > 5) sulingSunda(a + 1.0, frasa(3, 1), .06); }
      if (m === 'tegang') { dengung(a, d + .3, 36.7, .045); setiap(a, b, KT, (t, k) => kacapi(t, D, GELAP[k % 4], -1, .14, 0, 1.6)); setiap(a + .4, b - .6, 1.5, t => detak(t, .26)); for (let i = 0, t = a; t < b - 1e-6; i++, t += .25) if (b - t < 1.6) saron(t, D, 5, -1, .04 + (1.6 - (b - t)) * .05, i % 2 ? .3 : -.3, 6); }
      if (m === 'gelap') { dengung(a, d + .3, 36.7, .05); setiap(a + .3, b, 1.0, (t, k) => kacapi(t, D, [5, 4, 5, 3][k % 4], -1, .16, 0, 2.2)); gender(a + .2, D, 4, -1, .14); }
      if (m === 'sedih') { dengung(a, d + .3, 41, .025); setiap(a + .2, b, 1.0, (t, k) => kacapi(t, D, [2, 3, 4, 5][k % 4], -1, .18, 0, 2.2)); sulingSunda(a + .8, frasa(d > 6 ? 4 : 3, -1), .068); }
      if (m === 'kerja') { setiap(a, b, .25, (t, k) => { petik(t, [D, OST[k % 8]], -1, .16, k % 2 ? .35 : -.35); kacapi(t, D, OST[k % 8], 0, .07, k % 2 ? -.4 : .4, .5); saron(t, D, SAMPAK[k % 16], -1, .17, -.3, 4); if (k % 2 === 0) bedug(t, .34); if (k % 4 === 2) dongSunda(t, .2); tak(t + .125, .06, k % 2 ? .3 : -.3); }); braam(a, [D, 5], -2, .45, 2.2); hantam(a, .4); }
    }
    // awal bab: gong lembut dan sapuan kacapi
    for (const id of ['S06', 'S12', 'S23', 'S42', 'S50', 'S66', 'S90']) { const s = cari(id); gongAgeng(s.a, .45); ngaras(s.a + .1, .18); }
    // pembuka
    angin(0, 9, .04); ngaras(.6, .18);
    // hantaman dari film.json (kilat dan guncangan layar)
    for (const [t, kilat, guncang] of F.hantam) { if (Math.abs(t - judul.a) < .01 || Math.abs(t - judul2.a) < .01) continue; bedug(t, .5 + guncang * .3); hantam(t, .35 + guncang * .4); }
    // judul
    naik(judul.a - 1.4, 1.18, .12);
    gongAgeng(judul.a, 1.0); hantam(judul.a, .9); braam(judul.a, [D, 5], -2, .65, 3.4); ngaras(judul.a, .28); saron(judul.a, D, 5, -1, .34, -.3, 1.4); saron(judul.a, D, 2, -1, .3, .3, 1.4); kenong(judul.a, D, 5, .26);
    // bekas luka: semua berhenti sesaat
    { const s = cari('S59'); gender(s.a + .2, D, 4, -1, .2); detak(s.a + 1.2, .34); }
    // lesung
    { const s = cari('S77'); [0, .3, .6, .75, 1.05, 1.35, 1.65, 1.8, 2.1, 2.4, 2.7, 2.85, 3.15].forEach((x, i) => { if (s.a + .5 + x < s.b - .2) lesung(s.a + .5 + x, .5, i % 2 ? .35 : -.35); }); }
    // tendangan
    naik(TENDANG - 1.5, 1.25, .2); gongAgeng(TENDANG, 1.0); hantam(TENDANG, 1.0); braam(TENDANG, [D, 5], -2, .9, 3.2); braam(TENDANG, [D, 5], -3, .6, 3.2); bedug(TENDANG, .9);
    // judul akhir dan penutup
    gongAgeng(judul2.a, 1.0); hantam(judul2.a, .8); braam(judul2.a, [D, 5], -2, .55, 2.6); saron(judul2.a, D, 5, -1, .34, -.3, 1.3); saron(judul2.a, D, 2, -1, .3, .3, 1.3); kenong(judul2.a, D, 5, .26); ngaras(judul2.a, .26);
    gongAgeng(akhir.a + .1, .8); ngaras(akhir.a + .2, .24, -1); senar(akhir.a, 5.2, [D, 5], -1, .1, -.3); senar(akhir.a, 5.2, [D, 2], -1, .08, .3);
    [5, 3, 2, 3, 5].forEach((n, i) => kacapi(akhir.a + .8 + i * .8, D, n, -1, .2, 0, 2.6));
    sulingSunda(akhir.a + 1.0, [[D, 3, 1, .9], [D, 2, 1, .6], [D, 1, 1, 1.8]], .07);
  },
};
