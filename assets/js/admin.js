/**
 * 01labstudio - Panel Admin Logic (Autentikasi, Moderasi, & Edit Kontak)
 * Proyek Akhir Pemrograman Web (M) - Kelompok 5
 * Mitra: 01labstudio
 */

document.addEventListener('DOMContentLoaded', async function () {
    // [ROUTING HELPER] Menyesuaikan URL redirect agar aman di Vercel cleanUrls (/login) & Localhost (/admin/...)
    function getAdminUrl(target) {
        const path = window.location.pathname;
        if (path.includes('/admin')) {
            const base = path.substring(0, path.indexOf('/admin') + 6);
            return `${base}/${target}`;
        }
        return `/admin/${target}`;
    }

    // -------------------------------------------------------------------------
    // [A. LOGIN ADMIN] Jika ada #adminLoginForm, verifikasi lewat window.DB.verifyAdmin() lalu simpan ke sessionStorage
    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        // Jika sudah login, langsung ke dashboard
        if (sessionStorage.getItem('01_admin_logged') === 'true') {
            window.location.href = getAdminUrl('index.html');
            return;
        }

        const loginAlert = document.getElementById('loginAlert');
        const btnLoginSubmit = document.getElementById('btnLoginSubmit');
        loginForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const u = document.getElementById('adminUsername').value.trim();
            const p = document.getElementById('adminPassword').value;

            if (loginAlert) loginAlert.classList.add('d-none');
            if (btnLoginSubmit) {
                btnLoginSubmit.disabled = true;
                btnLoginSubmit.textContent = 'MEMERIKSA...';
            }

            try {
                // Cek kredensial ke database Supabase (tabel admins via RPC) dengan fallback lokal
                const result = await window.DB.verifyAdmin(u, p);

                if (result.authenticated) {
                    sessionStorage.setItem('01_admin_logged', 'true');
                    sessionStorage.setItem('01_admin_user', result.username || u);
                    sessionStorage.setItem('01_admin_auth_source', result.source || 'supabase');
                    window.location.href = getAdminUrl('index.html');
                } else {
                    loginAlert.className = 'alert alert-danger';
                    loginAlert.textContent = 'Username atau password salah!';
                    loginAlert.classList.remove('d-none');
                }
            } catch (err) {
                loginAlert.className = 'alert alert-danger';
                loginAlert.textContent = 'Terjadi kesalahan saat memverifikasi login. Silakan coba lagi.';
                loginAlert.classList.remove('d-none');
            } finally {
                if (btnLoginSubmit) {
                    btnLoginSubmit.disabled = false;
                    btnLoginSubmit.textContent = 'LOGIN';
                }
            }
        });
        return; // Selesai untuk halaman login
    }

    // -------------------------------------------------------------------------
    // B. LOGIKA DASHBOARD ADMIN (admin/index.html)
    // -------------------------------------------------------------------------
    // [GUARD SESI] Wajib sudah login di sessionStorage; jika belum, lempar kembali ke login.html
    if (sessionStorage.getItem('01_admin_logged') !== 'true') {
        window.location.href = getAdminUrl('login.html');
        return;
    }

    // Tombol Logout
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', function () {
            sessionStorage.removeItem('01_admin_logged');
            sessionStorage.removeItem('01_admin_user');
            sessionStorage.removeItem('01_admin_auth_source');
            window.location.href = getAdminUrl('login.html');
        });
    }

    // [MODAL KONFIRMASI] Pengganti window.confirm() berbasis Promise (dipakai saat hapus testimoni, FAQ, & kategori)
    const confirmModal = document.getElementById('confirmDeleteModal');
    const confirmModalTitle = document.getElementById('confirmModalTitle');
    const confirmModalMessage = document.getElementById('confirmModalMessage');
    const btnCloseConfirmModal = document.getElementById('btnCloseConfirmModal');
    const btnCancelConfirmModal = document.getElementById('btnCancelConfirmModal');
    const btnAcceptConfirmModal = document.getElementById('btnAcceptConfirmModal');
    let activeConfirmResolver = null;

    function resolveConfirmModal(result) {
        if (confirmModal) {
            confirmModal.classList.remove('show');
            confirmModal.setAttribute('aria-hidden', 'true');
        }
        if (activeConfirmResolver) {
            const resolve = activeConfirmResolver;
            activeConfirmResolver = null;
            resolve(result);
        }
    }

    if (btnCloseConfirmModal) {
        btnCloseConfirmModal.addEventListener('click', () => resolveConfirmModal(false));
    }
    if (btnCancelConfirmModal) {
        btnCancelConfirmModal.addEventListener('click', () => resolveConfirmModal(false));
    }
    if (btnAcceptConfirmModal) {
        btnAcceptConfirmModal.addEventListener('click', () => resolveConfirmModal(true));
    }
    if (confirmModal) {
        confirmModal.addEventListener('click', (e) => {
            if (e.target === confirmModal) resolveConfirmModal(false);
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (confirmModal && confirmModal.classList.contains('show')) {
            resolveConfirmModal(false);
        } else if (categoryModal && categoryModal.classList.contains('show')) {
            closeCategoryModal();
        } else if (faqModal && faqModal.classList.contains('show')) {
            hideFaqModalAlert();
            faqModal.classList.remove('show');
            faqModal.setAttribute('aria-hidden', 'true');
        } else if (editModal && editModal.classList.contains('show')) {
            editModal.classList.remove('show');
            editModal.setAttribute('aria-hidden', 'true');
        }
    });

    function confirmAction(title, message, confirmLabel = 'Ya, Hapus') {
        if (!confirmModal) {
            return Promise.resolve(window.confirm(message));
        }
        if (activeConfirmResolver) {
            resolveConfirmModal(false);
        }
        if (confirmModalTitle) confirmModalTitle.textContent = title;
        if (confirmModalMessage) confirmModalMessage.textContent = message;
        if (btnAcceptConfirmModal) btnAcceptConfirmModal.textContent = confirmLabel;
        confirmModal.classList.add('show');
        confirmModal.setAttribute('aria-hidden', 'false');
        if (btnCancelConfirmModal) btnCancelConfirmModal.focus();

        return new Promise((resolve) => {
            activeConfirmResolver = resolve;
        });
    }

    // [1. MODERASI TESTIMONI] Muat semua status (getTestimonials(false)), filter tab, edit status, & hapus
    let allAdminTestimonials = [];
    let currentAdminFilter = 'all';

    async function refreshAdminTestimonials() {
        const container = document.getElementById('adminTestimonialsList');
        try {
            allAdminTestimonials = await window.DB.getTestimonials(false);
            renderAdminTestimonials();

            // Update KPI counters
            const pendingCount = allAdminTestimonials.filter(t => t.status === 'menunggu').length;
            const approvedCount = allAdminTestimonials.filter(t => t.status === 'disetujui').length;
            if (document.getElementById('kpiPending')) document.getElementById('kpiPending').textContent = pendingCount;
            if (document.getElementById('kpiApproved')) document.getElementById('kpiApproved').textContent = approvedCount;
        } catch (err) {
            container.innerHTML = '<p class="text-danger">Gagal memuat ulasan.</p>';
        }
    }

    function renderAdminTestimonials() {
        const container = document.getElementById('adminTestimonialsList');
        if (!container) return;

        let filtered = allAdminTestimonials;
        if (currentAdminFilter !== 'all') {
            filtered = allAdminTestimonials.filter(item => item.status === currentAdminFilter);
        }

        if (filtered.length === 0) {
            container.innerHTML = '<div class="admin-table-empty">Tidak ada data testimoni untuk filter ini.</div>';
            return;
        }

        container.innerHTML = `
            <div class="admin-table-wrap">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Nama</th>
                            <th>Rating</th>
                            <th>Ulasan</th>
                            <th>Status</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filtered.map(item => `
                            <tr>
                                <td class="td-nama">${escapeHtml(item.nama)}</td>
                                <td class="td-rating"><span class="card-stars">${renderStars(item.rating)}</span></td>
                                <td class="td-isi">${item.isi ? escapeHtml(item.isi) : '<span class="text-muted">-</span>'}</td>
                                <td>
                                    <span class="status-badge status-${item.status}">
                                        ${item.status === 'disetujui' ? 'Disetujui' : (item.status === 'menunggu' ? 'Menunggu' : 'Ditolak')}
                                    </span>
                                </td>
                                <td class="td-actions">
                                    <div class="action-icon-buttons">
                                        <button type="button" class="btn-icon-action btn-icon-edit" data-id="${item.testimonial_id}" data-nama="${escapeHtml(item.nama)}" data-status="${item.status}" title="Ubah Status">
                                            <img src="../assets/icons/pencil.svg" alt="Edit" class="icon-inline">
                                        </button>
                                        <button type="button" class="btn-icon-action btn-icon-delete" data-id="${item.testimonial_id}" title="Hapus">
                                            <img src="../assets/icons/trash.svg" alt="Hapus" class="icon-inline">
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        // Event listener Edit Icon ✏️
        container.querySelectorAll('.btn-icon-edit').forEach(btn => {
            btn.addEventListener('click', function () {
                const id = this.getAttribute('data-id');
                const nama = this.getAttribute('data-nama');
                const status = this.getAttribute('data-status');

                document.getElementById('editTestimonialId').value = id;
                document.getElementById('editNama').value = nama;
                document.getElementById('editStatus').value = status;

                document.getElementById('editModal').classList.add('show');
                document.getElementById('editModal').setAttribute('aria-hidden', 'false');
            });
        });

        // Event listener Delete Icon 🗑️
        container.querySelectorAll('.btn-icon-delete').forEach(btn => {
            btn.addEventListener('click', async function () {
                const id = this.getAttribute('data-id');
                const row = this.closest('tr');
                const namaEl = row ? row.querySelector('.td-nama') : null;
                const nama = namaEl ? namaEl.textContent.trim() : '';
                const detail = nama ? `Testimoni dari "${nama}" akan dihapus permanen.` : 'Testimoni ini akan dihapus permanen.';

                const confirmed = await confirmAction('Hapus Testimoni?', detail);
                if (confirmed) {
                    await window.DB.deleteTestimonial(id);
                    showAlert('info', `Testimoni #${id} berhasil dihapus.`);
                    await refreshAdminTestimonials();
                }
            });
        });
    }

    // Filter status ulasan (Semua, Menunggu, Disetujui)
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentAdminFilter = this.getAttribute('data-filter');
            renderAdminTestimonials();
        });
    });

    // Modal Edit Status Testimoni Handler
    const editModal = document.getElementById('editModal');
    const btnCloseEditModal = document.getElementById('btnCloseEditModal');
    const btnSaveStatus = document.getElementById('btnSaveStatus');

    if (btnCloseEditModal && editModal) {
        btnCloseEditModal.addEventListener('click', () => {
            editModal.classList.remove('show');
            editModal.setAttribute('aria-hidden', 'true');
        });
    }

    if (btnSaveStatus) {
        btnSaveStatus.addEventListener('click', async function () {
            const id = document.getElementById('editTestimonialId').value;
            const newStatus = document.getElementById('editStatus').value;
            await window.DB.updateTestimonialStatus(id, newStatus);
            editModal.classList.remove('show');
            editModal.setAttribute('aria-hidden', 'true');
            showAlert('success', `Status ulasan berhasil diperbarui menjadi "${newStatus}".`);
            await refreshAdminTestimonials();
        });
    }

    // [2. EDITOR KONTAK & TENTANG KAMI] Muat isi awal dari getContents(), simpan lewat updateContent()
    const contents = await window.DB.getContents();
    const inputWa = document.getElementById('inputWhatsapp');
    const inputIg = document.getElementById('inputInstagram');
    const inputShopee = document.getElementById('inputShopee');
    const inputPreloved = document.getElementById('inputPreloved');
    const inputAlamat = document.getElementById('inputAlamat');
    const inputAbout = document.getElementById('inputTentangKami');

    if (inputWa) inputWa.value = contents.link_whatsapp || '';
    if (inputIg) inputIg.value = contents.link_instagram || '';
    if (inputShopee) inputShopee.value = contents.link_shopee || '';
    if (inputPreloved) inputPreloved.value = contents.link_preloved || 'https://preloved.co.id/01labstudio';
    if (inputAlamat) inputAlamat.value = contents.alamat || '';
    if (inputAbout) inputAbout.value = contents.tentang_kami || '';

    // Submit Form Kontak
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            await window.DB.updateContent('link_whatsapp', inputWa.value.trim());
            await window.DB.updateContent('link_instagram', inputIg.value.trim());
            await window.DB.updateContent('link_shopee', inputShopee.value.trim());
            if (inputPreloved) await window.DB.updateContent('link_preloved', inputPreloved.value.trim());
            await window.DB.updateContent('alamat', inputAlamat.value.trim());
            showAlert('success', 'Informasi kontak berhasil diperbarui!');
        });
    }

    // Submit Form Tentang Kami
    const aboutForm = document.getElementById('aboutForm');
    const btnSaveAbout = document.getElementById('btnSaveAbout');
    if (aboutForm) {
        aboutForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const textVal = inputAbout ? inputAbout.value.trim() : '';
            if (!textVal) {
                showAlert('danger', 'Teks Tentang Kami tidak boleh kosong!');
                return;
            }

            if (btnSaveAbout) {
                btnSaveAbout.disabled = true;
                btnSaveAbout.textContent = 'Menyimpan...';
            }

            try {
                await window.DB.updateContent('tentang_kami', textVal);
                showAlert('success', 'Teks Tentang Kami berhasil diperbarui!');
            } catch (err) {
                showAlert('danger', 'Gagal memperbarui teks Tentang Kami.');
            } finally {
                if (btnSaveAbout) {
                    btnSaveAbout.disabled = false;
                    btnSaveAbout.textContent = 'Simpan Teks Tentang Kami';
                }
            }
        });
    }

    // [3. ANALYTICS DASHBOARD] Hitung total klik shopee/whatsapp/instagram dari getAnalytics() + tombol Refresh Data
    async function refreshAdminAnalytics() {
        try {
            const analytics = await window.DB.getAnalytics();
            let countShopee = 0, countWa = 0, countIg = 0;
            analytics.forEach(log => {
                if (log.tujuan === 'shopee') countShopee++;
                else if (log.tujuan === 'whatsapp') countWa++;
                else if (log.tujuan === 'instagram') countIg++;
            });

            if (document.getElementById('statShopee')) document.getElementById('statShopee').textContent = countShopee;
            if (document.getElementById('statWa')) document.getElementById('statWa').textContent = countWa;
            if (document.getElementById('statIg')) document.getElementById('statIg').textContent = countIg;

            // Update KPI Ulasan
            const pendingCount = allAdminTestimonials.filter(t => t.status === 'menunggu').length;
            const approvedCount = allAdminTestimonials.filter(t => t.status === 'disetujui').length;
            if (document.getElementById('kpiPending')) document.getElementById('kpiPending').textContent = pendingCount;
            if (document.getElementById('kpiApproved')) document.getElementById('kpiApproved').textContent = approvedCount;
        } catch (e) {
            console.error('Analytics load error:', e);
        }
    }

    // Panggil saat dashboard dimuat
    await refreshAdminAnalytics();

    // Tombol refresh manual untuk analytics
    const btnRefreshAnalytics = document.getElementById('btnRefreshAnalytics');
    if (btnRefreshAnalytics) {
        btnRefreshAnalytics.addEventListener('click', async function () {
            btnRefreshAnalytics.disabled = true;
            btnRefreshAnalytics.textContent = 'Memuat...';
            await refreshAdminAnalytics();
            setTimeout(() => {
                btnRefreshAnalytics.disabled = false;
                btnRefreshAnalytics.textContent = 'Refresh Data';
            }, 400);
        });
    }

    // [4. KELOLA FAQ] Batas maksimal MAX_FAQS = 8; satu modal #faqModal untuk Tambah (id kosong) & Edit (id terisi)
    const MAX_FAQS = 8;
    let allAdminFaqs = [];

    const faqModal = document.getElementById('faqModal');
    const faqModalAlert = document.getElementById('faqModalAlert');
    const btnOpenFaqModal = document.getElementById('btnOpenFaqModal');
    const btnCloseFaqModal = document.getElementById('btnCloseFaqModal');
    const faqForm = document.getElementById('faqForm');
    const faqIdInput = document.getElementById('faqId');
    const faqPertanyaanInput = document.getElementById('faqPertanyaan');
    const faqJawabanInput = document.getElementById('faqJawaban');
    const faqPertanyaanCount = document.getElementById('faqPertanyaanCount');
    const faqJawabanCount = document.getElementById('faqJawabanCount');
    const faqModalTitle = document.getElementById('faqModalTitle');

    function showFaqModalAlert(type, msg) {
        if (!faqModalAlert) return;
        faqModalAlert.className = 'alert alert-' + type;
        faqModalAlert.textContent = msg;
        faqModalAlert.classList.remove('d-none');
    }

    function hideFaqModalAlert() {
        if (faqModalAlert) faqModalAlert.classList.add('d-none');
    }

    // Counter karakter FAQ Pertanyaan
    if (faqPertanyaanInput && faqPertanyaanCount) {
        faqPertanyaanInput.addEventListener('input', function () {
            faqPertanyaanCount.textContent = `${this.value.length} / 150`;
        });
    }

    // Counter karakter FAQ Jawaban
    if (faqJawabanInput && faqJawabanCount) {
        faqJawabanInput.addEventListener('input', function () {
            faqJawabanCount.textContent = `${this.value.length} / 500`;
        });
    }

    // Buka Modal Tambah FAQ
    if (btnOpenFaqModal && faqModal) {
        btnOpenFaqModal.addEventListener('click', function () {
            if (allAdminFaqs.length >= MAX_FAQS) {
                showAlert('warning', `Batas maksimal ${MAX_FAQS} FAQ sudah tercapai. Silakan edit atau hapus FAQ lama terlebih dahulu.`);
                return;
            }
            hideFaqModalAlert();
            faqIdInput.value = '';
            faqForm.reset();
            if (faqPertanyaanCount) faqPertanyaanCount.textContent = '0 / 150';
            if (faqJawabanCount) faqJawabanCount.textContent = '0 / 500';
            if (faqModalTitle) faqModalTitle.textContent = 'Tambah Pertanyaan FAQ';
            faqModal.classList.add('show');
            faqModal.setAttribute('aria-hidden', 'false');
            faqPertanyaanInput.focus();
        });
    }

    // Tutup Modal FAQ
    if (btnCloseFaqModal && faqModal) {
        btnCloseFaqModal.addEventListener('click', () => {
            hideFaqModalAlert();
            faqModal.classList.remove('show');
            faqModal.setAttribute('aria-hidden', 'true');
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === faqModal) {
            hideFaqModalAlert();
            faqModal.classList.remove('show');
            faqModal.setAttribute('aria-hidden', 'true');
        }
    });

    // Simpan FAQ (Tambah / Edit)
    if (faqForm) {
        faqForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            hideFaqModalAlert();
            const q = faqPertanyaanInput.value.trim();
            const a = faqJawabanInput.value.trim();
            const id = faqIdInput.value;

            if (q.length < 5) {
                showFaqModalAlert('danger', 'Pertanyaan minimal 5 karakter.');
                return;
            }
            if (a.length < 10) {
                showFaqModalAlert('danger', 'Jawaban minimal 10 karakter.');
                return;
            }

            try {
                if (id) {
                    await window.DB.updateFaq(id, q, a);
                    showAlert('success', 'Pertanyaan FAQ berhasil diperbarui!');
                } else {
                    if (allAdminFaqs.length >= MAX_FAQS) {
                        showFaqModalAlert('warning', `Batas maksimal ${MAX_FAQS} FAQ sudah tercapai.`);
                        return;
                    }
                    await window.DB.addFaq(q, a);
                    showAlert('success', 'Pertanyaan FAQ baru berhasil ditambahkan!');
                }
                faqModal.classList.remove('show');
                faqModal.setAttribute('aria-hidden', 'true');
                await refreshAdminFaqs();
            } catch (err) {
                showFaqModalAlert('danger', 'Gagal menyimpan FAQ. Silakan coba lagi.');
            }
        });
    }

    async function refreshAdminFaqs() {
        const container = document.getElementById('adminFaqList');
        if (!container) return;
        try {
            allAdminFaqs = await window.DB.getFaqs();
            renderAdminFaqs();
        } catch (err) {
            container.innerHTML = '<p class="text-danger">Gagal memuat daftar FAQ.</p>';
        }
    }

    function renderAdminFaqs() {
        const container = document.getElementById('adminFaqList');
        if (!container) return;

        // Update indikator batas maksimal pada tombol
        if (btnOpenFaqModal) {
            btnOpenFaqModal.textContent = `Tambah FAQ (${allAdminFaqs.length}/${MAX_FAQS})`;
            if (allAdminFaqs.length >= MAX_FAQS) {
                btnOpenFaqModal.classList.add('btn-secondary');
                btnOpenFaqModal.classList.remove('btn-primary');
            } else {
                btnOpenFaqModal.classList.add('btn-primary');
                btnOpenFaqModal.classList.remove('btn-secondary');
            }
        }

        if (allAdminFaqs.length === 0) {
            container.innerHTML = '<p class="text-muted text-center py-4">Belum ada pertanyaan FAQ. Klik tombol Tambah FAQ untuk membuat.</p>';
            return;
        }

        container.innerHTML = allAdminFaqs.map((item, idx) => `
            <div class="admin-faq-card">
                <div class="admin-faq-content">
                    <h3 class="admin-faq-q">${idx + 1}. ${escapeHtml(item.pertanyaan)}</h3>
                    <p class="admin-faq-a">${escapeHtml(item.jawaban)}</p>
                </div>
                <div class="action-btn-group admin-faq-actions">
                    <button type="button" class="btn-icon-action btn-faq-edit" 
                        data-id="${item.faq_id}" 
                        data-q="${escapeHtml(item.pertanyaan)}" 
                        data-a="${escapeHtml(item.jawaban)}" 
                        title="Edit FAQ">
                        <img src="../assets/icons/pencil.svg" alt="Edit" class="icon-inline">
                    </button>
                    <button type="button" class="btn-icon-action btn-icon-delete btn-faq-delete" 
                        data-id="${item.faq_id}" 
                        title="Hapus FAQ">
                        <img src="../assets/icons/trash.svg" alt="Hapus" class="icon-inline">
                    </button>
                </div>
            </div>
        `).join('');

        // Event listener Edit FAQ ✏️
        container.querySelectorAll('.btn-faq-edit').forEach(btn => {
            btn.addEventListener('click', function () {
                const id = this.getAttribute('data-id');
                const q = this.getAttribute('data-q');
                const a = this.getAttribute('data-a');

                hideFaqModalAlert();
                faqIdInput.value = id;
                faqPertanyaanInput.value = q;
                faqJawabanInput.value = a;
                if (faqPertanyaanCount) faqPertanyaanCount.textContent = `${q.length} / 150`;
                if (faqJawabanCount) faqJawabanCount.textContent = `${a.length} / 500`;
                if (faqModalTitle) faqModalTitle.textContent = 'Edit Pertanyaan FAQ';
                faqModal.classList.add('show');
                faqModal.setAttribute('aria-hidden', 'false');
                faqPertanyaanInput.focus();
            });
        });

        // Event listener Hapus FAQ 🗑️
        container.querySelectorAll('.btn-faq-delete').forEach(btn => {
            btn.addEventListener('click', async function () {
                const id = this.getAttribute('data-id');
                const confirmed = await confirmAction(
                    'Hapus Pertanyaan FAQ?',
                    'Pertanyaan FAQ ini akan dihapus permanen dari halaman utama.'
                );
                if (confirmed) {
                    await window.DB.deleteFaq(id);
                    showAlert('info', 'FAQ berhasil dihapus.');
                    await refreshAdminFaqs();
                }
            });
        });
    }

    // [5. KELOLA KATEGORI] Batas MAX_CATEGORIES = 9, file mentah maks 10 MB, upload ke Storage, & CRUD tabel categories
    const MAX_CATEGORIES = 9;
    const MAX_RAW_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB sebelum kompresi otomatis
    let allAdminCategories = [];
    let selectedCategoryFile = null;
    let previewObjectUrl = null;

    const categoryModal = document.getElementById('categoryModal');
    const categoryModalAlert = document.getElementById('categoryModalAlert');
    const btnOpenCategoryModal = document.getElementById('btnOpenCategoryModal');
    const btnCloseCategoryModal = document.getElementById('btnCloseCategoryModal');
    const categoryForm = document.getElementById('categoryForm');
    const categoryModalTitle = document.getElementById('categoryModalTitle');
    const catIdInput = document.getElementById('categoryId');
    const catJudulInput = document.getElementById('categoryJudul');
    const catDeskripsiInput = document.getElementById('categoryDeskripsi');
    const catDeskripsiCount = document.getElementById('categoryDeskripsiCount');
    const catLinkInput = document.getElementById('categoryLink');
    const catGambarInput = document.getElementById('categoryGambar');
    const catGambarFileInput = document.getElementById('categoryGambarFile');
    const catUploadBox = document.getElementById('categoryUploadBox');
    const catFileInfo = document.getElementById('categoryFileInfo');
    const catFileName = document.getElementById('categoryFileName');
    const btnClearCatFile = document.getElementById('btnClearCategoryFile');
    const catGambarPreview = document.getElementById('categoryGambarPreview');
    const catUrutanInput = document.getElementById('categoryUrutan');

    // Path gambar disimpan relatif dari root (assets/...), sedangkan admin ada di /admin
    function adminImgSrc(path) {
        if (!path) return '';
        const clean = String(path).trim()
            .replace(/^((\.\.?\/)?assets\/images\/(?:cat-[a-z0-9-]+|hero|logo_01labstudio-removed))\.png$/i, '$1.webp');
        if (/^(https?:)?\/\//i.test(clean) || clean.startsWith('/') || clean.startsWith('data:image/') || clean.startsWith('blob:')) {
            return clean;
        }
        return '../' + clean;
    }

    // Tambahkan https:// bila lupa dan #product_list agar Shopee langsung scroll ke daftar produk
    function normalizeShopeeLink(url) {
        let link = (url || '').trim();
        if (link && !/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(link) && /^(www\.)?shopee\./i.test(link)) {
            link = 'https://' + link;
        }
        if (/shopee\./i.test(link) && !link.includes('#')) link += '#product_list';
        return link;
    }

    function showCategoryModalAlert(type, msg) {
        if (!categoryModalAlert) return;
        categoryModalAlert.className = 'alert alert-' + type;
        categoryModalAlert.textContent = msg;
        categoryModalAlert.classList.remove('d-none');
    }

    function hideCategoryModalAlert() {
        if (!categoryModalAlert) return;
        categoryModalAlert.classList.add('d-none');
        categoryModalAlert.textContent = '';
    }

    function revokePreviewUrl() {
        if (previewObjectUrl) {
            URL.revokeObjectURL(previewObjectUrl);
            previewObjectUrl = null;
        }
    }

    function clearSelectedGalleryFile(restoreUrlPreview = true) {
        selectedCategoryFile = null;
        revokePreviewUrl();
        if (catGambarFileInput) catGambarFileInput.value = '';
        if (catFileInfo) catFileInfo.classList.add('d-none');
        if (catFileName) catFileName.textContent = '';
        if (restoreUrlPreview) updateCategoryPreview();
    }

    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    function handleGalleryFileSelect(file) {
        hideCategoryModalAlert();
        if (!file) return;

        if (!file.type || !file.type.startsWith('image/')) {
            showCategoryModalAlert('danger', 'File harus berupa gambar (JPG, PNG, WebP, atau GIF).');
            if (catGambarFileInput) catGambarFileInput.value = '';
            return;
        }
        if (file.size > MAX_RAW_IMAGE_BYTES) {
            showCategoryModalAlert('danger', 'Ukuran foto maksimal 10 MB.');
            if (catGambarFileInput) catGambarFileInput.value = '';
            return;
        }

        selectedCategoryFile = file;
        revokePreviewUrl();
        previewObjectUrl = URL.createObjectURL(file);

        if (catFileName) catFileName.textContent = `${file.name} (${formatFileSize(file.size)})`;
        if (catFileInfo) catFileInfo.classList.remove('d-none');
        if (catGambarPreview) {
            catGambarPreview.src = previewObjectUrl;
            catGambarPreview.classList.remove('d-none');
        }
    }

    function updateCategoryPreview() {
        if (selectedCategoryFile && previewObjectUrl) {
            catGambarPreview.src = previewObjectUrl;
            catGambarPreview.classList.remove('d-none');
            return;
        }
        const src = adminImgSrc(catGambarInput ? catGambarInput.value.trim() : '');
        if (src && catGambarPreview) {
            catGambarPreview.src = src;
            catGambarPreview.classList.remove('d-none');
        } else if (catGambarPreview) {
            catGambarPreview.classList.add('d-none');
        }
    }

    if (catGambarFileInput) {
        catGambarFileInput.addEventListener('change', function () {
            if (this.files && this.files[0]) {
                handleGalleryFileSelect(this.files[0]);
            }
        });
    }

    if (btnClearCatFile) {
        btnClearCatFile.addEventListener('click', () => clearSelectedGalleryFile(true));
    }

    if (catUploadBox) {
        ['dragenter', 'dragover'].forEach(evtName => {
            catUploadBox.addEventListener(evtName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                catUploadBox.classList.add('drag-over');
            });
        });
        ['dragleave', 'drop'].forEach(evtName => {
            catUploadBox.addEventListener(evtName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                catUploadBox.classList.remove('drag-over');
            });
        });
        catUploadBox.addEventListener('drop', (e) => {
            const files = e.dataTransfer && e.dataTransfer.files;
            if (files && files[0]) handleGalleryFileSelect(files[0]);
        });
    }

    if (catGambarInput && catGambarPreview) {
        catGambarInput.addEventListener('input', () => {
            if (selectedCategoryFile) {
                clearSelectedGalleryFile(false);
            }
            updateCategoryPreview();
        });
        catGambarPreview.addEventListener('error', () => catGambarPreview.classList.add('d-none'));
    }

    if (catDeskripsiInput && catDeskripsiCount) {
        catDeskripsiInput.addEventListener('input', function () {
            catDeskripsiCount.textContent = `${this.value.length} / 120`;
        });
    }

    function closeCategoryModal() {
        clearSelectedGalleryFile(false);
        hideCategoryModalAlert();
        if (categoryModal) {
            categoryModal.classList.remove('show');
            categoryModal.setAttribute('aria-hidden', 'true');
        }
    }

    function openCategoryModal(cat) {
        categoryForm.reset();
        clearSelectedGalleryFile(false);
        hideCategoryModalAlert();
        catIdInput.value = cat ? cat.category_id : '';
        catJudulInput.value = cat ? cat.judul : '';
        catDeskripsiInput.value = cat ? cat.deskripsi : '';
        catLinkInput.value = cat ? cat.link : '';
        catGambarInput.value = cat ? cat.gambar : '';
        catUrutanInput.value = cat ? cat.urutan : allAdminCategories.length + 1;
        catDeskripsiCount.textContent = `${catDeskripsiInput.value.length} / 120`;
        categoryModalTitle.textContent = cat ? 'Edit Kategori' : 'Tambah Kategori';
        updateCategoryPreview();
        categoryModal.classList.add('show');
        categoryModal.setAttribute('aria-hidden', 'false');
        catJudulInput.focus();
    }

    if (btnOpenCategoryModal && categoryModal) {
        btnOpenCategoryModal.addEventListener('click', function () {
            if (allAdminCategories.length >= MAX_CATEGORIES) {
                showAlert('warning', `Batas maksimal ${MAX_CATEGORIES} kategori sudah tercapai. Edit atau hapus kategori lama terlebih dahulu.`);
                return;
            }
            openCategoryModal(null);
        });
    }

    if (btnCloseCategoryModal && categoryModal) {
        btnCloseCategoryModal.addEventListener('click', closeCategoryModal);
    }

    window.addEventListener('click', (e) => {
        if (e.target === categoryModal) closeCategoryModal();
    });

    // [SUBMIT KATEGORI] Validasi input → upload foto galeri (jika ada) → updateCategory (edit) atau addCategory (baru)
    if (categoryForm) {
        categoryForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            hideCategoryModalAlert();

            const id = catIdInput.value;
            const judul = catJudulInput.value.trim();
            const deskripsi = catDeskripsiInput.value.trim();
            const link = normalizeShopeeLink(catLinkInput.value);
            const rawGambarUrl = catGambarInput.value.trim();
            const urutan = parseInt(catUrutanInput.value, 10) || (allAdminCategories.length + 1);

            if (judul.length < 3) {
                showCategoryModalAlert('danger', 'Judul kategori minimal 3 karakter.');
                catJudulInput.focus();
                return;
            }
            if (deskripsi.length < 10) {
                showCategoryModalAlert('danger', 'Deskripsi minimal 10 karakter.');
                catDeskripsiInput.focus();
                return;
            }
            if (!/^https?:\/\//i.test(link)) {
                showCategoryModalAlert('danger', 'Link Shopee harus berupa URL valid (diawali http:// atau https://).');
                catLinkInput.focus();
                return;
            }
            if (!selectedCategoryFile && !rawGambarUrl) {
                showCategoryModalAlert('danger', 'Silakan pilih foto dari galeri atau masukkan URL/gambar bawaan.');
                return;
            }
            if (!id && allAdminCategories.length >= MAX_CATEGORIES) {
                showCategoryModalAlert('warning', `Batas maksimal ${MAX_CATEGORIES} kategori sudah tercapai.`);
                return;
            }

            const btnSave = document.getElementById('btnSaveCategory');
            btnSave.disabled = true;

            try {
                let finalGambarUrl = rawGambarUrl;
                let storageFallbackWarning = false;

                if (selectedCategoryFile) {
                    btnSave.textContent = 'Mengupload foto...';
                    const uploadResult = await window.DB.uploadCategoryImage(selectedCategoryFile);
                    finalGambarUrl = uploadResult.url;
                    storageFallbackWarning = uploadResult.source === 'fallback';
                }

                btnSave.textContent = 'Menyimpan...';
                const data = { judul, deskripsi, link, gambar: finalGambarUrl, urutan };

                if (id) {
                    await window.DB.updateCategory(id, data);
                    showAlert(
                        storageFallbackWarning ? 'warning' : 'success',
                        storageFallbackWarning
                            ? `Kategori "${data.judul}" diperbarui, tetapi bucket Supabase Storage belum siap (jalankan SQL Storage di database/schema.sql).`
                            : `Kategori "${data.judul}" berhasil diperbarui!`
                    );
                } else {
                    await window.DB.addCategory(data);
                    showAlert(
                        storageFallbackWarning ? 'warning' : 'success',
                        storageFallbackWarning
                            ? `Kategori "${data.judul}" ditambahkan, tetapi bucket Supabase Storage belum siap (jalankan SQL Storage di database/schema.sql).`
                            : `Kategori "${data.judul}" berhasil ditambahkan!`
                    );
                }
                closeCategoryModal();
                await refreshAdminCategories();
            } catch (err) {
                console.error('Save category error:', err);
                showCategoryModalAlert('danger', 'Gagal menyimpan kategori: ' + (err.message || 'Silakan coba lagi.'));
            } finally {
                btnSave.disabled = false;
                btnSave.textContent = 'Simpan Kategori';
            }
        });
    }

    async function refreshAdminCategories() {
        const container = document.getElementById('adminCategoryList');
        if (!container) return;
        try {
            allAdminCategories = await window.DB.getCategories();
            renderAdminCategories();
        } catch (err) {
            container.innerHTML = '<p class="text-danger">Gagal memuat daftar kategori.</p>';
        }
    }

    function renderAdminCategories() {
        const container = document.getElementById('adminCategoryList');
        if (!container) return;

        if (btnOpenCategoryModal) {
            btnOpenCategoryModal.textContent = `Tambah Kategori (${allAdminCategories.length}/${MAX_CATEGORIES})`;
            btnOpenCategoryModal.classList.toggle('btn-secondary', allAdminCategories.length >= MAX_CATEGORIES);
            btnOpenCategoryModal.classList.toggle('btn-primary', allAdminCategories.length < MAX_CATEGORIES);
        }

        if (allAdminCategories.length === 0) {
            container.innerHTML = '<p class="text-muted text-center py-4">Belum ada kategori. Klik Tambah Kategori untuk membuat.</p>';
            return;
        }

        container.innerHTML = allAdminCategories.map(cat => `
            <div class="admin-category-card">
                <img src="${escapeHtml(adminImgSrc(cat.gambar))}" alt="${escapeHtml(cat.judul)}" class="admin-category-thumb">
                <div class="admin-category-body">
                    <span class="admin-category-order">#${cat.urutan}</span>
                    <h3 class="admin-category-title">${escapeHtml(cat.judul)}</h3>
                    <p class="admin-category-desc">${escapeHtml(cat.deskripsi)}</p>
                    <a href="${escapeHtml(cat.link)}" target="_blank" rel="noopener noreferrer" class="admin-category-link">${escapeHtml(cat.link)}</a>
                    <div class="action-btn-group">
                        <button type="button" class="btn-icon-action btn-cat-edit" data-id="${cat.category_id}" title="Edit Kategori">
                            <img src="../assets/icons/pencil.svg" alt="Edit" class="icon-inline">
                        </button>
                        <button type="button" class="btn-icon-action btn-icon-delete btn-cat-delete" data-id="${cat.category_id}" title="Hapus Kategori">
                            <img src="../assets/icons/trash.svg" alt="Hapus" class="icon-inline">
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.btn-cat-edit').forEach(btn => {
            btn.addEventListener('click', function () {
                const cat = allAdminCategories.find(c => c.category_id == this.getAttribute('data-id'));
                if (cat) openCategoryModal(cat);
            });
        });

        container.querySelectorAll('.btn-cat-delete').forEach(btn => {
            btn.addEventListener('click', async function () {
                const id = this.getAttribute('data-id');
                const cat = allAdminCategories.find(c => c.category_id == id);
                const detail = cat
                    ? `Kategori "${cat.judul}" akan dihapus permanen dari halaman utama.`
                    : 'Kategori ini akan dihapus permanen dari halaman utama.';

                const confirmed = await confirmAction('Hapus Kategori?', detail);
                if (confirmed) {
                    try {
                        await window.DB.deleteCategory(id);
                        showAlert('info', 'Kategori berhasil dihapus.');
                        await refreshAdminCategories();
                    } catch (err) {
                        showAlert('danger', 'Gagal menghapus kategori.');
                    }
                }
            });
        });
    }

    // [LOAD AWAL DASHBOARD] Muat data awal testimoni, kategori, dan FAQ setelah halaman siap
    await refreshAdminTestimonials();
    await refreshAdminCategories();
    await refreshAdminFaqs();

    function showAlert(type, msg) {
        const alertEl = document.getElementById('adminAlert');
        if (!alertEl) return;
        alertEl.className = 'alert alert-' + type;
        alertEl.textContent = msg;
        alertEl.classList.remove('d-none');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => alertEl.classList.add('d-none'), 4000);
    }
});

function renderStars(rating) {
    const r = Math.max(1, Math.min(5, parseInt(rating, 10)));
    const filled = '<img src="../assets/icons/star_filled.svg" alt="★" class="star-icon star-icon-filled">';
    const empty = '<img src="../assets/icons/star.svg" alt="☆" class="star-icon star-icon-empty">';
    return filled.repeat(r) + empty.repeat(5 - r);
}

// [KEAMANAN XSS ADMIN] Sanitasi teks input/DB sebelum dirender ke tabel & kartu admin via innerHTML
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}