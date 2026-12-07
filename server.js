require('dotenv').config();
const express = require('express');
const multer = require('multer');
const os = require('os');
const { simpan, daftar, ambil, BUCKET } = require('./lib/storage');

const app = express();
require('./lib/auth')(app, { brand: 'Klinik Sehat Terpadu', warna: '#0b5d57', slogan: 'Hasil laboratorium dan radiologi pasien tersimpan aman dan bisa dibuka dokter kapan saja.', aksi: {'/unggah':'Mengunggah berkas medis'}, hero: "<section class=\"hero\"><div class=\"hin\"><div><h2>Layanan Penunjang Medis</h2><p>Hasil laboratorium dan radiologi pasien tersimpan aman dan bisa dibuka dokter kapan saja.</p><div class=\"chips\"><span>Lab 24 jam</span><span>Radiologi</span><span>Terakreditasi Paripurna</span></div></div><svg viewBox=\"0 0 150 150\"><rect x=\"55\" y=\"20\" width=\"40\" height=\"110\" rx=\"6\"/><rect x=\"20\" y=\"55\" width=\"110\" height=\"40\" rx=\"6\"/></svg></div></section>", heroBefore: "<div class=\"layout\">", css: ":root{--a:#0b5d57}\nbody{background-color:inherit;background-image:radial-gradient(color-mix(in srgb,var(--a) 14%,transparent) 1px,transparent 1.4px);background-size:20px 20px}\n.hero{position:relative;overflow:hidden;color:#fff;background:linear-gradient(120deg,var(--a) 0%,color-mix(in srgb,var(--a) 55%,#000) 100%);padding:30px 24px}\n.hero::before{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.06) 0 2px,transparent 2px 16px);pointer-events:none}\n.hero::after{content:\"\";position:absolute;right:-80px;top:-120px;width:420px;height:420px;border-radius:50%;background:rgba(255,255,255,.08)}\n.hero .hin{position:relative;z-index:1;max-width:1100px;margin:auto;display:flex;justify-content:space-between;align-items:center;gap:24px}\n.hero h2{margin:0 0 6px;font-size:28px;letter-spacing:-.3px}.hero p{margin:0;opacity:.92;max-width:600px}\n.hero .chips span{display:inline-block;margin:14px 8px 0 0;padding:4px 12px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);border-radius:999px;font-size:12px}\n.hero svg{width:140px;height:140px;flex:none;fill:#fff;opacity:.92;filter:drop-shadow(0 6px 14px rgba(0,0,0,.25))}\n.hero.barca{background:repeating-linear-gradient(90deg,#a50044 0 70px,#004d98 70px 140px)}\n.hero.barca::before{background:linear-gradient(90deg,rgba(10,20,50,.82) 0%,rgba(10,20,50,.55) 55%,rgba(10,20,50,.15) 100%)}\n.hero.barca h2{color:#edbb00}\nfieldset,table,.box,.item,.receipt,.course,.blk,aside .bx,.note,.msg,.week{border-radius:8px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 8px 22px rgba(0,0,0,.06)}\ntable{overflow:hidden}.week{border-radius:0}\n.item{border-top:3px solid var(--a)}.course .k{border-radius:8px}\n@media(max-width:800px){.hero svg{display:none}}\n\nh1{font-size:22px;font-weight:700;letter-spacing:-.2px}\nfieldset,.box,aside .bx,.side .blk,.blk{background:#fff;border:0!important;border-radius:12px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 10px 26px rgba(0,0,0,.07)}\nfieldset{padding:20px 20px 22px}\nlegend{background:var(--a);color:#fff;padding:4px 14px;border-radius:99px;font-size:12px;letter-spacing:.3px}\ninput,select{border:1px solid #d6dae1!important;border-radius:8px!important;padding:9px 10px!important;background:#fbfcfd;transition:box-shadow .15s,border-color .15s}\ninput:focus,select:focus{outline:none;border-color:var(--a)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--a) 18%,transparent);background:#fff}\nbutton{border-radius:8px!important;box-shadow:0 4px 12px color-mix(in srgb,var(--a) 28%,transparent);transition:transform .1s,filter .1s}\nbutton:hover{transform:translateY(-1px);filter:brightness(1.07)}\n.qty button{box-shadow:none;border-radius:6px!important}\ntable{background:#fff;border:0!important;border-radius:12px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.05),0 10px 26px rgba(0,0,0,.07)}\nth{background:color-mix(in srgb,var(--a) 9%,#fff)!important;color:color-mix(in srgb,var(--a) 70%,#000)!important;text-transform:uppercase;letter-spacing:.5px;font-size:11px!important}\ntr:nth-child(even) td{background:#fafbfc}tr:hover td{background:color-mix(in srgb,var(--a) 6%,#fff)}\naside .bx h3,.box h3{background:linear-gradient(90deg,var(--a),color-mix(in srgb,var(--a) 62%,#000))!important;color:#fff!important;border:0!important;border-radius:12px 12px 0 0}\n.side h4,.blk h4{color:var(--a)!important;letter-spacing:.6px}\n.item{border-radius:12px!important;transition:transform .15s,box-shadow .15s}.item:hover{transform:translateY(-3px);box-shadow:0 14px 28px rgba(0,0,0,.1)}\n.item .hg{font-size:16px}\n.receipt{position:relative;border-radius:6px 6px 0 0!important;background:#fffef8!important}\n.receipt::after{content:\"\";position:absolute;left:0;right:0;bottom:-10px;height:10px;background:radial-gradient(circle at 6px 0,transparent 6px,#fffef8 6.5px) repeat-x;background-size:12px 10px}\n.course{border:0!important;border-radius:12px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 10px 26px rgba(0,0,0,.07);transition:transform .15s}.course:hover{transform:translateY(-3px)}\n.course .k{background:linear-gradient(135deg,var(--a),color-mix(in srgb,var(--a) 55%,#000))!important;border-radius:12px!important;box-shadow:0 6px 14px color-mix(in srgb,var(--a) 35%,transparent)}\n.week{background:#fff;border:0!important;border-bottom:1px solid #eef0f3!important}.week:first-of-type{border-radius:12px 12px 0 0}\n.note,.msg{border-radius:10px}\nnav.side{border-radius:0 0 12px 0}nav.side a.on{background:color-mix(in srgb,var(--a) 10%,#fff)!important;border-left:3px solid var(--a);font-weight:600}\n.tag,.pill{border-radius:99px!important;background:color-mix(in srgb,var(--a) 10%,#fff)!important;border:0!important;color:color-mix(in srgb,var(--a) 75%,#000)!important;padding:2px 10px!important}\n.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:0 0 18px}\n.stats div{background:#fff;border-radius:12px;padding:14px 16px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 10px 26px rgba(0,0,0,.07);border-left:4px solid var(--a)}\n.stats b{display:block;font-size:24px;color:var(--a)}.stats span{font-size:12px;color:#6b7280}\n" });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname + '/public'));

