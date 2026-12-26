-- [TABEL 1: TESTIMONIALS] Status default 'menunggu' moderasi admin; rating wajib 1-5 (CHECK constraint)
CREATE TABLE IF NOT EXISTS testimonials (
    testimonial_id BIGSERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    isi TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'disetujui', 'ditolak')),
    dibuat_pada TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Konten Teks Halaman (Tentang Kami, Kontak, dll.)
CREATE TABLE IF NOT EXISTS contents (
    content_id VARCHAR(50) PRIMARY KEY,
    isi TEXT NOT NULL,
    diubah_pada TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Tanya Jawab (FAQ)
CREATE TABLE IF NOT EXISTS faqs (
    faq_id BIGSERIAL PRIMARY KEY,
    pertanyaan TEXT NOT NULL,
    jawaban TEXT NOT NULL,
    urutan INTEGER DEFAULT 0
);

-- 4. Tabel Akun Administrator (Owner Mitra)
CREATE TABLE IF NOT EXISTS admins (
    admin_id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
);

-- [TABEL 5: ANALYTICS] Tanpa IP address; CHECK membatasi tujuan hanya whatsapp/instagram/shopee
CREATE TABLE IF NOT EXISTS analytics (
    analytics_id BIGSERIAL PRIMARY KEY,
    tujuan VARCHAR(50) NOT NULL CHECK (tujuan IN ('whatsapp', 'instagram', 'shopee')),
    dibuat_pada TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Data Awal (Seed Data)
-- ============================================================================

-- Isi Konten Profil Mitra (Sesuai Hasil Wawancara Nyata)
INSERT INTO contents (content_id, isi) VALUES
('tentang_kami', '01labstudio adalah UMKM thrift yang berdiri sejak 2019 di GKB Gresik. Kami berfokus pada curated apparel (pakaian vintage dan streetwear preloved) dan parfum preloved original. Setiap pakaian telah melalui sortir kelayakan bahan dan deep laundry higienis, sehingga bersih, wangi, dan langsung siap pakai saat tiba di tangan Anda.'),
('link_whatsapp', 'https://wa.me/6282332966651'),
('link_instagram', 'https://instagram.com/01labstudio'),
('link_shopee', 'https://shopee.co.id/01labstudio'),
('link_preloved', 'https://preloved.co.id/01labstudio'),
('alamat', 'Jl. Tanjung Hulu II No.13 GKB Gresik')
ON CONFLICT (content_id) DO UPDATE SET isi = EXCLUDED.isi;

-- Isi Daftar FAQ Awal
INSERT INTO faqs (faq_id, pertanyaan, jawaban, urutan) VALUES
(1, 'Apakah pakaian thrift sudah dicuci dan bersih?', 'Semua pakaian di 01labstudio telah melalui proses deep laundry dan sortir ketat, terjamin wangi serta siap langsung dipakai.', 1),
(2, 'Bagaimana cara memesan barang di 01labstudio?', 'Pemesanan dapat langsung dilakukan via Shopee resmi kami untuk perlindungan transaksi & gratis ongkir, atau chat langsung via WhatsApp admin.', 2),
(3, 'Apakah ada kebijakan retur atau penukaran?', 'Karena setiap pakaian thrift adalah koleksi kurasi tunggal (1 pcs per model), pastikan membaca panduan ukuran panjang × lebar pada deskripsi sebelum checkout.', 3),
(4, 'Apakah ada update rilisan drop pakaian baru?', 'Ya, koleksi pakaian thrift dan streetwear vintage pilihan di-update secara berkala di Shopee dan diumumkan melalui akun media sosial resmi 01labstudio.', 4)
ON CONFLICT (faq_id) DO NOTHING;

-- [SEQUENCE SYNC] Sinkronisasi autoincrement PostgreSQL setelah seed ID 1-4 agar tambah FAQ baru tidak bentrok (duplicate key)
SELECT setval('faqs_faq_id_seq', COALESCE((SELECT MAX(faq_id) FROM faqs), 1));

-- ============================================================================
-- Optimasi Indeks Performa (B-Tree Indexes)
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_testimonials_status ON testimonials (status);
CREATE INDEX IF NOT EXISTS idx_faqs_urutan ON faqs (urutan ASC);
CREATE INDEX IF NOT EXISTS idx_analytics_tujuan ON analytics (tujuan);

-- Akun Administrator Default (admin / admin123, daffaizaz / 01labstudio)
-- Menggunakan hash SHA-256 untuk keamanan
INSERT INTO admins (admin_id, username, password_hash) VALUES
(1, 'admin', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9'),
(2, 'daffaizaz', 'b71d2be64f5eee1ac80f95c1df1c4b665c58dfb610a9db1ea2ae3762efaa7544')
ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash;

-- Sinkronisasi sequence autoincrement admins
SELECT setval('admins_admin_id_seq', COALESCE((SELECT MAX(admin_id) FROM admins), 1));

-- Contoh Testimoni Pembeli
INSERT INTO testimonials (nama, rating, isi, status, dibuat_pada) VALUES
('Rian K.', 5, 'Kondisi hoodie Undefeated-nya mantap banget! Masih pekat dan wanginya enak pas unboxing paket.', 'disetujui', NOW() - INTERVAL '3 days'),
('Dimas', 5, 'Udah langganan dari 2021. Kurasi barang 01labstudio gapernah gagal, jahitan dan sablon masih aman banget.', 'disetujui', NOW() - INTERVAL '2 days'),
('Salsabila M.', 5, 'Sweatshirt vintage yang dibeli bahannya tebal, nyaman, dan harum banget saat unboxing. Recommended!', 'disetujui', NOW() - INTERVAL '1 day'),
('Fajar P.', 4, 'Pengiriman via Shopee cepat, ukurannya pas sesuai deskripsi PxL.', 'disetujui', NOW()),
('Anonim', 5, 'Pelayanan via WhatsApp ramah banget waktu tanya detail kondisi barang.', 'menunggu', NOW());

-- Log Analytics Awal
INSERT INTO analytics (tujuan, dibuat_pada) VALUES
('shopee', NOW() - INTERVAL '5 hours'),
('whatsapp', NOW() - INTERVAL '3 hours'),
('instagram', NOW() - INTERVAL '1 hour');

-- ============================================================================
-- Kebijakan Akses Keamanan (Row Level Security / RLS)
-- Penting: Tanpa policy SELECT, role anon Supabase akan menerima data kosong []
-- ============================================================================

-- [RLS ANALYTICS] Wajib ada policy SELECT + INSERT agar dashboard admin bisa membaca jumlah klik (fix bug angka 0)
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can select analytics" ON analytics;
CREATE POLICY "Public can select analytics" ON analytics FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public can insert analytics" ON analytics;
CREATE POLICY "Public can insert analytics" ON analytics FOR INSERT TO anon WITH CHECK (true);

-- 2. Izin Akses Tabel Konten Profil & Alamat
ALTER TABLE contents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can select contents" ON contents;
CREATE POLICY "Public can select contents" ON contents FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public can upsert contents" ON contents;
CREATE POLICY "Public can upsert contents" ON contents FOR ALL TO anon USING (true) WITH CHECK (true);

-- 3. Izin Akses Tabel Testimoni (Kirim Ulasan Pengunjung & Moderasi Admin)
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can select testimonials" ON testimonials;
CREATE POLICY "Public can select testimonials" ON testimonials FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public can insert testimonials" ON testimonials;
CREATE POLICY "Public can insert testimonials" ON testimonials FOR INSERT TO anon WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update testimonials" ON testimonials;
CREATE POLICY "Public can update testimonials" ON testimonials FOR UPDATE TO anon USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete testimonials" ON testimonials;
CREATE POLICY "Public can delete testimonials" ON testimonials FOR DELETE TO anon USING (true);

-- 4. Izin Akses Tabel FAQ (Tambah, Ubah, & Hapus di Panel Admin)
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can manage faqs" ON faqs;
CREATE POLICY "Public can manage faqs" ON faqs FOR ALL TO anon USING (true) WITH CHECK (true);

-- [KEAMANAN LOGIN ADMIN] RLS diaktifkan tanpa policy SELECT untuk anon agar password_hash tidak bocor ke publik
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- [RPC LOGIN] SECURITY DEFINER mengeksekusi query memakai hak pemilik DB untuk menembus RLS admins & cocokkan SHA-256
CREATE OR REPLACE FUNCTION verify_admin_login(p_username TEXT, p_password TEXT)
RETURNS TABLE (admin_id BIGINT, username VARCHAR)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN QUERY
    SELECT a.admin_id, a.username
    FROM admins a
    WHERE a.username = p_username
      AND a.password_hash = encode(sha256(convert_to(p_password, 'UTF8')), 'hex')
    LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION verify_admin_login(TEXT, TEXT) TO anon, authenticated;

-- ============================================================================
-- 6. Tabel Kategori Pilihan (Kartu kategori di landing page, bisa diedit admin)
-- ============================================================================
CREATE TABLE IF NOT EXISTS categories (
    category_id BIGSERIAL PRIMARY KEY,
    judul VARCHAR(50) NOT NULL,
    deskripsi VARCHAR(120) NOT NULL,
    link TEXT NOT NULL,
    gambar TEXT NOT NULL,
    urutan INTEGER DEFAULT 0,
    diubah_pada TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO categories (category_id, judul, deskripsi, link, gambar, urutan) VALUES
(1, 'Hoodie Tjakep', 'Heavyweight hoodies vintage, graphic fleece & boxy fit.', 'https://shopee.co.id/01labstudio?shopCollection=252840687#product_list', 'assets/images/cat-hoodie.webp', 1),
(2, 'Sweatshirt Hangat', 'Crewneck vintage terawat, bahan lembut, dan nyaman dipakai.', 'https://shopee.co.id/01labstudio?shopCollection=252840729#product_list', 'assets/images/cat-sweatshirt.webp', 2),
(3, 'Kerapihan', 'Kemeja, flannel, polo & busana rapi formal-kasual.', 'https://shopee.co.id/01labstudio?shopCollection=252840861#product_list', 'assets/images/cat-kerapihan.webp', 3),
(4, 'T-shirt Pintek', 'Kaos vintage print retro, band tee & graphic streetwear.', 'https://shopee.co.id/01labstudio?shopCollection=252840942#product_list', 'assets/images/cat-tshirt.webp', 4),
(5, 'Jacket Nyentil', 'Varsity, windbreaker, track top, dan jaket outerwear unik.', 'https://shopee.co.id/01labstudio?shopCollection=252840974#product_list', 'assets/images/cat-jacket.webp', 5),
(6, 'Sepatu Mbois', 'Sneakers pilihan terkurasi, bersih siap diajak jalan.', 'https://shopee.co.id/01labstudio?shopCollection=252840998#product_list', 'assets/images/cat-sepatu.webp', 6)
ON CONFLICT (category_id) DO NOTHING;

-- [SEQUENCE & INDEX CATEGORIES] Sinkronisasi ID setelah seed 1-6 + B-Tree index urutan tampil
SELECT setval('categories_category_id_seq', COALESCE((SELECT MAX(category_id) FROM categories), 1));
CREATE INDEX IF NOT EXISTS idx_categories_urutan ON categories (urutan ASC);

-- Kebijakan RLS Tabel Categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can manage categories" ON categories;
DROP POLICY IF EXISTS "Public can select categories" ON categories;
CREATE POLICY "Public can select categories"
ON categories FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can insert categories" ON categories;
CREATE POLICY "Public can insert categories"
ON categories FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update categories" ON categories;
CREATE POLICY "Public can update categories"
ON categories FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete categories" ON categories;
CREATE POLICY "Public can delete categories"
ON categories FOR DELETE
TO anon, authenticated
USING (true);

-- ============================================================================
-- 7. Supabase Storage Bucket & RLS untuk Upload Foto Kategori dari Galeri
-- ============================================================================
-- [STORAGE BUCKET] Membuat bucket publik 'category-images' (batas 5 MB = 5242880 byte, khusus gambar)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'category-images',
    'category-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Catatan: RLS pada storage.objects sudah aktif secara bawaan dari Supabase.
-- Karena bucket bersifat public=true, file gambar sudah bisa diakses via Public URL tanpa policy SELECT.
-- Sengaja tidak memakai policy SELECT agar klien luar tidak bisa melakukan listing (.list()) seluruh isi bucket.
DROP POLICY IF EXISTS "Public can view category images" ON storage.objects;

DROP POLICY IF EXISTS "Public can upload category images" ON storage.objects;
CREATE POLICY "Public can upload category images"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'category-images');

DROP POLICY IF EXISTS "Public can update category images" ON storage.objects;
CREATE POLICY "Public can update category images"
ON storage.objects FOR UPDATE
TO anon, authenticated
USING (bucket_id = 'category-images')
WITH CHECK (bucket_id = 'category-images');

DROP POLICY IF EXISTS "Public can delete category images" ON storage.objects;
CREATE POLICY "Public can delete category images"
ON storage.objects FOR DELETE
TO anon, authenticated
USING (bucket_id = 'category-images');
