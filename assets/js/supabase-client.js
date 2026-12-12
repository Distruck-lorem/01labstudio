/**
 * 01labstudio - Supabase PostgreSQL Client & Local Fallback Adapter
 * Proyek Akhir Pemrograman Web (M) - Kelompok 5
 * Mitra: 01labstudio
 */

// Konfigurasi Supabase Project (Ganti dengan URL & Anon Key dari Dashboard Supabase Anda)
const SUPABASE_CONFIG = {
    url: window.ENV_SUPABASE_URL || 'https://ofuxkbojklbznavnmnks.supabase.co',
    anonKey: window.ENV_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9mdXhrYm9qa2xiem5hdm5tbmtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1MzA5MDcsImV4cCI6MjExMDEwNjkwN30.ov66JenstDw8L9z1XPku0dt2uVDwAo6432jhT79LTjM'
};

// Cek apakah Supabase SDK terpasang & sudah dikonfigurasi (bukan placeholder YOUR_PROJECT_ID)
const isSupabaseConfigured = SUPABASE_CONFIG.url && 
                             !SUPABASE_CONFIG.url.includes('YOUR_PROJECT_ID') && 
                             SUPABASE_CONFIG.anonKey && 
                             !SUPABASE_CONFIG.anonKey.includes('YOUR_SUPABASE_ANON_KEY') &&
                             typeof supabase !== 'undefined' && 
                             Boolean(supabase.createClient);

let sbClient = null;
if (isSupabaseConfigured) {
    try {
        sbClient = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
        console.log('[01labstudio] Supabase PostgreSQL connected successfully.');
    } catch (err) {
        console.warn('[01labstudio] Supabase initialization failed, falling back to local storage adapter:', err);
    }
} else {
    console.info('[01labstudio] Running in Local Storage Demo Mode. Set SUPABASE_CONFIG to connect live PostgreSQL.');
}

// ============================================================================
// Data Awal Fallback (Untuk demonstrasi instan saat Supabase belum disetup)
// ============================================================================
const DEFAULT_CONTENTS = {
    tentang_kami: "01labstudio adalah UMKM thrift yang berdiri sejak 2019 di GKB Gresik. Kami berfokus pada curated apparel (pakaian vintage dan streetwear preloved) dan parfum preloved original. Setiap pakaian telah melalui sortir kelayakan bahan dan deep laundry higienis, sehingga bersih, wangi, dan langsung siap pakai saat tiba di tangan Anda.",
    link_whatsapp: "https://wa.me/6282332966651",
    link_instagram: "https://instagram.com/01labstudio",
    link_shopee: "https://shopee.co.id/01labstudio",
    alamat: "Jl. Tanjung Hulu II No.13 GKB Gresik"
};

const DEFAULT_FAQS = [
    { faq_id: 1, pertanyaan: "Apakah pakaian thrift sudah dicuci dan bersih?", jawaban: "Semua pakaian di 01labstudio telah melalui proses deep laundry dan sortir ketat, terjamin wangi serta siap langsung dipakai.", urutan: 1 },
    { faq_id: 2, pertanyaan: "Bagaimana cara memesan barang di 01labstudio?", jawaban: "Pemesanan dapat langsung dilakukan via Shopee resmi kami untuk perlindungan transaksi & gratis ongkir, atau chat langsung via WhatsApp admin.", urutan: 2 },
    { faq_id: 3, pertanyaan: "Apakah ada kebijakan retur atau penukaran?", jawaban: "Karena setiap pakaian thrift adalah koleksi kurasi tunggal (1 pcs per model), pastikan membaca panduan ukuran panjang × lebar pada deskripsi sebelum checkout.", urutan: 3 },
    { faq_id: 4, pertanyaan: "Apakah ada update rilisan drop pakaian baru?", jawaban: "Ya, koleksi pakaian thrift dan streetwear vintage pilihan di-update secara berkala di Shopee dan diumumkan melalui akun media sosial resmi 01labstudio.", urutan: 4 }
];

