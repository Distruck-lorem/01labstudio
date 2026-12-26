/**
 * 01labstudio - Navigasi, Accordion FAQ, Loader Konten, & Interaksi Editorial
 * Proyek Akhir Pemrograman Web (M) - Kelompok 5
 * Mitra: 01labstudio
 */

document.addEventListener('DOMContentLoaded', async function() {
    // [0. EDITORIAL PRELOADER CURTAIN] Cepat (< 650ms) agar langsung terasa mewah tanpa menghambat
    const labLoader = document.getElementById('labLoader');
    const labLoaderBar = document.getElementById('labLoaderBar');
    if (labLoader) {
        requestAnimationFrame(() => {
            if (labLoaderBar) labLoaderBar.style.width = '75%';
        });
        setTimeout(() => {
            if (labLoaderBar) labLoaderBar.style.width = '100%';
        }, 280);
        setTimeout(() => {
            labLoader.classList.add('is-done');
        }, 560);
    }

    // [0b. STICKY GLASS NAVBAR ON SCROLL]
    const siteHeader = document.getElementById('siteHeader');
    if (siteHeader) {
        const onScrollHeader = () => {
            siteHeader.classList.toggle('scrolled', window.scrollY > 24);
        };
        onScrollHeader();
        window.addEventListener('scroll', onScrollHeader, { passive: true });
    }

    // [0c. MAGNETIC CURSOR AURA SPOTLIGHT]
    const cursorAura = document.getElementById('cursorAura');
    if (cursorAura && window.matchMedia('(hover: hover)').matches) {
        let auraX = -999;
        let auraY = -999;
        let curX = -999;
        let curY = -999;
        let auraRunning = false;

        const tickAura = () => {
            curX += (auraX - curX) * 0.14;
            curY += (auraY - curY) * 0.14;
            cursorAura.style.transform = `translate3d(${curX - 230}px, ${curY - 230}px, 0)`;
            if (Math.abs(auraX - curX) > 0.5 || Math.abs(auraY - curY) > 0.5) {
                requestAnimationFrame(tickAura);
            } else {
                auraRunning = false;
            }
        };

        window.addEventListener('pointermove', (e) => {
            auraX = e.clientX;
            auraY = e.clientY;
            if (!auraRunning) {
                auraRunning = true;
                requestAnimationFrame(tickAura);
            }
        }, { passive: true });
    }

    // [0d. SCROLL REVEAL OBSERVER]
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length > 0 && 'IntersectionObserver' in window) {
        const revealObs = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach(el => revealObs.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('is-visible'));
    }

    // [NAVIGASI MOBILE] 1. Toggle Hamburger Menu (360px support); stopPropagation cegah langsung tertutup oleh listener document
    const navToggle = document.getElementById('navToggle');
    const mainNav = document.getElementById('mainNav');

    if (navToggle && mainNav) {
        navToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            const isOpen = mainNav.classList.contains('open') || mainNav.classList.contains('active');
            navToggle.setAttribute('aria-expanded', String(!isOpen));
            mainNav.classList.toggle('open', !isOpen);
            mainNav.classList.toggle('active', !isOpen);
            navToggle.classList.toggle('open', !isOpen);
            navToggle.classList.toggle('active', !isOpen);
            document.body.classList.toggle('nav-open', !isOpen);
        });

        // Tutup menu saat tautan diklik
        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('open', 'active');
                navToggle.classList.remove('open', 'active');
                navToggle.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('nav-open');
            });
        });

        // Tutup jika klik di luar
        document.addEventListener('click', (e) => {
            if (!mainNav.contains(e.target) && !navToggle.contains(e.target)) {
                mainNav.classList.remove('open', 'active');
                navToggle.classList.remove('open', 'active');
                navToggle.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('nav-open');
            }
        });
    }

    // [KONTEN DINAMIS] 2. Ambil Tentang Kami, Alamat, & Link Shopee/WA/IG dari tabel contents
    try {
        const contents = await window.DB.getContents();

        if (contents.tentang_kami && document.getElementById('aboutText')) {
            document.getElementById('aboutText').textContent = contents.tentang_kami;
        }

        if (contents.alamat && document.getElementById('footerAlamat')) {
            document.getElementById('footerAlamat').textContent = contents.alamat;
        }

        // Sinkronisasi Link Shopee
        if (contents.link_shopee) {
            ['navShopeeBtn', 'heroShopeeBtn', 'floatShopeeBtn', 'footerShopeeBtn', 'footerShopeeCta'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.href = contents.link_shopee;
            });
        }

        // Sinkronisasi Link WhatsApp
        if (contents.link_whatsapp) {
            ['navWaBtn', 'heroWaBtn', 'floatWaBtn', 'footerWaBtn'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.href = contents.link_whatsapp;
            });
        }

        // Sinkronisasi Link Instagram
        if (contents.link_instagram) {
            const igBtn = document.getElementById('footerIgBtn');
            if (igBtn) igBtn.href = contents.link_instagram;
        }

        // Sinkronisasi Link Preloved
        if (contents.link_preloved) {
            ['heroPrelovedBtn', 'footerPrelovedCta', 'footerPrelovedBtn'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.href = contents.link_preloved;
            });
        }
    } catch (err) {
        console.warn('Gagal memuat konten dinamis:', err);
    }

    // [KATEGORI PUBLIK] 2b. Render kartu kategori dari DB (urut urutan ASC) & sinkronkan ke 3D Runway
    const categoriesGrid = document.querySelector('#kategori .categories-grid');
    if (categoriesGrid) {
        try {
            const categories = await window.DB.getCategories();
            if (categories && categories.length > 0) {
                categoriesGrid.innerHTML = categories.map((cat, idx) => `
                    <a href="${escapeHtml(safeUrl(cat.link))}" target="_blank" rel="noopener noreferrer"
                        class="category-card" data-target="shopee">
                        <img src="${escapeHtml(safeImageSrc(cat.gambar))}" alt="${escapeHtml(cat.judul)}" class="category-bg" loading="lazy">
                        <div class="category-overlay">
                            <span class="category-tag">ARCHIVE // ${String(idx + 1).padStart(2, '0')}</span>
                            <h3 class="category-title">${escapeHtml(cat.judul)}</h3>
                            <p class="category-desc">${escapeHtml(cat.deskripsi)}</p>
                        </div>
                    </a>
                `).join('');

                // Pencatat klik Analytics untuk kartu baru (tanpa class "track-btn" agar tidak tercatat 2x)
                categoriesGrid.querySelectorAll('.category-card').forEach(card => {
                    card.addEventListener('click', () => {
                        if (window.DB && window.DB.trackClick) window.DB.trackClick('shopee');
                    });
                });

                // Sinkronkan koleksi terbaru ke Three.js 3D Archive Runway
                const normalizedForRunway = categories.map(cat => ({
                    ...cat,
                    link: safeUrl(cat.link),
                    gambar: safeImageSrc(cat.gambar),
                }));
                window.__01LAB_CATEGORIES__ = normalizedForRunway;
                window.dispatchEvent(new CustomEvent('01lab:categoriesLoaded', { detail: normalizedForRunway }));
            }
        } catch (err) {
            console.warn('Gagal memuat kategori, memakai kartu bawaan:', err);
        }
    }

    // [FAQ ACCORDION] 3. Ambil daftar FAQ dari DB; klik satu item otomatis menutup item lain (single-open)
    const faqList = document.getElementById('faqList');
    if (faqList) {
        try {
            const faqs = await window.DB.getFaqs();
            faqList.innerHTML = '';

            if (faqs.length === 0) {
                faqList.innerHTML = '<p class="text-center text-muted">Belum ada pertanyaan FAQ.</p>';
            } else {
                faqs.forEach((faq, idx) => {
                    const item = document.createElement('div');
                    item.className = idx === 0 ? 'faq-item open' : 'faq-item';
                    item.innerHTML = `
                        <div class="faq-header">
                            <span>${escapeHtml(faq.pertanyaan)}</span>
                            <span class="faq-arrow">▼</span>
                        </div>
                        <div class="faq-body">
                            <p>${escapeHtml(faq.jawaban)}</p>
                        </div>
                    `;

                    // Accordion toggle click
                    item.querySelector('.faq-header').addEventListener('click', function() {
                        const isOpen = item.classList.contains('open');
                        document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
                        if (!isOpen) item.classList.add('open');
                    });

                    faqList.appendChild(item);
                });
            }
        } catch (err) {
            faqList.innerHTML = '<p class="text-center text-danger">Gagal memuat FAQ.</p>';
        }
    }

    // [MODAL ULASAN & NOTIFIKASI] 4. Cek flag localStorage '01_has_submitted_review' sebelum membuka #reviewModal
    const reviewModal = document.getElementById('reviewModal');
    const btnOpenModal = document.getElementById('btnOpenModal');
    const btnCloseModal = document.getElementById('btnCloseModal');

    const noticeModal = document.getElementById('noticeModal');
    const noticeModalTitle = document.getElementById('noticeModalTitle');
    const noticeModalMessage = document.getElementById('noticeModalMessage');
    const btnCloseNoticeModal = document.getElementById('btnCloseNoticeModal');
    const btnConfirmNoticeModal = document.getElementById('btnConfirmNoticeModal');

    function showNoticeModal(title, message) {
        if (!noticeModal) return;
        if (noticeModalTitle && title) noticeModalTitle.textContent = title;
        if (noticeModalMessage && message) noticeModalMessage.textContent = message;
        noticeModal.classList.add('show');
        noticeModal.setAttribute('aria-hidden', 'false');
        if (btnConfirmNoticeModal) btnConfirmNoticeModal.focus();
    }

    function closeNoticeModal() {
        if (!noticeModal) return;
        noticeModal.classList.remove('show');
        noticeModal.setAttribute('aria-hidden', 'true');
    }

    if (btnCloseNoticeModal) {
        btnCloseNoticeModal.addEventListener('click', closeNoticeModal);
    }

    if (btnConfirmNoticeModal) {
        btnConfirmNoticeModal.addEventListener('click', closeNoticeModal);
    }

    if (btnOpenModal && reviewModal) {
        btnOpenModal.addEventListener('click', () => {
            // Cek apakah device sudah pernah kirim ulasan
            if (localStorage.getItem('01_has_submitted_review') === 'true') {
                showNoticeModal(
                    'Ulasan Sudah Terkirim',
                    'Anda sudah pernah mengirimkan ulasan dari perangkat ini. Terima kasih!'
                );
                return;
            }
            reviewModal.classList.add('show');
            reviewModal.setAttribute('aria-hidden', 'false');
        });
    }

    if (btnCloseModal && reviewModal) {
        btnCloseModal.addEventListener('click', () => {
            reviewModal.classList.remove('show');
            reviewModal.setAttribute('aria-hidden', 'true');
        });
    }

    // Klik di luar modal untuk menutup
    window.addEventListener('click', (e) => {
        if (e.target === reviewModal) {
            reviewModal.classList.remove('show');
            reviewModal.setAttribute('aria-hidden', 'true');
        }
        if (e.target === noticeModal) {
            closeNoticeModal();
        }
    });

    // Tutup modal dengan tombol Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (noticeModal && noticeModal.classList.contains('show')) {
                closeNoticeModal();
            }
            if (reviewModal && reviewModal.classList.contains('show')) {
                reviewModal.classList.remove('show');
                reviewModal.setAttribute('aria-hidden', 'true');
            }
        }
    });
});

// [KEAMANAN URL] Hanya izinkan link http/https (cegah link "javascript:" berbahaya)
function safeUrl(url) {
    return /^https?:\/\//i.test(String(url || '').trim()) ? url.trim() : '#';
}

// [KEAMANAN GAMBAR] Sanitasi sumber gambar kategori (URL http/https, path lokal assets/, atau data:image terkompresi)
function safeImageSrc(src) {
    const val = String(src || '').trim()
        .replace(/^((\.\.?\/)?assets\/images\/(?:cat-[a-z0-9-]+|hero|logo_01labstudio-removed))\.png$/i, '$1.webp');
    if (
        /^https?:\/\//i.test(val) ||
        /^assets\//i.test(val) ||
        /^\.\.?\/assets\//i.test(val) ||
        /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(val)
    ) {
        return val;
    }
    return 'assets/images/cat-hoodie.webp';
}

// [KEAMANAN XSS] Ubah karakter HTML (<, >, &, ", ') agar teks user/DB tidak dieksekusi sebagai script
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
