# Klinik Sehat Terpadu — Modul Hasil Lab & Radiologi

Aplikasi web (Node.js + Express) untuk mengunggah hasil laboratorium dan radiologi pasien
ke **Cloud Object Storage** yang kompatibel S3 (RustFS).

## Login
Akun awal: **admin / admin123** (bisa membuka Panel Admin) dan **user / user123**.
Data pengguna dan log aktivitas disimpan di `DATA_DIR/db.json`. Panel Admin menampilkan aktivitas secara langsung (real-time).

## Kebutuhan
- Node.js 20 atau lebih baru
- Object Storage S3 (RustFS) dengan bucket **berkas-medis**

## Konfigurasi
Semua pengaturan ada di file `.env`. Sesuaikan endpoint, nama bucket, dan kredensial
dengan layanan Object Storage Anda.

## Menjalankan tanpa Docker
```
npm install
npm start
```
Aplikasi berjalan di port **8080**. Endpoint cek kesehatan: `/health`.

## Tugas
Repository ini **belum memiliki Dockerfile** dan **konfigurasinya belum benar**.
Perbaiki konfigurasi, tulis Dockerfile, lalu jalankan aplikasi sebagai container.
