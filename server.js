require('dotenv').config();
const express = require('express');
const multer = require('multer');
const os = require('os');
const { simpan, daftar, ambil, BUCKET } = require('./lib/storage');

const app = express();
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
