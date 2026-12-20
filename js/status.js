/**
 * status.js
 * Memungkinkan masyarakat mengecek status pendaftaran berdasarkan kode pendaftaran.
 * Menampilkan nama (disensor sebagian), layanan, jadwal, dan status tanpa menampilkan NIK.
 */

(function () {
  const form = document.getElementById('formCekStatus');
  const inputKode = document.getElementById('inputKode');
  const hasilContainer = document.getElementById('hasilStatusContainer');

  /**
   * Menyensor sebagian nama pemohon untuk menjaga privasi publik.
   * Contoh: "Ahmad Fauzi" -> "Ah*** Fa***"
   */
  function sensorNama(namaLengkap) {
    if (!namaLengkap) return '-';
    return namaLengkap
      .trim()
      .split(/\s+/)
      .map(function (kata) {
        if (kata.length <= 2) return kata[0] + '*';
        return kata.slice(0, 2) + '*'.repeat(kata.length - 2);
      })
      .join(' ');
  }

  function getBadgeStatus(status) {
    const peta = {
      menunggu: '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle badge-status">Menunggu Verifikasi</span>',
      disetujui: '<span class="badge bg-success-subtle text-success border border-success-subtle badge-status">Disetujui</span>',
      ditolak: '<span class="badge bg-danger-subtle text-danger border border-danger-subtle badge-status">Ditolak</span>',
      selesai: '<span class="badge bg-primary-subtle text-primary border border-primary-subtle badge-status">Selesai</span>'
    };
    return peta[status] || `<span class="badge bg-secondary">${window.KuaData.escapeHtml(status)}</span>`;
  }

  function cariDanTampilkan(kodeInput) {
    const kode = kodeInput.trim().toUpperCase();
    if (!kode) return;

    const daftarPendaftaran = window.KuaData.ambilData('pendaftaran');
    const pendaftaran = daftarPendaftaran.find(function (p) {
      return p.kode_pendaftaran.toUpperCase() === kode;
    });

    if (!pendaftaran) {
      hasilContainer.innerHTML =
        '<div class="alert alert-warning text-center shadow-sm">' +
        '  <i class="bi bi-info-circle me-2"></i>Kode pendaftaran <strong>' +
        window.KuaData.escapeHtml(kode) +
        '</strong> tidak ditemukan. Periksa kembali kode Anda.' +
        '</div>';
      return;
    }

    const jadwal = window.KuaData.ambilData('jadwal').find(function (j) {
      return Number(j.id_jadwal) === Number(pendaftaran.id_jadwal);
    });
    const layanan = jadwal
      ? window.KuaData.ambilData('layanan').find(function (l) {
          return Number(l.id_layanan) === Number(jadwal.id_layanan);
        })
      : null;
    const petugas = jadwal
      ? window.KuaData.ambilData('pengguna').find(function (u) {
          return Number(u.id_pengguna) === Number(jadwal.id_pengguna);
        })
      : null;

    const infoJadwal = jadwal
      ? `${window.KuaData.formatTanggalIndo(jadwal.tanggal)}, ${jadwal.jam_mulai}–${jadwal.jam_selesai}`
      : '-';

    // Catatan: NIK sengaja tidak ditampilkan sesuai aturan privasi
    hasilContainer.innerHTML =
      '<div class="card card-kua p-4 shadow-sm">' +
      '  <div class="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">' +
      '    <div>' +
      '      <div class="text-muted small">Kode Pendaftaran</div>' +
      `      <div class="fs-5 fw-bold">${window.KuaData.escapeHtml(pendaftaran.kode_pendaftaran)}</div>` +
      '    </div>' +
      `    <div>${getBadgeStatus(pendaftaran.status)}</div>` +
      '  </div>' +
      '  <div class="row g-3">' +
      '    <div class="col-12 col-sm-6">' +
      '      <div class="text-muted small">Nama Pemohon</div>' +
      `      <div class="fw-semibold">${window.KuaData.escapeHtml(sensorNama(pendaftaran.nama_pemohon))}</div>` +
      '    </div>' +
      '    <div class="col-12 col-sm-6">' +
      '      <div class="text-muted small">Layanan</div>' +
      `      <div class="fw-semibold">${window.KuaData.escapeHtml(layanan ? layanan.nama_layanan : '-')}</div>` +
      '    </div>' +
      '    <div class="col-12 col-sm-6">' +
      '      <div class="text-muted small">Jadwal Konsultasi</div>' +
      `      <div class="fw-semibold">${window.KuaData.escapeHtml(infoJadwal)}</div>` +
      '    </div>' +
      '    <div class="col-12 col-sm-6">' +
      '      <div class="text-muted small">Petugas</div>' +
      `      <div class="fw-semibold">${window.KuaData.escapeHtml(petugas ? petugas.nama_lengkap : '-')}</div>` +
      '    </div>' +
      '  </div>' +
      '</div>';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    cariDanTampilkan(inputKode.value);
  });

  // Cek otomatis jika ada ?kode= di URL
  const params = new URLSearchParams(window.location.search);
  const kodeParam = params.get('kode');
  if (kodeParam) {
    inputKode.value = kodeParam;
    cariDanTampilkan(kodeParam);
  }
})();
