<div align="center">

# 🌿 01labstudio — Official Profile & Curated Thrift Platform
**Proyek Akhir Mata Kuliah Pemrograman Web (ER234302) — Kelas M**  
*Departemen Sistem Informasi — Institut Teknologi Sepuluh Nopember*

[![Vercel Deployment](https://img.shields.io/badge/Deployment-Vercel-black?style=for-the-badge&logo=vercel)](https://01labstudio.vercel.app/)
[![Database Supabase](https://img.shields.io/badge/Database-PostgreSQL%20(Supabase)-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![Frontend Stack](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20JS%20ES6+-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#-teknologi--arsitektur)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](#)

<p align="center">
  Platform profil web interaktif untuk UMKM fashion preloved terkurasi di Gresik, menghadirkan katalog cepat (&le; 2 klik menuju transaksi Shopee / WhatsApp), sistem moderasi testimoni real-time, serta pelacak klik analitik ramah privasi.
</p>

[🌐 Live Demo Website](https://01labstudio.vercel.app/) • [🔐 Panel Admin Mitra](https://01labstudio.vercel.app/admin/login.html) • [📑 Log Aktivitas AI](AI-LOG.md)

</div>

---

## 📌 Daftar Isi
- [Latar Belakang & Profil Mitra](#-latar-belakang--profil-mitra)
- [Tim Pengembang (Kelompok 5)](#-tim-pengembang-kelompok-5)
- [Fitur Utama Sistem](#-fitur-utama-sistem)
- [Teknologi & Arsitektur](#-teknologi--arsitektur)
- [Skema Basis Data (PostgreSQL)](#-skema-basis-data-postgresql)
- [Struktur Direktori](#-struktur-direktori)
- [Panduan Instalasi & Menjalankan Lokal](#-panduan-instalasi--menjalankan-lokal)
- [Konfigurasi Basis Data (Supabase)](#-konfigurasi-basis-data-supabase)
- [Deployment Vercel](#-deployment-vercel)

---

## 🏬 Latar Belakang & Profil Mitra

**01labstudio** adalah unit usaha mikro (UMKM) yang berdiri sejak tahun 2019 di Kawasan Gresik Kota Baru (GKB), berfokus pada kurasi pakaian vintage, streetwear preloved siap pakai (*deep sanitized laundry*), serta parfum preloved original hasil kolaborasi bersama `@sotdna.id`.

### Informasi Mitra:
- **Nama Usaha:** 01labstudio (Est. 2019)
- **Pemilik / Narahubung:** Daffa Fairuz Izaz, S.Tr.T.
- **Lokasi Studio:** Jl. Tanjung Hulu II No.13 GKB, Manyar, Gresik, Jawa Timur
- **Kanal Penjualan Utama:**
  - 🛍️ **Shopee Official:** [01labstudio](https://shopee.co.id/01labstudio)
  - 💬 **WhatsApp Atelier:** [+62 823-3296-6651](https://wa.me/6282332966651)
  - 📸 **Instagram:** [@01labstudio](https://instagram.com/01labstudio) & [@sotdna.id](https://instagram.com/sotdna.id)

---

## 👥 Tim Pengembang (Kelompok 5)

| Foto / Inisial | Nama Lengkap | NRP | Peran Utama | Kontak |
|:---:|:---|:---:|:---|:---|
| 🎨 | **Ahmad Zaidaan** | `5053251021` | **UI/UX Designer** | [Email](mailto:zaidaan.college@gmail.com) |
| 🛡️ | **Muhammad Fakhry Ziyad Dhiyaulhaq** | `5053251025` | **Ketua Tim & Back End** | [Email](mailto:fakhryziyadd@gmail.com) |
| 💻 | **Azendra Kenar Arviant** | `5053251035` | **Front End Developer** | [Email](mailto:kenarviant1@gmail.com) |

> **Dosen Pengampu:** Muhammad Alfian  
> **Mata Kuliah:** Pemrograman Web (ER234302) — Kelas M  
> **Tanggal Pengajuan Proposal:** 13 November 2026  

---

## ✨ Fitur Utama Sistem

### 1. Sisi Pengunjung (Etalase Publik)
* **Direct 2-Click Checkout**: Navigasi cepat dari landing page menuju transaksi checkout Shopee atau konsultasi ukuran via WhatsApp (&le; 2 klik).
* **Kategori Kartu Langsung**: 6 kartu kategori terpopuler (*Hoodie Tjakep, Sweatshirt Hangat, Kerapihan, T-shirt Pintek, Jacket Nyentil, Sepatu Mbois*) yang otomatis me-redirect ke koleksi spesifik Shopee dengan anchor `#product_list`.
* **Filter Rating Dinamis (Client-Side)**: Pengunjung dapat memfilter testimoni (Semua, 5★, 4★, 3★) secara instan tanpa reload halaman.
* **Formulir Testimoni Interaktif**: Dilengkapi validasi form on-page, batasan karakter, serta proteksi device (*1 perangkat hanya dapat memberi ulasan satu kali*).
* **FAQ Accordion**: Komponen tanya-jawab interaktif dengan animasi expand-collapse yang mulus.
* **Desain Responsif 360px**: Dioptimalkan penuh untuk tampilan perangkat seluler (*mobile-first*), tablet, hingga layar desktop lebar.

### 2. Sisi Administrator (Owner Mitra)
* **Autentikasi Sesi**: Gerbang login aman untuk pemilik toko (`/admin/login.html`).
* **Moderasi Testimoni Multi-Status**: Kemampuan meninjau ulasan masuk dengan status *Menunggu*, menyetujui (*Disetujui*), atau menolak (*Ditolak*).
* **Pengaturan Konten & Kontak Terpusat**: Form untuk memperbarui link WhatsApp, Shopee, Instagram, alamat fisik, dan deskripsi *Tentang Kami* yang langsung tersinkronisasi ke seluruh tombol situs.
* **Trafik Klik Analitik Ramah Privasi**: Perekam frekuensi klik tombol Shopee, WhatsApp, dan Instagram tanpa menyimpan alamat IP atau data pribadi pengunjung.

---

## 🛠️ Teknologi & Arsitektur

Arsitektur aplikasi mengadopsi standar **Jamstack (JavaScript, APIs, and Markup)** dengan pemisahan client dan data store yang bersih:

```
[ Pengunjung / Browser ]
         │
         ├───> [ Vanilla HTML5, CSS3, JS ES6+ ] ── (Static Assets via Vercel Edge CDN)
         │
         ├───> [ Dual-Mode Database Layer ]
                     │
                     ├── [ Mode Online ]  ──> Supabase PostgreSQL (REST API & BaaS)
                     └── [ Mode Offline ] ──> LocalStorage Fallback Adapter
```

* **Frontend Engine**: Pure Vanilla HTML5, CSS3 (Custom Design Tokens, Flexbox & CSS Grid), ES6+ JavaScript.
* **Backend as a Service (BaaS)**: **Supabase** (PostgreSQL 15+).
* **Dual-Mode Adapter Pattern**: Website tetap berfungsi 100% offline via `localStorage` jika koneksi database cloud sedang tidak terhubung.
* **Cloud Hosting & CDN**: **Vercel** dengan konfigurasi rewrites dan asset caching.

---

## 🗄️ Skema Basis Data (PostgreSQL)

Skema database dirancang efisien dan terstruktur pada file [`database/schema.sql`](database/schema.sql):

```sql
-- 1. Testimoni Pelanggan
testimonials (
    testimonial_id BIGSERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
    isi TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'menunggu', -- 'menunggu' | 'disetujui' | 'ditolak'
    dibuat_pada TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Konten Profil & Tautan Toko
contents (
    content_id VARCHAR(50) PRIMARY KEY,    -- 'tentang_kami', 'link_whatsapp', dll.
    isi TEXT NOT NULL,
    diubah_pada TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tanya Jawab (FAQ)
faqs (
    faq_id BIGSERIAL PRIMARY KEY,
    pertanyaan TEXT NOT NULL,
    jawaban TEXT NOT NULL,
    urutan INTEGER DEFAULT 0
);

-- 4. Akun Admin Mitra
admins (
    admin_id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
);

-- 5. Rekap Analitik Tombol
analytics (
    analytics_id BIGSERIAL PRIMARY KEY,
    tujuan VARCHAR(50) NOT NULL,           -- 'shopee' | 'whatsapp' | 'instagram'
    dibuat_pada TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 📁 Struktur Direktori

```text
pweb-finalproject/
├── admin/                         # Area Panel Pengelolaan Mitra
│   ├── index.html                 # Dashboard moderasi testimoni & analitik
│   └── login.html                 # Halaman login administrator
├── assets/                        # Sumber Daya Statis
│   ├── css/
│   │   ├── admin.css              # Tata letak visual panel admin
│   │   └── style.css              # Sistem desain utama (responsif mobile-first)
│   ├── images/                    # Asset ikonografi dan media toko
│   └── js/
│       ├── admin.js               # Kontrol logika dashboard & autentikasi
│       ├── main.js                # Event listener DOM, drawer mobile, & FAQ
│       ├── supabase-client.js     # Driver koneksi Supabase & LocalStorage adapter
│       ├── testimoni.js           # Filter ulasan, validasi form, & limit 1 device
│       └── tracker.js             # Telemetri pelacak klik non-intrusif
├── database/
│   └── schema.sql                 # Definisi DDL PostgreSQL & data pemula (seed)
├── .env.example                   # Contoh konfigurasi kredensial cloud
├── AI-LOG.md                      # Log transparansi pemanfaatan AI kelompok
├── index.html                     # Halaman landing page publik utama
├── README.md                      # Dokumentasi komprehensif repositori
└── vercel.json                    # Konfigurasi deployment & header Vercel
```

---

## 🚀 Panduan Instalasi & Menjalankan Lokal

Proyek ini dibangun tanpa kompilasi (*zero build step*), sehingga dapat langsung dijalankan di lingkungan lokal:

### Prasyarat
* Peramban modern (Google Chrome, Mozilla Firefox, Microsoft Edge, atau Safari).
* Python 3.x **atau** Node.js *(opsional, untuk local server)*.

### Langkah Menjalankan:
1. **Clone Repositori**:
   ```bash
   git clone https://github.com/Distruck-lorem/01labstudio.git
   cd 01labstudio
   ```

2. **Jalankan Local Server**:
   * *Opsi A (Python 3)*:
     ```bash
     python -m http.server 8000
     ```
   * *Opsi B (Node.js / npx)*:
     ```bash
     npx serve .
     ```
   * *Opsi C (VS Code)*:
     Gunakan ekstensi **Live Server** lalu klik *Go Live*.

3. **Akses di Browser**:
   * Halaman Publik: `http://localhost:8000/index.html`
   * Portal Admin: `http://localhost:8000/admin/login.html`

### 🔑 Kredensial Administrator Bawaan:
* **Username**: `admin`
* **Password**: `admin123`

---

## ☁️ Konfigurasi Basis Data (Supabase)

Proyek ini telah dikonfigurasi untuk terhubung langsung dengan Supabase PostgreSQL:

1. Buat proyek baru di [Supabase Dashboard](https://supabase.com).
2. Buka tab **SQL Editor**, salin seluruh perintah dari [`database/schema.sql`](database/schema.sql), lalu klik **Run**.
3. Buka **Project Settings** &rarr; **Data API**, salin **Project URL** dan **anon public key**.
4. Buka berkas [`assets/js/supabase-client.js`](assets/js/supabase-client.js), pastikan nilai konfigurasi telah terisi:
   ```javascript
   const SUPABASE_CONFIG = {
       url: window.ENV_SUPABASE_URL || 'https://YOUR_PROJECT_ID.supabase.co',
       anonKey: window.ENV_SUPABASE_ANON_KEY || 'YOUR_ANON_KEY_HERE'
   };
   ```

---

## 🌐 Deployment Vercel

Aplikasi ini telah teroptimasi untuk deployment instan di platform **Vercel**:
1. Hubungkan akun GitHub Anda ke Vercel.
2. Impor repositori `01labstudio`.
3. Biarkan pengaturan build kosong (*Root Directory: `./`*).
4. Klik **Deploy**. Routing SPA dan pengalihan path ditangani secara otomatis oleh [`vercel.json`](vercel.json).

---

<div align="center">
  <sub>Dikembangkan dengan penuh dedikasi oleh Kelompok 5 untuk Pemrograman Web ITS & Mitra 01labstudio.</sub>
</div>
