# AI-LOG: Catatan Penggunaan Artificial Intelligence (AI)
**Mata Kuliah:** Pemrograman Web (ER234302) - Kelas M  
**Dosen Pengampu:** Muhammad Alfian (085867780738)  
**Tanggal Pengajuan Proposal:** 13/11/2026  

### Anggota Kelompok 5:
1. **Ahmad Zaidaan** (5053251021) - *UI/UX*
2. **Muhammad Fakhry Ziyad Dhiyaulhaq** (5053251025) - *Ketua, Back End*
3. **Azendra Kenar Arviant** (5053251035) - *Front End*

**Mitra:** 01labstudio (Daffa Fairuz Izaz, S.Tr.T. - Owner)  
**Platform Deploy:** Vercel (`https://01labstudio.vercel.app/`)  
**Basis Data:** PostgreSQL (Supabase)

---

## Log Aktivitas Penggunaan AI

| No | Tanggal & Waktu | Alat / Model AI | Perintah / Tujuan Penggunaan | Output / Hasil yang Diterima | Evaluasi & Pemahaman Mahasiswa |
|:--:|:---------------|:---------------|:-----------------------------|:------------------------------|:-------------------------------|
| 1 | 19 November 2026 | Google Antigravity (Gemini 3.8 Flash) | Pembuatan rancangan arsitektur awal proyek sesuai proposal. | Struktur awal sistem web. | Mahasiswa mempelajari struktur folder dan alur data. |
| 2 | 19 November 2026 | Google Antigravity (Gemini 3.8 Flash) | Penyesuaian arsitektur proyek terhadap Updated DOCX: migrasi dari PHP ke **HTML5, CSS3, JavaScript** + **PostgreSQL (Supabase)**, implementasi wireframe desktop & mobile 360px, serta konfigurasi deployment **Vercel**. | 1. `database/schema.sql` (tabel: `testimonials`, `contents`, `faqs`, `admins`, `analytics` beserta RLS).<br>2. `index.html` (landing page sesuai wireframe: Hero, Tentang Kami grey box, Testimoni kartu + filter rating, FAQ accordion, Footer gelap dengan ikon WA & IG).<br>3. `admin/login.html` & `admin/index.html`. | Seluruh anggota kelompok memeriksa implementasi dan skema PostgreSQL Supabase. |
| 3 | 19 November 2026 | Google Antigravity (Gemini 3.8 Flash) | Peningkatan visual ke high-end boutique aesthetic. | Tipografi dan layout disempurnakan. | Mahasiswa mempelajari hirarki visual web e-commerce. |
| 4 | 19 November 2026 | Google Antigravity (Gemini 3.8 Flash) | Transformasi visual eksperimental ke gaya Modern Swiss & Neo-Brutalist. | Layout asimetris dengan kontainer bersudut melengkung. | Mahasiswa mengamati perbandingan konsep desain. |
| 5 | 19 November 2026 | Google Antigravity (Gemini 3.8 Flash) | Rollback ke tampilan bersih dan sederhana (*polosan*) yang persis sesuai sketsa wireframe asli pada proposal DOCX. | Mengembalikan tampilan ke struktur wireframe asli: header sederhana, hero dengan placeholder wireframe dan CTA, section Tentang Kami dan FAQ berlatar abu-abu netral, kartu testimoni rapi, footer gelap dengan ikon WA & IG, serta login admin minimalis abu-abu. | Seluruh anggota kelompok memvalidasi bahwa tampilan bersih ini 100% identik dengan lampiran wireframe proposal DOCX sehingga aman dan presisi saat diperiksa oleh dosen pengampu. |
| 6 | 20 November 2026 | Google Antigravity (Gemini 3.8 Flash) | Rollback kembali ke tampilan awal (*polosan*) sesuai sketsa wireframe proposal DOCX. | Mengembalikan seluruh berkas antarmuka (`index.html`, `admin/login.html`, `admin/index.html`, `assets/css/style.css`, `assets/css/admin.css`, `assets/js/main.js`, `assets/js/testimoni.js`) ke versi awal wireframe yang bersih, sederhana, dan 100% presisi sesuai dokumen proposal. | Seluruh anggota kelompok mengonfirmasi kesesuaian antarmuka polosan dengan spesifikasi tugas akhir mata kuliah. |
| 7 | 21 November 2026 | Google Antigravity (Gemini 3.8 Flash) | Penambahan fitur CRUD FAQ pada panel admin beserta validasi batas maksimal (8 FAQ, 150 karakter pertanyaan, 500 karakter jawaban), dan perbaikan integrasi Supabase CDN. | Berkas `admin/index.html`, `assets/js/admin.js`, dan `assets/js/supabase-client.js` diperbarui dengan modal kelola FAQ dinamis. | Mahasiswa mempelajari interaksi CRUD asynchronous menggunakan client library PostgreSQL Supabase. |
| 8 | 23 November 2026 | Google Antigravity (Gemini 3.8 Flash) | Penempatan aset logo resmi (`assets/images/logo_01labstudio-removed.png`) pada header kiri atas serta penerapan tema warna hijau vintage/army thrift room (`#304e24`) sesuai brand identity mitra 01labstudio. | 1. Header kiri atas kini menampilkan logo transparan 01labstudio berdampingan dengan brand text.<br>2. Tampilan header, hero showcase, aksen kartu kategori, section info, badge, dan footer diselaraskan dengan palet hijau thrift (`#304e24`), aksen slate indigo, dan background sage bersih.<br>3. Panel admin turut disesuaikan dengan tema hijau dan logo header yang serasi. | Mahasiswa memahami penerapan CSS custom properties (variabel CSS) untuk perancangan tema terpadu (design system) dan hirarki merek yang responsif. |

---

## Pernyataan Kelompok
Seluruh anggota kelompok memahami penuh kode program yang dihasilkan, alur koneksi database Supabase, dan sanggup menjelaskan setiap berkas saat evaluasi dan ujian lisan kepada dosen pengampu.
