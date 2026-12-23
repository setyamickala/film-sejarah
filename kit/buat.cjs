// buat.cjs - merender film dari <proyek>/film.json dan <proyek>/fr/.
//   node kit/buat.cjs cek   <proyek>
//   node kit/buat.cjs sheet <proyek> <keluar.jpg> <detik,detik,...>
//   node kit/buat.cjs video <proyek> <keluar.mp4> [audio.wav]
// Butuh: puppeteer-core (npm i puppeteer-core, atau NODE_PATH), Chrome/Chromium (CHROME=/jalur/chrome kalau tidak di tempat biasa), ffmpeg.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
function butuh(nama) { try { return require(nama); } catch (e) { for (const d of (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean)) { try { return require(path.join(d, nama)); } catch (e2) { /* coba berikutnya */ } } console.error(`Modul "${nama}" belum ada. Jalankan: npm i ${nama}`); process.exit(2); } }
function chrome() { const c = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].filter(Boolean); const ada = c.find(p => fs.existsSync(p)); if (!ada) { console.error('Chrome tidak ketemu. Set CHROME=/jalur/ke/chrome'); process.exit(2); } return ada; }
(async () => { const [mode, proyekArg, out, arg4] = process.argv.slice(2); if (!['cek', 'sheet', 'video'].includes(mode) || !proyekArg) { console.error('pakai: node kit/buat.cjs cek|sheet|video <proyek> [keluar] [detik,... | audio.wav]'); process.exit(2); }
  const proyek = path.resolve(proyekArg), cfg = JSON.parse(fs.readFileSync(path.join(proyek, 'film.json'), 'utf8')), pp = butuh('puppeteer-core');
  for (const s of cfg.potong || []) if (s.jenis === 'klip' && s.frame == null) { const d = path.join(proyek, 'fr', String(s.klip)); if (fs.existsSync(d)) { const n = fs.readdirSync(d).filter(x => /^\d{4}\.jpg$/.test(x)).length; if (n) s.frame = n; } }
  const b = await pp.launch({ executablePath: chrome(), headless: true, protocolTimeout: 600000, args: ['--allow-file-access-from-files', '--force-color-profile=srgb', '--disable-web-security'] });
  const p = await b.newPage(); let gagal = 0; p.on('pageerror', e => { gagal = 1; console.error('ERR', e.message); });
  await p.goto('file://' + path.join(__dirname, 'film.html')); const info = await p.evaluate((cfg, base) => mulai(cfg, base), cfg, 'file://' + proyek + '/');
  if (info.salah.length) { console.error('film.json bermasalah:\n- ' + info.salah.join('\n- ')); await b.close(); process.exit(1); }
  // bahan yang dirujuk harus ada di disk sebelum render panjang dimulai
  const hilang = []; for (const s of cfg.potong) { if (s.jenis === 'klip' && !fs.existsSync(path.join(proyek, 'fr', s.klip, '0000.jpg'))) hilang.push('fr/' + s.klip + '/'); for (const k of ['img', 'kiri', 'kanan']) if (s[k] && !fs.existsSync(path.join(proyek, /\.(jpe?g|png|webp)$/i.test(s[k]) ? s[k] : `fr/${s[k]}.jpg`))) hilang.push(s[k]); for (const q of s.panel || []) if (!fs.existsSync(path.join(proyek, `fr/${q[0]}.jpg`))) hilang.push(q[0]); }
  if (hilang.length) { console.error('Bahan belum ada (jalankan scripts/siapkan.sh): ' + [...new Set(hilang)].join(', ')); await b.close(); process.exit(1); }
  if (mode === 'cek') console.log(`OK film.json: ${cfg.potong.length} potongan, ${info.total} frame, ${info.fps} fps, ${(cfg.teks || []).length} teks`);
  if (mode === 'sheet') { const ts = String(arg4 || '').split(',').map(Number).filter(x => !isNaN(x)); if (!out || !ts.length) { console.error('sheet butuh <keluar.jpg> dan daftar detik'); process.exit(2); } const kol = Math.min(5, ts.length);
    const dd = await p.evaluate(async (ts, kol, fps) => { const w = 640, h = 360, k = document.createElement('canvas'); k.width = kol * w; k.height = Math.ceil(ts.length / kol) * h; const x = k.getContext('2d'); for (let i = 0; i < ts.length; i++) { const r = await render(Math.round(ts[i] * fps)); const px = (i % kol) * w, py = Math.floor(i / kol) * h; x.drawImage(document.getElementById('c'), px, py, w, h); x.fillStyle = '#ffeb3b'; x.font = 'bold 18px sans-serif'; x.fillText(`${r.shot} ${ts[i]} d`, px + 8, py + 22); } return k.toDataURL('image/jpeg', .9); }, ts, kol, info.fps);
    fs.writeFileSync(out, Buffer.from(dd.split(',')[1], 'base64')); console.log('OK', out); }
  if (mode === 'video') { if (!out) { console.error('video butuh <keluar.mp4>'); process.exit(2); } fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    const a = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(info.fps), '-i', '-']; if (arg4) a.push('-i', arg4);
    a.push('-vf', 'scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-r', String(info.fps), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-x264-params', 'colorprim=bt709:transfer=bt709:colormatrix=bt709', '-frames:v', String(info.total));
    if (arg4) a.push('-c:a', 'aac', '-b:a', '256k', '-t', String(cfg.detik || 60)); a.push('-movflags', '+faststart', out);
    const ff = spawn('ffmpeg', a, { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < info.total; f++) { const dd = await p.evaluate(async f => { await render(f); return document.getElementById('c').toDataURL('image/jpeg', .95); }, f); if (!ff.stdin.write(Buffer.from(dd.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (f % 240 === 0) console.log(`${Math.round(f / info.total * 100)}%`); }
    ff.stdin.end(); const kode = await new Promise(r => ff.on('close', r)); if (kode) { console.error('ffmpeg gagal, kode', kode); gagal = 1; } else console.log('OK', out); }
  await b.close(); process.exit(gagal); })();
