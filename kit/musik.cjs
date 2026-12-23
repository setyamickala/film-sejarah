// musik.cjs - menjalankan partitur <proyek>/musik.cjs dengan pustaka bunyi, menulis <proyek>/audio/music-raw.wav.
//   node kit/musik.cjs <proyek>
const fs = require('fs'), path = require('path');
const proyek = path.resolve(process.argv[2] || ''); if (!process.argv[2] || !fs.existsSync(path.join(proyek, 'musik.cjs'))) { console.error('pakai: node kit/musik.cjs <proyek>   (butuh <proyek>/musik.cjs)'); process.exit(2); }
const partitur = require(path.join(proyek, 'musik.cjs')), film = fs.existsSync(path.join(proyek, 'film.json')) ? JSON.parse(fs.readFileSync(path.join(proyek, 'film.json'), 'utf8')) : {};
const B = require('./bunyi.cjs')({ detik: film.detik || 60, senyap: partitur.senyap || [] });
partitur.tulis(B); fs.mkdirSync(path.join(proyek, 'audio'), { recursive: true });
const puncak = B.selesai(path.join(proyek, 'audio', 'music-raw.wav')); console.log('OK audio/music-raw.wav, puncak asli', puncak.toFixed(3));
