<div align="center">

# 01labstudio — Official Profile & Curated Thrift Platform

**Proyek Akhir Mata Kuliah Pemrograman Web (ER234302) — Kelas M**  
*Departemen Sistem Informasi — Institut Teknologi Sepuluh Nopember*

[![Live on Vercel](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://01labstudio.vercel.app/)
[![Database Supabase](https://img.shields.io/badge/Database-PostgreSQL%20%26%20Storage-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![Frontend Stack](https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20JS%20ES6+-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#-teknologi--arsitektur)

Platform profil web resmi untuk UMKM curated thrift **01labstudio** (GKB Gresik). Dirancang mobile-first dengan navigasi cepat (&le; 2 klik menuju transaksi Shopee / WhatsApp), manajemen katalog kategori &amp; FAQ dinamis, moderasi testimoni pelanggan, serta analitik klik ramah privasi.

[🌐 Website Live (Vercel)](https://01labstudio.vercel.app/) • [🔐 Login Admin Mitra](https://01labstudio.vercel.app/login) • [📑 Log Aktivitas AI](AI-LOG.md)

</div>

---

## 📌 Daftar Isi
- [Latar Belakang & Profil Mitra](#-latar-belakang--profil-mitra)
- [Tim Pengembang (Kelompok 5)](#-tim-pengembang-kelompok-5)
- [Fitur Utama Sistem](#-fitur-utama-sistem)
- [Teknologi & Arsitektur](#-teknologi--arsitektur)
- [Skema Basis Data & Storage (Supabase)](#-skema-basis-data--storage-supabase)
- [Struktur Direktori](#-struktur-direktori)
- [Menjalankan Secara Lokal](#-menjalankan-secara-lokal)
- [Konfigurasi Supabase & Deployment Vercel](#-konfigurasi-supabase--deployment-vercel)

---

## 🏬 Latar Belakang & Profil Mitra

**01labstudio** adalah UMKM fashion preloved yang berdiri sejak tahun 2019 di Kawasan Gresik Kota Baru (GKB), berfokus pada kurasi pakaian vintage dan streetwear siap pakai (*deep sanitized laundry*).

- **Nama Usaha:** 01labstudio (Est. 2019)
- **Pemilik / Narahubung:** Daffa Fairuz Izaz, S.Tr.T.
- **Lokasi Studio:** Jl. Tanjung Hulu II No.13 GKB, Gresik, Jawa Timur
- **Kanal Resmi:**
  - **Shopee:** [shopee.co.id/01labstudio](https://shopee.co.id/01labstudio)
  - **WhatsApp:** [+62 823-3296-6651](https://wa.me/6282332966651)
  - **Instagram:** [@01labstudio](https://instagram.com/01labstudio)
  - **Threads:** [@01labstudio](https://www.threads.com/@01labstudio)

---

## 👥 Tim Pengembang (Kelompok 5)

| Nama Lengkap | NRP | Peran Utama | Kontak |
|:---|:---:|:---|:---|
| **Ahmad Zaidaan** | `5053251021` | UI/UX Designer | [Email](mailto:zaidaan.college@gmail.com) |
| **Muhammad Fakhry Ziyad Dhiyaulhaq** | `5053251025` | Ketua Tim & Back End | [Email](mailto:fakhryziyadd@gmail.com) |
| **Azendra Kenar Arviant** | `5053251035` | Front End Developer | [Email](mailto:kenarviant1@gmail.com) |

> **Dosen Pengampu:** Muhammad Alfian  
> **Mata Kuliah:** Pemrograman Web (ER234302) — Kelas M  
> **Tanggal Pengajuan Proposal:** 13 November 2026

---

## ✨ Fitur Utama Sistem

### 1. Halaman Publik Pengunjung (`index.html`)
* **Direct 2-Click Redirect**: Akses langsung dari landing page menuju toko Shopee atau chat WhatsApp admin dalam &le; 2 klik.
* **Kategori Pilihan Dinamis**: Kartu kategori (*Hoodie Tjakep, Sweatshirt Hangat, Kerapihan, T-shirt Pintek, Jacket Nyentil, Sepatu Mbois*, hingga maks. 9 kategori) yang otomatis mengarahkan ke koleksi Shopee dengan anchor `#product_list`.
* **Filter & Kirim Testimoni**: Filter rating instan (*Semua, 5★, 4★, 3★*) tanpa reload, modal ulasan dengan rating bintang &amp; pesan opsional, serta pembatasan **1 perangkat = 1 ulasan** via `localStorage`.
* **FAQ Accordion &amp; Profil Dinamis**: Daftar tanya-jawab interaktif serta teks *Tentang Kami* dan tautan kontak yang tersinkronisasi langsung dari database.
* **Responsif Mobile-First (360px+)**: Mendukung tampilan mobile, tablet, hingga desktop lengkap dengan drawer navigasi.

### 2. Panel Admin Mitra (`/login` &rarr; `/admin`)
* **Autentikasi Database (RPC)**: Verifikasi login ke tabel `admins` melalui fungsi PostgreSQL `verify_admin_login` (`SECURITY DEFINER` + hash SHA-256), dilengkapi guard sesi `sessionStorage`.
* **Moderasi Testimoni**: Filter status (*Semua, Menunggu, Disetujui*), ubah status tampil, atau hapus ulasan.
* **Kelola Kategori Pilihan + Upload Foto Galeri**: Tambah, edit, atur urutan, dan hapus kategori (maks. 9), termasuk fitur upload foto langsung dari galeri perangkat dengan kompresi otomatis menuju **Supabase Storage** (`category-images`).
* **Kelola Tanya Jawab (FAQ)**: CRUD FAQ dinamis (maks. 8 FAQ, validasi karakter 150/500).
* **Editor Konten &amp; Kontak**: Pembaruan teks *Tentang Kami*, alamat operasional, link Shopee, WhatsApp, dan Instagram secara terpusat.
* **Analytics Ramah Privasi**: Rekap jumlah klik tombol Shopee, WhatsApp, dan Instagram tanpa menyimpan alamat IP pengunjung.

---

## 🛠️ Teknologi & Arsitektur

Aplikasi dibangun tanpa *build step* (**Zero-Build Jamstack**) agar ringan, cepat, dan mudah dipelihara:

```text
[ Browser Pengunjung / Admin ]
         │
         ├──► [ Static Frontend ] ── HTML5, CSS3, ES6+ JS (Vercel Edge Network)
         │
         └──► [ window.DB Adapter (assets/js/supabase-client.js) ]
                     ├── Mode Online  ──► Supabase PostgreSQL + RPC + Storage
                     └── Mode Offline ──► LocalStorage Cache & Fallback Adapter
```

* **Frontend:** Vanilla HTML5, CSS3, dan JavaScript ES6+ (`Plus Jakarta Sans`).
* **Backend as a Service (BaaS):** Supabase (PostgreSQL, Row Level Security, RPC `SECURITY DEFINER`, dan Object Storage).
* **Deployment:** Vercel (`cleanUrls: true`, URL rewrite `/login` &rarr; `/admin/login.html`, dan security headers pada [`vercel.json`](vercel.json)).

---

## 🗄️ Skema Basis Data & Storage (Supabase)

Seluruh DDL, indeks, data awal (*seed*), fungsi RPC, dan kebijakan **Row Level Security (RLS)** tersedia lengkap pada [`database/schema.sql`](database/schema.sql):

| Entitas | Jenis | Fungsi |
|:---|:---|:---|
| `testimonials` | Tabel PostgreSQL | Menyimpan ulasan pembeli, rating `1–5`, dan status moderasi (`menunggu`, `disetujui`, `ditolak`). |
| `contents` | Tabel PostgreSQL | Menyimpan teks *Tentang Kami*, alamat operasional, serta tautan Shopee, WhatsApp, dan Instagram. |
| `faqs` | Tabel PostgreSQL | Menyimpan daftar pertanyaan dan jawaban FAQ beserta urutan tampilnya. |
| `categories` | Tabel PostgreSQL | Menyimpan judul, deskripsi, URL foto, link koleksi Shopee, dan urutan kartu kategori. |
| `admins` | Tabel PostgreSQL | Menyimpan akun administrator terproteksi RLS (verifikasi via RPC `verify_admin_login`). |
| `analytics` | Tabel PostgreSQL | Mencatat klik tombol (`whatsapp`, `instagram`, `shopee`) tanpa menyimpan data pribadi/IP. |
| `category-images` | Storage Bucket (Public) | Menyimpan file foto kategori yang diunggah dari galeri admin (maks. 5 MB, JPG/PNG/WebP/GIF). |

---

## 📁 Struktur Direktori

```text
pweb-finalproject/
├── admin/
│   ├── index.html                 # Dashboard admin (moderasi, kategori, FAQ, kontak, analytics)
│   └── login.html                 # Halaman login administrator mitra
├── assets/
│   ├── css/
│   │   ├── admin.css              # Stylesheet panel admin & modal kelola konten
│   │   └── style.css              # Stylesheet halaman publik (mobile-first 360px+)
│   ├── icons/                     # Aset ikon SVG (logo brand, sosial media, bintang, aksi)
│   ├── images/                    # Gambar hero, favicon, dan aset kategori bawaan
│   └── js/
│       ├── admin.js               # Logika autentikasi & CRUD panel admin
│       ├── main.js                # Navigasi mobile, render kategori/konten/FAQ, & modal
│       ├── supabase-client.js     # Adapter Supabase PostgreSQL/Storage & LocalStorage fallback
│       ├── testimoni.js           # Filter rating, validasi form, & proteksi 1 device
│       └── tracker.js             # Pencatat klik tombol ke analytics
├── database/
│   └── schema.sql                 # Skema PostgreSQL, seed data, RPC login, Storage & RLS
├── AI-LOG.md                      # Log penggunaan AI selama pengembangan proyek
├── index.html                     # Landing page publik 01labstudio
├── README.md                      # Dokumentasi proyek
└── vercel.json                    # Konfigurasi cleanUrls, rewrite, dan header Vercel
```

---

## 🚀 Menjalankan Secara Lokal

1. **Clone repositori:**
   ```bash
   git clone https://github.com/Distruck-lorem/01labstudio.git
   cd 01labstudio
   ```
2. **Jalankan static server lokal** (pilih salah satu):
   ```bash
   # Menggunakan Python 3
   python -m http.server 8000

   # Atau menggunakan Node.js
   npx serve .
   ```
3. **Buka di browser:**
   * Halaman Publik: `http://localhost:8000/`
   * Login Admin: `http://localhost:8000/admin/login.html`

> **Kredensial Demo Admin:** Username `admin` • Password `admin123`

---

## ☁️ Konfigurasi Supabase & Deployment Vercel

1. **Setup Database & Storage (Supabase):**
   * Buka **Supabase Dashboard &rarr; SQL Editor**.
   * Salin seluruh isi [`database/schema.sql`](database/schema.sql) lalu jalankan (**Run**) untuk membuat 6 tabel, indeks, fungsi `verify_admin_login`, bucket `category-images`, dan seluruh policy RLS.
   * Pastikan kredensial `url` dan `anonKey` pada [`assets/js/supabase-client.js`](assets/js/supabase-client.js) sesuai dengan project Supabase Anda.
2. **Production Hosting (Vercel):**
   * Website telah ter-deploy di **[https://01labstudio.vercel.app/](https://01labstudio.vercel.app/)** langsung dari branch `main` tanpa perlu build command (`Root Directory: ./`).
   * Pengaturan URL bersih (`/login` &rarr; `/admin/login.html`) dan security headers (`X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`) diatur pada [`vercel.json`](vercel.json).

---

<div align="center">
  <sub>Kelompok 5 • Pemrograman Web (ER234302) • Departemen Sistem Informasi ITS • Mitra: 01labstudio</sub>
</div>