const DEFAULT_TESTIMONIALS = [
    { testimonial_id: 1, nama: "Rian K.", rating: 5, isi: "Kondisi hoodie Undefeated-nya mantap banget! Masih pekat dan wanginya enak pas unboxing paket.", status: "disetujui", dibuat_pada: new Date(Date.now() - 3 * 86400000).toISOString() },
    { testimonial_id: 2, nama: "Dimas", rating: 5, isi: "Udah langganan dari 2021. Kurasi barang 01labstudio gapernah gagal, jahitan dan sablon masih aman banget.", status: "disetujui", dibuat_pada: new Date(Date.now() - 2 * 86400000).toISOString() },
    { testimonial_id: 3, nama: "Salsabila M.", rating: 5, isi: "Sweatshirt vintage yang dibeli bahannya tebal, nyaman, dan harum banget saat unboxing. Recommended!", status: "disetujui", dibuat_pada: new Date(Date.now() - 86400000).toISOString() },
    { testimonial_id: 4, nama: "Fajar P.", rating: 4, isi: "Pengiriman via Shopee cepat, ukurannya pas sesuai deskripsi PxL.", status: "disetujui", dibuat_pada: new Date().toISOString() },
    { testimonial_id: 5, nama: "Anonim", rating: 5, isi: "Pelayanan via WhatsApp ramah banget waktu tanya detail kondisi barang. Ulasan ini menunggu moderasi admin.", status: "menunggu", dibuat_pada: new Date().toISOString() }
];

const DEFAULT_ADMINS = [
    {
        admin_id: 1,
        username: 'admin',
        password_hash: '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9'
    },
    {
        admin_id: 2,
        username: 'daffaizaz',
        password_hash: 'b71d2be64f5eee1ac80f95c1df1c4b665c58dfb610a9db1ea2ae3762efaa7544'
    }
];

