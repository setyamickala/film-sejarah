// musik.cjs - partitur "MALIN KUNDANG". Dijalankan dengan: node kit/musik.cjs <proyek>
// Membaca work/jadwal.json (waktu, suasana, dan jenis tiap adegan) dan memainkan ansambel Minang tiruan: talempong, saluang,
// rabab pasisia, gandang tambua dan tasa. Di adegan dialog (jenis D) hanya dasar yang tipis: tokohnya yang bicara.
const fs = require('fs'), path = require('path');
const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'work', 'jadwal.json'), 'utf8'));
const F = JSON.parse(fs.readFileSync(path.join(__dirname, 'film.json'), 'utf8'));
const cari = id => J.find(x => x.id === id);
const judul = cari('JUDUL'), kartu = cari('KARTU'), akhir = cari('AKHIR');
module.exports = {
  senyap: [[judul.a - 0.25, judul.a, 0.05], [cari('D7').a - 0.2, cari('D7').a + 0.5, 0.25]],
  tulis(B) {
    const { M, talempong, saluang, rabab, tambua, tasa, gulung, gongAgeng, hantam, naik, dengung, senar, braam, angin, detak, rnd } = B;
    const KT = 0.5, setiap = (a, b, langkah, fn) => { for (let k = Math.ceil(a / langkah - 1e-6); k * langkah < b - 1e-6; k++) fn(k * langkah, k); };
    const POLA = [1, 3, 4, 3, 5, 4, 3, 2], ANAK = [5, 5, 4, 5, 5, 4, 3, 4], INDUAK = [1, 0, 1, 3, 1, 0, 3, 2], TINGKAH = [3, 4, 3, 2, 3, 5, 4, 3], AGUNG = [1, 5, 4, 5, 3, 4, 2, 1];
    // frasa: jalan acak berbenih di laras Minang; arah -1 = ratapan yang turun, +1 = naik
    const frasa = (n, arah, okt = 0, lambat = 1) => { let x = arah > 0 ? 2 : 5; const f = []; for (let i = 0; i < n; i++) { f.push([M, x, okt, (i === n - 1 ? 1.5 : .42 + rnd() * .5) * lambat, i > 0 && rnd() < .45 ? 1 : 0]); x = Math.max(1, Math.min(5, x + (rnd() < .7 ? arah : -arah))); } return f; };
    // melodi (saluang, rabab) tidak boleh menimpa narator: di adegan narasi ia baru masuk sesudah kalimat selesai, mengisi jedanya
    const mel = (s, lambat, fn) => { const t0 = s.jenis === 'N' ? s.nar + s.nar_lama + .15 : s.a + .5, sisa = s.b - t0; if (sisa < 1.9) return; fn(t0, Math.max(2, Math.min(5, Math.floor((sisa - 1.2 * lambat) / (.62 * lambat))))); };
    let ke = 0;
    for (const s of J) { const { a, b, suasana: m, jenis } = s, d = b - a, D = jenis === 'D', v = D ? .5 : 1; ke++;
      if (m === 'tenang') { dengung(a, d + .3, 73.5, .02); setiap(a, b, KT, (t, k) => talempong(t, M, POLA[k % 8], 0, .16 * v, k % 2 ? .3 : -.3)); if (!D) mel(s, 1, (t, n) => saluang(t, frasa(n, -1), .08)); }
      if (m === 'hangat') { dengung(a, d + .3, 73.5, .018); setiap(a, b, KT, (t, k) => { talempong(t, M, POLA[k % 8], 0, .17 * v, -.3); if (!D) talempong(t + .25, M, TINGKAH[k % 8], 1, .07, .35); if (k % 4 === 0) tambua(t, .14 * v); }); if (!D) mel(s, 1, (t, n) => rabab(t, frasa(n, 1), .1)); senar(a, d + .4, [M, 1], -1, .05 * v, -.2); senar(a, d + .4, [M, 5], -1, .04 * v, .2); }
      if (m === 'riang') { setiap(a, b, .25, (t, k) => { talempong(t, M, ANAK[k % 8], 1, .13 * v, .4); if (INDUAK[k % 8]) talempong(t, M, INDUAK[k % 8], 0, .17 * v, -.4); if (!D) talempong(t + .125, M, TINGKAH[k % 8], 1, .06, 0); if (k % 4 === 0) tambua(t, .26 * v); else if (k % 2 === 1) tasa(t, .1 * v); }); if (!D) mel(s, .7, (t, n) => saluang(t, frasa(n, 1, 1, .7), .06)); }
      if (m === 'sedih') { dengung(a, d + .3, 73.5, .03); setiap(a + .3, b, 1.0, (t, k) => talempong(t, M, [5, 4, 3, 1][k % 4], 0, .14 * v, 0)); if (!D) mel(s, 1.15, (t, n) => saluang(t, frasa(n, -1, 0, 1.15), .095)); senar(a, d + .4, [M, 1], -1, .05 * v, 0); }
      if (m === 'megah') { senar(a, d + .5, [M, 1], -1, .09, -.3); senar(a, d + .5, [M, 5], -1, .08, .3); setiap(a, b, .25, (t, k) => { talempong(t, M, ANAK[k % 8], 1, .12, .4); if (INDUAK[k % 8]) talempong(t, M, INDUAK[k % 8], 0, .16, -.4); if (k % 4 === 0) tambua(t, .34); else if (k % 4 === 2) tasa(t, .16); }); setiap(a, b, KT, (t, k) => talempong(t, M, AGUNG[k % 8], -1, .16, 0)); mel(s, 1, (t, n) => rabab(t, frasa(n, 1), .11)); }
      if (m === 'tegang') { dengung(a, d + .3, 73.5, .05); dengung(a, d + .3, 77.9, .025); if (s.id !== 'D6') setiap(a, b, KT, (t, k) => talempong(t, M, [5, 5, 6, 5][k % 4], -1, .11 * v, 0)); setiap(a + .5, b - .4, 1.4, t => detak(t, s.id === 'D6' ? .34 : .2 * v)); }
      if (m === 'gelap') { dengung(a, d + .3, 73.5, .05); setiap(a + .3, b, 1.0, (t, k) => talempong(t, M, [1, 6, 5, 6][k % 4], -1, .15 * v, 0)); if (!D) mel(s, 1.4, (t, n) => rabab(t, [[M, 1, -1, 1.2], [M, 6, -2, 1.0], [M, 5, -2, 1.6]].slice(0, n), .09)); }
      if (m === 'badai') { angin(a, d + .3, .11); dengung(a, d + .3, 55, .06); senar(a, d + .4, [M, 1], -1, .1 * v, -.3); senar(a, d + .4, [M, 6], -1, .09 * v, .3); setiap(a, b, .25, (t, k) => { if (k % 2 === 0) tambua(t, (k % 8 === 0 ? .6 : .34) * v); else tasa(t, .16 * v); }); if (!D) gulung(a + Math.max(0, d - 1.6), 1.5, .3); }
      if (m === 'sunyi') { dengung(a, d + .3, 73.5, .018); if (!D && s.b - (s.jenis === 'N' ? s.nar + s.nar_lama : s.a) > 2.2) mel(s, 1.3, (t, n) => saluang(t, frasa(n, -1, 0, 1.3), .095)); else setiap(a + .4, b, 1.5, (t, k) => talempong(t, M, [5, 3][k % 2], 0, .09, 0)); }
    }
    // pembuka: badai
    angin(0, cari('H3').b, .09); braam(0.05, [M, 1], -2, .5, 3); hantam(0.05, .5);
    // judul
    naik(judul.a - 1.5, 1.25, .14); gongAgeng(judul.a, .9); hantam(judul.a, .9); braam(judul.a, [M, 1], -2, .6, 3.2);
    [1, 3, 5, 3, 1].forEach((n, i) => talempong(judul.a + .05 + i * .11, M, n, 1, .2, -.4 + i * .2)); rabab(judul.a + .9, [[M, 5, 0, .8], [M, 4, 0, .5, 1], [M, 3, 0, .5], [M, 1, 0, 1.6]], .12);
    // awal bab: aguang (gong) lembut
    for (const id of ['A1', 'B1', 'C1', 'D1', 'F1']) gongAgeng(cari(id).a, .4);
    // "Aku tidak kenal perempuan ini": hening, lalu satu pukulan rendah sesudah kalimatnya
    { const s = cari('D7'), u = s.ucap ? s.ucap[1] : s.b - .6; hantam(u + .25, .55); braam(u + .25, [M, 1], -2, .45, 2.6); }
    // ia menepis ibunya
    { const s = cari('D9'); hantam(s.a + .1, .5); tambua(s.a + .1, .7); }
    // doa: naik pelan sampai langit menghitam
    { const s = cari('D11'); senar(s.a, s.b - s.a + .4, [M, 1], -1, .09, 0, .05); senar(s.a + 1, s.b - s.a - .6, [M, 5], 0, .06, .3, .05); naik(s.b - 2.2, 2.1, .16); }
    // hantaman dari film.json
    for (const [t, kilat, guncang] of F.hantam) { if (Math.abs(t - judul.a) < .01) continue; tambua(t, .6 + guncang * .3); hantam(t, .4 + guncang * .4); braam(t, [M, 1], -2, .4 + guncang * .3, 2.6); }
    // membatu: gong dan hening sesudahnya
    { const s = cari('E4'); gongAgeng(s.b - 1.2, .8); hantam(s.b - 1.2, .7); }
    // kartu akhir dan penutup
    gongAgeng(kartu.a + .1, .6); senar(kartu.a, akhir.b - kartu.a, [M, 1], -1, .09, -.3); senar(kartu.a, akhir.b - kartu.a, [M, 5], -1, .07, .3);
    saluang(kartu.a + .6, [[M, 5, 0, 1.0], [M, 4, 0, .6, 1], [M, 3, 0, .7], [M, 4, 0, .5, 1], [M, 2, 0, .8], [M, 1, 0, 2.4]], .11);
    [5, 3, 1].forEach((n, i) => talempong(akhir.a + .6 + i * .9, M, n, 0, .18, 0)); gongAgeng(akhir.a + .2, .5);
  },
};
