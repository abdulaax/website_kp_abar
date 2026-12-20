# Sistem Penjadwalan Layanan dan Pendaftaran Konsultasi KUA Medan Marelan

Website sederhana berbasis HTML, CSS, JavaScript, dan Bootstrap 5 (CDN) yang siap dijalankan langsung di browser maupun di-hosting gratis menggunakan GitHub Pages.

## Cara Membuka Website

1. Buka folder proyek ini (`website.kp`).
2. Klik dua kali file `index.html` untuk membukanya langsung di browser (Chrome, Edge, atau Firefox), **atau** jalankan server lokal sederhana (misalnya ekstensi *Live Server* di VS Code).
3. Halaman masyarakat (`Beranda`, `Jadwal Layanan`, `Daftar Konsultasi`, `Cek Status`) dapat langsung digunakan tanpa login.

## Akun Contoh untuk Login

Buka menu **Login** (`login.html`), lalu gunakan salah satu akun contoh berikut:

| Peran | Username | Password | Halaman Tujuan |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `12345` | `admin/dashboard.html` (akses penuh + Reset Data Contoh) |
| **Petugas** | `petugas1` | `12345` | `admin/dashboard.html` (verifikasi, kelola jadwal, rekap) |
| **Kepala KUA** | `kepalakua` | `12345` | `admin/rekap.html` (hanya lihat & cetak rekap) |

> **Catatan Penyimpanan Data:** Website ini berjalan tanpa server/database eksternal. Seluruh data (`pengguna`, `layanan`, `jadwal`, `pendaftaran`) disimpan di `localStorage` browser masing-masing pengguna, sedangkan status login disimpan di `sessionStorage`. Jika ingin mengembalikan data awal, login sebagai `admin` lalu klik tombol **Reset Data Contoh** di halaman Dashboard.

## Cara Upload ke GitHub dan Mengaktifkan GitHub Pages

1. Buat repository baru di GitHub (misalnya `kua-medan-marelan`).
2. Upload seluruh file dan folder proyek ini (`index.html`, `admin/`, `css/`, `js/`, `README.md`, dll.) ke branch `main`.
3. Di halaman repository GitHub, buka menu **Settings** > **Pages**.
4. Pada bagian **Build and deployment** > **Source**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu 1–3 menit, lalu link website GitHub Pages akan muncul di bagian atas halaman Settings > Pages.
