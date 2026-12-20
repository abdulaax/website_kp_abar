/**
 * index.js
 * Menampilkan kartu layanan konsultasi aktif di halaman Beranda (index.html).
 */

(function () {
  const container = document.getElementById('daftarLayananContainer');
  if (!container) return;

  const daftarLayanan = window.KuaData.ambilData('layanan').filter(function (l) {
    return l.status === 'aktif';
  });

  if (daftarLayanan.length === 0) {
    container.innerHTML =
      '<div class="col-12"><div class="alert alert-light border text-center text-muted">Belum ada layanan konsultasi yang aktif saat ini.</div></div>';
    return;
  }

  // Pilihan ikon sederhana untuk tiap kartu layanan
  const daftarIkon = ['bi-heart', 'bi-people', 'bi-journal-bookmark', 'bi-chat-dots'];

  container.innerHTML = daftarLayanan
    .map(function (layanan, idx) {
      const ikon = daftarIkon[idx % daftarIkon.length];
      return (
        '<div class="col-12 col-md-6 col-lg-4">' +
        '  <div class="card card-kua h-100 p-4 text-center">' +
        '    <div class="mb-3">' +
        `      <span class="icon-box"><i class="bi ${ikon}"></i></span>` +
        '    </div>' +
        `    <h3 class="h6 fw-bold mb-2">${window.KuaData.escapeHtml(layanan.nama_layanan)}</h3>` +
        `    <p class="text-secondary small mb-3 flex-grow-1">${window.KuaData.escapeHtml(layanan.deskripsi)}</p>` +
        `    <p class="text-muted small mb-3"><i class="bi bi-clock me-1"></i>Durasi ± ${Number(layanan.durasi_menit)} menit</p>` +
        `    <a href="daftar.html?layanan=${layanan.id_layanan}" class="btn btn-outline-kua btn-sm px-4 align-self-center">Daftar</a>` +
        '  </div>' +
        '</div>'
      );
    })
    .join('');
})();