// Helper hash SHA-256 untuk mode fallback offline (Web Crypto API)
async function sha256Hex(text) {
    if (!window.crypto || !window.crypto.subtle) {
        return null;
    }
    const encoded = new TextEncoder().encode(text);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

const DEFAULT_CATEGORIES = [
    { category_id: 1, judul: "Hoodie Tjakep", deskripsi: "Heavyweight hoodies vintage, graphic fleece & boxy fit.", link: "https://shopee.co.id/01labstudio?shopCollection=252840687#product_list", gambar: "assets/images/cat-hoodie.webp", urutan: 1 },
    { category_id: 2, judul: "Sweatshirt Hangat", deskripsi: "Crewneck vintage terawat, bahan lembut, dan nyaman dipakai.", link: "https://shopee.co.id/01labstudio?shopCollection=252840729#product_list", gambar: "assets/images/cat-sweatshirt.webp", urutan: 2 },
    { category_id: 3, judul: "Kerapihan", deskripsi: "Kemeja, flannel, polo & busana rapi formal-kasual.", link: "https://shopee.co.id/01labstudio?shopCollection=252840861#product_list", gambar: "assets/images/cat-kerapihan.webp", urutan: 3 },
    { category_id: 4, judul: "T-shirt Pintek", deskripsi: "Kaos vintage print retro, band tee & graphic streetwear.", link: "https://shopee.co.id/01labstudio?shopCollection=252840942#product_list", gambar: "assets/images/cat-tshirt.webp", urutan: 4 },
    { category_id: 5, judul: "Jacket Nyentil", deskripsi: "Varsity, windbreaker, track top, dan jaket outerwear unik.", link: "https://shopee.co.id/01labstudio?shopCollection=252840974#product_list", gambar: "assets/images/cat-jacket.webp", urutan: 5 },
    { category_id: 6, judul: "Sepatu Mbois", deskripsi: "Sneakers pilihan terkurasi, bersih siap diajak jalan.", link: "https://shopee.co.id/01labstudio?shopCollection=252840998#product_list", gambar: "assets/images/cat-sepatu.webp", urutan: 6 }
];

// Normalisasi path gambar lokal lama (.png -> .webp) agar kompatibel dengan data DB/cache lama
function normalizeCategoryImagePath(gambar) {
    const val = String(gambar || '').trim();
    return val.replace(/^((\.\.?\/)?assets\/images\/(?:cat-[a-z0-9-]+|hero|logo_01labstudio-removed))\.png$/i, '$1.webp');
}
// Helper kompresi foto galeri di browser sebelum diupload ke Supabase Storage / fallback
function compressImageFile(file, maxDim = 1200, quality = 0.84) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type || !file.type.startsWith('image/')) {
            return reject(new Error('File harus berupa gambar (JPG, PNG, WebP, atau GIF).'));
        }

        // GIF animasi atau SVG tidak dikompres via canvas
        if (file.type === 'image/gif') {
            return resolve({ blob: file, ext: 'gif', mime: 'image/gif' });
        }

        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Gagal membaca file gambar dari galeri.'));
        reader.onload = (ev) => {
            const img = new Image();
            img.onerror = () => reject(new Error('Format gambar tidak valid atau rusak.'));
            img.onload = () => {
                let { width, height } = img;
                if (width > maxDim || height > maxDim) {
                    const ratio = Math.min(maxDim / width, maxDim / height);
                    width = Math.round(width * ratio);
                    height = Math.round(height * ratio);
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                const outputMime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
                const ext = outputMime === 'image/webp' ? 'webp' : 'jpg';

                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve({ blob, ext, mime: outputMime });
                    } else {
                        // Fallback ke JPEG bila browser gagal encode WebP
                        canvas.toBlob((jpgBlob) => {
                            if (jpgBlob) {
                                resolve({ blob: jpgBlob, ext: 'jpg', mime: 'image/jpeg' });
                            } else {
                                resolve({ blob: file, ext: 'jpg', mime: file.type || 'image/jpeg' });
                            }
                        }, 'image/jpeg', quality);
                    }
                }, outputMime, quality);
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Gagal mengonversi gambar.'));
        reader.readAsDataURL(blob);
    });
}

// Helper inisialisasi localStorage
function initLocalStorageData() {
    if (!localStorage.getItem('01_categories')) {
        localStorage.setItem('01_categories', JSON.stringify(DEFAULT_CATEGORIES));
    }
    if (!localStorage.getItem('01_contents')) {
        localStorage.setItem('01_contents', JSON.stringify(DEFAULT_CONTENTS));
    }
    if (!localStorage.getItem('01_faqs')) {
        localStorage.setItem('01_faqs', JSON.stringify(DEFAULT_FAQS));
    }
    if (!localStorage.getItem('01_testimonials')) {
        localStorage.setItem('01_testimonials', JSON.stringify(DEFAULT_TESTIMONIALS));
    }
    if (!localStorage.getItem('01_admins')) {
        localStorage.setItem('01_admins', JSON.stringify(DEFAULT_ADMINS));
    } else {
        try {
            const existingAdmins = JSON.parse(localStorage.getItem('01_admins')) || [];
            let updated = false;
            DEFAULT_ADMINS.forEach(defAdmin => {
                if (!existingAdmins.some(a => a.username === defAdmin.username)) {
                    existingAdmins.push(defAdmin);
                    updated = true;
                }
            });
            if (updated) {
                localStorage.setItem('01_admins', JSON.stringify(existingAdmins));
            }
        } catch (e) {
            localStorage.setItem('01_admins', JSON.stringify(DEFAULT_ADMINS));
        }
    }
    if (!localStorage.getItem('01_analytics')) {
        localStorage.setItem('01_analytics', JSON.stringify([
            { analytics_id: 1, tujuan: 'shopee', dibuat_pada: new Date(Date.now() - 10800000).toISOString() },
            { analytics_id: 2, tujuan: 'whatsapp', dibuat_pada: new Date(Date.now() - 7200000).toISOString() },
            { analytics_id: 3, tujuan: 'instagram', dibuat_pada: new Date(Date.now() - 3600000).toISOString() }
        ]));
    }
}
initLocalStorageData();

