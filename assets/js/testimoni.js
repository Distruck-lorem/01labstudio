/**
 * 01labstudio - Filter Rating Dinamis & Validasi Testimoni
 * Proyek Akhir Pemrograman Web (M) - Kelompok 5
 * Mitra: 01labstudio
 */

let allApprovedTestimonials = [];
let currentRatingFilter = 'all';

document.addEventListener('DOMContentLoaded', async function() {
    const listContainer = document.getElementById('testimonialsList');
    if (!listContainer) return;

    // 1. Ambil data ulasan yang disetujui
    await loadTestimonials();

    // Helper Cek Device Sudah Submit Ulasan
    function checkDeviceSubmission() {
        const hasSubmitted = localStorage.getItem('01_has_submitted_review');
        const btnOpenModal = document.getElementById('btnOpenModal');
        
        if (hasSubmitted === 'true') {
            if (btnOpenModal) {
                btnOpenModal.classList.add('disabled');
                btnOpenModal.setAttribute('title', 'Anda sudah memberikan ulasan dari perangkat ini');
            }
            return true;
        }
        return false;
    }

    // Jalankan pengecekan saat halaman dimuat
    checkDeviceSubmission();

    // 2. Setup Filter Rating (Fitur Dinamis Tanpa Reload)
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentRatingFilter = this.getAttribute('data-rating');
            renderTestimonialsList();
        });
    });

    // 3. Counter Karakter Input Ulasan
    const inputIsi = document.getElementById('inputIsi');
    const charCount = document.getElementById('charCount');
    if (inputIsi && charCount) {
        inputIsi.addEventListener('input', function() {
            const len = this.value.length;
            charCount.textContent = `${len} / 500`;
            if (len > 500) {
                charCount.classList.add('text-danger');
            } else {
                charCount.classList.remove('text-danger');
            }
        });
    }

    // 4. Form Submission & Client-side Validation
    const form = document.getElementById('testimonialForm');
    const modalAlert = document.getElementById('modalAlert');
    const btnSubmit = document.getElementById('btnSubmitTestimonial');

    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            clearErrors();

            // Guard: Cek apakah perangkat sudah pernah submit sebelumnya
            if (localStorage.getItem('01_has_submitted_review') === 'true') {
                modalAlert.className = 'alert alert-danger';
                modalAlert.textContent = 'Perangkat Anda sudah pernah mengirimkan testimoni sebelumnya.';
                modalAlert.classList.remove('d-none');
                return;
            }

            const namaInput = document.getElementById('inputNama');
            const ratingInput = document.querySelector('input[name="rating"]:checked');
            const isiInput = document.getElementById('inputIsi');

            let isValid = true;

            // Validasi Nama
            if (!namaInput.value.trim()) {
                showError('inputNama', 'errNama', 'Nama atau inisial tidak boleh kosong.');
                isValid = false;
            } else if (namaInput.value.trim().length < 2) {
                showError('inputNama', 'errNama', 'Nama minimal 2 karakter.');
                isValid = false;
            }

            // Validasi Rating
            if (!ratingInput) {
                showError(null, 'errRating', 'Pilih salah satu rating kepuasan.');
                isValid = false;
            }

            // Validasi Isi Ulasan
            if (!isiInput.value.trim()) {
                showError('inputIsi', 'errIsi', 'Isi ulasan wajib diisi.');
                isValid = false;
            } else if (isiInput.value.trim().length < 10) {
                showError('inputIsi', 'errIsi', 'Ulasan terlalu singkat (minimal 10 karakter).');
                isValid = false;
            }

            if (!isValid) return;

            // Simpan ke database
            btnSubmit.disabled = true;
            btnSubmit.textContent = 'Mengirim ulasan...';

            try {
                await window.DB.addTestimonial(
                    namaInput.value.trim(),
                    ratingInput.value,
                    isiInput.value.trim()
                );

                // Tandai di localStorage bahwa device ini sudah pernah kirim ulasan
                localStorage.setItem('01_has_submitted_review', 'true');
                checkDeviceSubmission();

                modalAlert.className = 'alert alert-success';
                modalAlert.textContent = 'Terima kasih! Ulasan berhasil dikirim dan akan tampil setelah disetujui pemilik.';
                modalAlert.classList.remove('d-none');

                form.reset();
                if (charCount) charCount.textContent = '0 / 500';

                setTimeout(() => {
                    document.getElementById('reviewModal').classList.remove('show');
                    modalAlert.classList.add('d-none');
                }, 2500);
            } catch (err) {
                modalAlert.className = 'alert alert-danger';
                modalAlert.textContent = 'Gagal mengirim ulasan. Silakan coba kembali.';
                modalAlert.classList.remove('d-none');
            } finally {
                btnSubmit.disabled = false;
                btnSubmit.textContent = 'Kirim Ulasan';
            }
        });
    }

    function showError(inputId, errId, msg) {
        if (inputId) document.getElementById(inputId).classList.add('is-invalid');
        const errEl = document.getElementById(errId);
        if (errEl) errEl.textContent = msg;
    }

    function clearErrors() {
        document.querySelectorAll('.form-control').forEach(el => el.classList.remove('is-invalid'));
        document.querySelectorAll('.invalid-feedback').forEach(el => el.textContent = '');
        if (modalAlert) modalAlert.classList.add('d-none');
    }
});

// Load data ulasan disetujui dari DB
async function loadTestimonials() {
    const listContainer = document.getElementById('testimonialsList');
    try {
        allApprovedTestimonials = await window.DB.getTestimonials(true);
        renderTestimonialsList();
    } catch (err) {
        listContainer.innerHTML = '<p class="text-danger">Gagal memuat ulasan.</p>';
    }
}

// Render kartu ulasan sesuai filter yang aktif
function renderTestimonialsList() {
    const listContainer = document.getElementById('testimonialsList');
    if (!listContainer) return;

    let filtered = allApprovedTestimonials;
    if (currentRatingFilter !== 'all') {
        const rVal = parseInt(currentRatingFilter, 10);
        filtered = allApprovedTestimonials.filter(item => item.rating === rVal);
    }

    if (filtered.length === 0) {
        listContainer.innerHTML = `
            <div class="empty-state text-center py-5" style="grid-column: 1 / -1; color: var(--clr-text-muted);">
                <p>Belum ada ulasan yang sesuai dengan filter rating ini.</p>
            </div>
        `;
        return;
    }

    listContainer.innerHTML = filtered.map(item => `
        <article class="card-testimoni">
            <div>
                <h3 class="card-nama">${escapeHtml(item.nama)}</h3>
                <div class="card-stars">${renderStars(item.rating)}</div>
                <p class="card-isi">“${escapeHtml(item.isi)}”</p>
            </div>
            <div class="card-date">${formatDate(item.dibuat_pada)}</div>
        </article>
    `).join('');
}

function renderStars(rating) {
    const r = Math.max(1, Math.min(5, parseInt(rating, 10)));
    return '★'.repeat(r) + '☆'.repeat(5 - r);
}

function formatDate(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
