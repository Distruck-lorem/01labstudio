/**
 * 01labstudio - Pelacak Rekap Klik Tombol (Shopee & WhatsApp)
 * Proyek Akhir Pemrograman Web (M) - Kelompok 5
 * Mitra: 01labstudio
 * 
 * Privasi: Hanya mencatat jenis tombol dan timestamp tanpa IP address.
 */

document.addEventListener('DOMContentLoaded', function() {
    const trackButtons = document.querySelectorAll('.track-btn');

    trackButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const target = this.getAttribute('data-target');
            if (target && window.DB && window.DB.trackClick) {
                window.DB.trackClick(target);
            }
        });
    });
});