// ============================================================================
// Service API Layer (Abstraksi seragam untuk Supabase / LocalStorage)
// ============================================================================
window.DB = {
    // 0. Verifikasi Login Admin (Utama: RPC PostgreSQL ke tabel admins; Fallback: LocalStorage)
    async verifyAdmin(username, password) {
        const cleanUsername = (username || '').trim();
        let shouldFallback = !sbClient;

        if (sbClient) {
            try {
                const { data, error } = await sbClient.rpc('verify_admin_login', {
                    p_username: cleanUsername,
                    p_password: password
                });

                if (!error) {
                    if (Array.isArray(data) && data.length > 0) {
                        return {
                            authenticated: true,
                            admin_id: data[0].admin_id,
                            username: data[0].username,
                            source: 'supabase'
                        };
                    }
                    return { authenticated: false, source: 'supabase' };
                }

                const errMsg = (error.message || '').toLowerCase();
                const isMissingRpc = error.code === 'PGRST202' ||
                                     error.code === '42883' ||
                                     errMsg.includes('verify_admin_login');

                if (isMissingRpc) {
                    console.warn('[01labstudio] Fungsi RPC verify_admin_login belum tersedia di Supabase. Jalankan SQL terbaru dari database/schema.sql di Supabase SQL Editor. Menggunakan fallback lokal sementara.');
                    shouldFallback = true;
                } else {
                    console.error('Supabase verifyAdmin error:', error);
                    shouldFallback = true;
                }
            } catch (err) {
                console.warn('[01labstudio] Gagal menghubungi Supabase saat login, beralih ke fallback lokal:', err);
                shouldFallback = true;
            }
        }

        if (shouldFallback) {
            const admins = JSON.parse(localStorage.getItem('01_admins')) || DEFAULT_ADMINS;
            const hashedInput = await sha256Hex(password);
            const matched = admins.find(admin =>
                admin.username === cleanUsername &&
                hashedInput !== null &&
                admin.password_hash === hashedInput
            );

            if (matched) {
                return {
                    authenticated: true,
                    admin_id: matched.admin_id,
                    username: matched.username,
                    source: 'local'
                };
            }
        }

        return { authenticated: false, source: 'local' };
    },

    // 1. Ambil Konten Profil & Link
    async getContents() {
        if (sbClient) {
            const { data, error } = await sbClient.from('contents').select('*');
            if (!error && data) {
                const map = {};
                data.forEach(item => { map[item.content_id] = item.isi; });
                // Cache otomatis data terbaru ke LocalStorage untuk fallback offline
                localStorage.setItem('01_contents', JSON.stringify(map));
                return map;
            }
        }
        return JSON.parse(localStorage.getItem('01_contents')) || DEFAULT_CONTENTS;
    },

    // 2. Update Konten Profil & Link Kontak (Admin)
    async updateContent(key, value) {
        if (sbClient) {
            const { error } = await sbClient
                .from('contents')
                .upsert({ content_id: key, isi: value, diubah_pada: new Date().toISOString() });
            if (error) console.error('Supabase update content error:', error);
        }
        const current = JSON.parse(localStorage.getItem('01_contents')) || DEFAULT_CONTENTS;
        current[key] = value;
        localStorage.setItem('01_contents', JSON.stringify(current));
        return true;
    },

    // 3. Ambil Testimoni (Publik: status = 'disetujui'; Admin: semua)
    async getTestimonials(onlyApproved = true) {
        if (sbClient) {
            let query = sbClient.from('testimonials').select('*').order('testimonial_id', { ascending: false });
            if (onlyApproved) {
                query = query.eq('status', 'disetujui');
            }
            const { data, error } = await query;
            if (!error && data) return data;
        }
        const list = JSON.parse(localStorage.getItem('01_testimonials')) || DEFAULT_TESTIMONIALS;
        if (onlyApproved) {
            return list.filter(item => item.status === 'disetujui');
        }
        return list;
    },

    // 4. Kirim Ulasan Pembeli Baru (Status default 'menunggu')
    async addTestimonial(nama, rating, isi) {
        const newRecord = {
            nama: nama.trim(),
            rating: parseInt(rating, 10),
            isi: isi.trim(),
            status: 'menunggu',
            dibuat_pada: new Date().toISOString()
        };

        if (sbClient) {
            const { data, error } = await sbClient.from('testimonials').insert([newRecord]).select();
            if (error) {
                console.error('Supabase insert testimonial error:', error);
                throw error;
            }
            return data[0];
        }

        const list = JSON.parse(localStorage.getItem('01_testimonials')) || DEFAULT_TESTIMONIALS;
        newRecord.testimonial_id = Date.now();
        list.unshift(newRecord);
        localStorage.setItem('01_testimonials', JSON.stringify(list));
        return newRecord;
    },

    // 5. Update Status Ulasan (Admin: 'disetujui' / 'ditolak')
    async updateTestimonialStatus(id, newStatus) {
        if (sbClient) {
            const { error } = await sbClient
                .from('testimonials')
                .update({ status: newStatus })
                .eq('testimonial_id', id);
            if (error) console.error('Supabase update status error:', error);
        }
        const list = JSON.parse(localStorage.getItem('01_testimonials')) || DEFAULT_TESTIMONIALS;
        const target = list.find(item => item.testimonial_id == id);
        if (target) {
            target.status = newStatus;
            localStorage.setItem('01_testimonials', JSON.stringify(list));
        }
        return true;
    },

    // 6. Hapus Testimoni (Admin)
    async deleteTestimonial(id) {
        if (sbClient) {
            const { error } = await sbClient
                .from('testimonials')
                .delete()
                .eq('testimonial_id', id);
            if (error) console.error('Supabase delete error:', error);
        }
        let list = JSON.parse(localStorage.getItem('01_testimonials')) || DEFAULT_TESTIMONIALS;
        list = list.filter(item => item.testimonial_id != id);
        localStorage.setItem('01_testimonials', JSON.stringify(list));
        return true;
    },

    // 7. Ambil Daftar FAQ
    async getFaqs() {
        if (sbClient) {
            const { data, error } = await sbClient.from('faqs').select('*').order('urutan', { ascending: true });
            if (!error && data) {
                // Cache otomatis daftar FAQ terbaru ke LocalStorage untuk fallback offline
                localStorage.setItem('01_faqs', JSON.stringify(data));
                return data;
            }
        }
        return JSON.parse(localStorage.getItem('01_faqs')) || DEFAULT_FAQS;
    },

    // 7a. Tambah FAQ Baru (Admin)
    async addFaq(pertanyaan, jawaban) {
        const faqs = await this.getFaqs();
        const urutan = faqs.length + 1;
        const newRecord = {
            pertanyaan: pertanyaan.trim(),
            jawaban: jawaban.trim(),
            urutan: urutan
        };

        if (sbClient) {
            const { data, error } = await sbClient.from('faqs').insert([newRecord]).select();
            if (error) {
                console.error('Supabase add FAQ error:', error);
                throw error;
            }
            return data[0];
        }

        const list = JSON.parse(localStorage.getItem('01_faqs')) || DEFAULT_FAQS;
        newRecord.faq_id = Date.now();
        list.push(newRecord);
        localStorage.setItem('01_faqs', JSON.stringify(list));
        return newRecord;
    },

    // 7b. Update FAQ (Admin)
    async updateFaq(id, pertanyaan, jawaban) {
        if (sbClient) {
            const { error } = await sbClient
                .from('faqs')
                .update({ 
                    pertanyaan: pertanyaan.trim(), 
                    jawaban: jawaban.trim() 
                })
                .eq('faq_id', id);
            if (error) {
                console.error('Supabase update FAQ error:', error);
                throw error;
            }
        }

        const list = JSON.parse(localStorage.getItem('01_faqs')) || DEFAULT_FAQS;
        const target = list.find(item => item.faq_id == id);
        if (target) {
            target.pertanyaan = pertanyaan.trim();
            target.jawaban = jawaban.trim();
            localStorage.setItem('01_faqs', JSON.stringify(list));
        }
        return true;
    },

    // 7c. Hapus FAQ (Admin)
    async deleteFaq(id) {
        if (sbClient) {
            const { error } = await sbClient
                .from('faqs')
                .delete()
                .eq('faq_id', id);
            if (error) {
                console.error('Supabase delete FAQ error:', error);
                throw error;
            }
        }

        let list = JSON.parse(localStorage.getItem('01_faqs')) || DEFAULT_FAQS;
        list = list.filter(item => item.faq_id != id);
        localStorage.setItem('01_faqs', JSON.stringify(list));
        return true;
    },

    // 10. Ambil Daftar Kategori Pilihan
    async getCategories() {
        const normalizeList = (items) => items.map(cat => ({
            ...cat,
            gambar: normalizeCategoryImagePath(cat.gambar)
        }));

        if (sbClient) {
            const { data, error } = await sbClient.from('categories').select('*').order('urutan', { ascending: true });
            if (!error && data) {
                const normalized = normalizeList(data);
                localStorage.setItem('01_categories', JSON.stringify(normalized));
                return normalized;
            }
        }
        const list = JSON.parse(localStorage.getItem('01_categories')) || DEFAULT_CATEGORIES;
        return normalizeList(list).sort((a, b) => a.urutan - b.urutan);
    },

    // 10.1 Upload Foto Kategori dari Galeri ke Supabase Storage (Fallback ke Data URL terkompresi)
    async uploadCategoryImage(file) {
        const compressed = await compressImageFile(file, 1200, 0.84);
        const randomPart = Math.random().toString(36).substring(2, 8);
        const filePath = `categories/cat-${Date.now()}-${randomPart}.${compressed.ext}`;

        if (sbClient) {
            try {
                const { error } = await sbClient.storage
                    .from('category-images')
                    .upload(filePath, compressed.blob, {
                        cacheControl: '3600',
                        contentType: compressed.mime,
                        upsert: false
                    });

                if (!error) {
                    const { data: pubData } = sbClient.storage
                        .from('category-images')
                        .getPublicUrl(filePath);

                    if (pubData && pubData.publicUrl) {
                        return { url: pubData.publicUrl, source: 'storage' };
                    }
                } else {
                    console.warn('[01labstudio] Supabase Storage upload fallback (pastikan bucket & RLS category-images sudah dijalankan di schema.sql):', error.message);
                    const compact = await compressImageFile(file, 800, 0.76);
                    const dataUrl = await blobToDataUrl(compact.blob);
                    return { url: dataUrl, source: 'fallback', warning: error.message };
                }
            } catch (err) {
                console.warn('[01labstudio] Gagal upload ke Supabase Storage, beralih ke gambar terkompresi:', err);
                const compact = await compressImageFile(file, 800, 0.76);
                const dataUrl = await blobToDataUrl(compact.blob);
                return { url: dataUrl, source: 'fallback', warning: err.message };
            }
        }

        const compact = await compressImageFile(file, 800, 0.76);
        const dataUrl = await blobToDataUrl(compact.blob);
        return { url: dataUrl, source: 'local' };
    },

    // 10a. Tambah Kategori Baru (Admin)
    async addCategory(cat) {
        const list = await this.getCategories();
        const parsedUrutan = parseInt(cat.urutan, 10);
        const urutan = Number.isFinite(parsedUrutan) && parsedUrutan > 0
            ? parsedUrutan
            : (list.length ? Math.max(...list.map(c => c.urutan || 0)) + 1 : 1);

        const newRecord = {
            judul: cat.judul.trim(),
            deskripsi: cat.deskripsi.trim(),
            link: cat.link.trim(),
            gambar: cat.gambar.trim(),
            urutan: urutan
        };

        if (sbClient) {
            const { data, error } = await sbClient.from('categories').insert([newRecord]).select();
            if (error) {
                console.error('Supabase add category error:', error);
                throw error;
            }
            const cached = JSON.parse(localStorage.getItem('01_categories')) || DEFAULT_CATEGORIES;
            cached.push(data[0]);
            localStorage.setItem('01_categories', JSON.stringify(cached));
            return data[0];
        }

        newRecord.category_id = Date.now();
        list.push(newRecord);
        localStorage.setItem('01_categories', JSON.stringify(list));
        return newRecord;
    },

    // 10b. Update Kategori (Admin) — field: judul, deskripsi, link, gambar, urutan
    async updateCategory(id, fields) {
        const payload = {};
        ['judul', 'deskripsi', 'link', 'gambar'].forEach(k => {
            if (fields[k] !== undefined) payload[k] = String(fields[k]).trim();
        });
        if (fields.urutan !== undefined && Number.isFinite(parseInt(fields.urutan, 10))) {
            payload.urutan = parseInt(fields.urutan, 10);
        }

        if (sbClient) {
            const { error } = await sbClient
                .from('categories')
                .update({ ...payload, diubah_pada: new Date().toISOString() })
                .eq('category_id', id);
            if (error) {
                console.error('Supabase update category error:', error);
                throw error;
            }
        }

        const list = JSON.parse(localStorage.getItem('01_categories')) || DEFAULT_CATEGORIES;
        const target = list.find(item => item.category_id == id);
        if (target) {
            Object.assign(target, payload);
            localStorage.setItem('01_categories', JSON.stringify(list));
        }
        return true;
    },

    // 10c. Hapus Kategori (Admin)
    async deleteCategory(id) {
        if (sbClient) {
            const { error } = await sbClient.from('categories').delete().eq('category_id', id);
            if (error) {
                console.error('Supabase delete category error:', error);
                throw error;
            }
        }
        let list = JSON.parse(localStorage.getItem('01_categories')) || DEFAULT_CATEGORIES;
        list = list.filter(item => item.category_id != id);
        localStorage.setItem('01_categories', JSON.stringify(list));
        return true;
    },

    // 8. Catat Rekap Klik Tombol (Analytics ramah privasi, tanpa IP)
    async trackClick(tujuan) {
        const record = {
            tujuan: tujuan,
            dibuat_pada: new Date().toISOString()
        };

        if (sbClient) {
            try {
                await sbClient.from('analytics').insert([record]);
            } catch (e) {
                // Non-blocking
            }
        }

        const list = JSON.parse(localStorage.getItem('01_analytics')) || [];
        record.analytics_id = Date.now();
        list.unshift(record);
        if (list.length > 50) list.pop();
        localStorage.setItem('01_analytics', JSON.stringify(list));
    },

    // 9. Ambil Rekap Analytics (Admin)
    async getAnalytics() {
        if (sbClient) {
            const { data, error } = await sbClient
                .from('analytics')
                .select('*')
                .order('dibuat_pada', { ascending: false });
            
            if (!error && data) {
                if (data.length > 0) {
                    localStorage.setItem('01_analytics', JSON.stringify(data));
                    return data;
                }
                // Jika Supabase kosong (misal akibat RLS SELECT belum dibuka),
                // gunakan cache LocalStorage sementara jika tersedia
                const cached = JSON.parse(localStorage.getItem('01_analytics'));
                if (cached && cached.length > 0) {
                    return cached;
                }
                return data;
            }
        }
        return JSON.parse(localStorage.getItem('01_analytics')) || [];
    }
};