const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tgl = d => new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

function halaman(isi) {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>SIMRS Klinik Sehat Terpadu</title><link rel="stylesheet" href="/style.css"></head><body>
  <div class="top"><div class="brand"><span class="cross"></span>Klinik Sehat Terpadu</div>
  <div class="meta">SIMRS &middot; Modul Penunjang Medis<br>Server ${esc(os.hostname())} &middot; Penyimpanan ${esc(BUCKET)}</div></div>
  <div class="layout"><nav class="side">
    <div class="grp">Pelayanan</div><a href="#">Pendaftaran</a><a href="#">Rawat Jalan</a>
    <div class="grp">Penunjang</div><a class="on" href="/">Hasil Lab &amp; Radiologi</a><a href="#">Farmasi</a>
    <div class="grp">Sistem</div><a href="/health">Status Server</a>
  </nav><main>${isi}</main></div></body></html>`;
}

app.get('/', async (req, res) => {
  let baris = '', info = req.query.ok ? '<div class="note">Berkas tersimpan ke penyimpanan berkas medis.</div>' : '';
  try {
    const objek = await daftar('pasien/');
    baris = objek.map(o => {
      const [, rm, f] = o.Key.split('/');
      const [jenis, nama] = f.split('-');
      return `<tr><td class="rm">${esc(rm)}</td><td>${esc(nama.replace(/_/g, " "))}</td>
        <td><span class="pill ${jenis === 'Radiologi' ? 'rad' : 'lab'}">${esc(jenis)}</span></td>
        <td>${tgl(o.LastModified)}</td><td>${(o.Size / 1024).toFixed(1)} KB</td>
        <td><a href="/unduh?key=${encodeURIComponent(o.Key)}">Unduh</a></td></tr>`;
    }).join('') || '<tr><td colspan="6" style="color:#5f6f6e">Belum ada berkas penunjang.</td></tr>';
  } catch (e) {
    info = `<div class="note err"><b>Penyimpanan berkas tidak dapat dihubungi.</b><br>${esc(e.name || '')}: ${esc(e.message)}</div>`;
  }
  res.send(halaman(`
    <h1>Hasil Laboratorium &amp; Radiologi</h1><p class="sub">Unggah dan arsipkan berkas penunjang pasien.</p>${info}
    <form method="post" action="/unggah" enctype="multipart/form-data"><fieldset><legend>Unggah Berkas Baru</legend>
      <div class="row">
        <div><label>No. Rekam Medis</label><input name="rm" placeholder="RM-000123" required></div>
        <div><label>Nama Pasien</label><input name="nama" required></div>
        <div><label>Jenis Pemeriksaan</label><select name="jenis"><option>Laboratorium</option><option>Radiologi</option></select></div>
        <div><label>Berkas (PDF/gambar, maks 10 MB)</label><input type="file" name="berkas" accept=".pdf,image/*" required></div>
      </div><div class="actions"><button>Simpan Berkas</button></div></fieldset></form>
    <table><tr><th>No. RM</th><th>Pasien</th><th>Jenis</th><th>Diunggah</th><th>Ukuran</th><th></th></tr>${baris}</table>`));
});

app.post('/unggah', upload.single('berkas'), async (req, res) => {
  try {
    const rm = (req.body.rm || 'RM-000').replace(/[^A-Za-z0-9-]/g, '');
    const nama = (req.body.nama || 'Pasien').replace(/[^A-Za-z0-9 ]/g, '').replace(/ /g, '_');
    const asli = req.file.originalname.replace(/[^A-Za-z0-9._]/g, '_');
    await simpan(`pasien/${rm}/${req.body.jenis}-${nama}-${Date.now()}_${asli}`, req.file.buffer, req.file.mimetype);
    res.redirect('/?ok=1');
  } catch (e) {
    res.status(500).send(halaman(`<h1>Unggah gagal</h1><div class="note err">${esc(e.name || '')}: ${esc(e.message)}</div><a href="/">&larr; Kembali</a>`));
  }
});

app.get('/unduh', async (req, res) => {
  try {
    const o = await ambil(req.query.key);
    res.setHeader('Content-Type', o.ContentType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${req.query.key.split('_').pop()}"`);
    o.Body.pipe(res);
  } catch (e) { res.status(404).send('Berkas tidak ditemukan'); }
});

app.get('/health', (req, res) => res.json({ status: 'ok', host: os.hostname() }));
app.listen(PORT, HOST, () => console.log(`Klinik berjalan di http://${HOST}:${PORT}`));
