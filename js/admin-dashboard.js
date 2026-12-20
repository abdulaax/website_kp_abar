/**
 * admin-dashboard.js
 * Menampilkan 4 kartu statistik dan tabel pendaftaran berstatus 'menunggu'
 * lengkap dengan aksi Setujui, Tolak, dan Jadwal Ulang.
 */

(function () {
  const user = window.KuaAuth.wajibLogin(['admin', 'petugas']);
  if (!user) return;

  window.KuaAuth.renderLayoutAdmin(user, 'dashboard');

  const alertBox = document.getElementById('alertDashboard');
  const tbody = document.getElementById('tabelMenungguBody');
  const btnResetData = document.getElementById('btnResetData');
  const modalEl = document.getElementById('modalJadwalUlang');
  const modalJadwalUlang = new bootstrap.Modal(modalEl);

  // Tampilkan tombol Reset Data Contoh khusus untuk admin
  if (user.peran === 'admin' && btnResetData) {
    btnResetData.classList.remove('d-none');
    btnResetData.addEventListener('click', function () {
      if (confirm('Reset seluruh data ke data contoh awal? Perubahan data saat ini akan diganti.')) {
        window.KuaData.resetDataContoh();
        tampilkanNotifikasi('success', 'Data berhasil direset ke data contoh awal.');
        muatDashboard();
      }
    });
  }

  function tampilkanNotifikasi(jenis, pesan) {
    alertBox.className = `alert alert-${jenis} alert-dismissible fade show`;
    alertBox.innerHTML =
      window.KuaData.escapeHtml(pesan) +
      '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>';
  }

  function muatDashboard() {
    const hariIni = window.KuaData.getHariIni();
    const bulanIni = hariIni.slice(0, 7); // YYYY-MM

    const daftarPendaftaran = window.KuaData.ambilData('pendaftaran');
    const daftarJadwal = window.KuaData.ambilData('jadwal');
    const daftarLayanan = window.KuaData.ambilData('layanan');

    // Hitung 4 kartu ringkasan
    const jumlahHariIni = daftarPendaftaran.filter(function (p) {
      return p.tanggal_daftar === hariIni;
    }).length;
    const daftarMenunggu = daftarPendaftaran.filter(function (p) {
      return p.status === 'menunggu';
    });
    const jumlahDisetujui = daftarPendaftaran.filter(function (p) {
      return p.status === 'disetujui';
    }).length;
    const jumlahBulanIni = daftarPendaftaran.filter(function (p) {
      return (p.tanggal_daftar || '').startsWith(bulanIni);
    }).length;

    document.getElementById('statHariIni').textContent = jumlahHariIni;
    document.getElementById('statMenunggu').textContent = daftarMenunggu.length;
    document.getElementById('statDisetujui').textContent = jumlahDisetujui;
    document.getElementById('statBulanIni').textContent = jumlahBulanIni;

    if (daftarMenunggu.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="5" class="text-center text-muted py-4">Tidak ada pendaftaran yang menunggu verifikasi.</td></tr>';
      return;
    }

    tbody.innerHTML = daftarMenunggu
      .map(function (p) {
        const jadwal = daftarJadwal.find(function (j) {
          return Number(j.id_jadwal) === Number(p.id_jadwal);
        });
        const layanan = jadwal
          ? daftarLayanan.find(function (l) {
              return Number(l.id_layanan) === Number(jadwal.id_layanan);
            })
          : null;

        const teksJadwal = jadwal
          ? `${window.KuaData.formatTanggalIndo(jadwal.tanggal)} ${jadwal.jam_mulai}`
          : '-';

        return (
          '<tr>' +
          `  <td class="ps-3 fw-semibold">${window.KuaData.escapeHtml(p.kode_pendaftaran)}</td>` +
          `  <td>${window.KuaData.escapeHtml(p.nama_pemohon)}</td>` +
          `  <td>${window.KuaData.escapeHtml(layanan ? layanan.nama_layanan : '-')}</td>` +
          `  <td>${window.KuaData.escapeHtml(teksJadwal)}</td>` +
          '  <td class="text-center pe-3 text-nowrap">' +
          `    <button class="btn btn-success btn-sm me-1 btn-aksi" data-aksi="setujui" data-id="${p.id_pendaftaran}">Setujui</button>` +
          `    <button class="btn btn-outline-danger btn-sm me-1 btn-aksi" data-aksi="tolak" data-id="${p.id_pendaftaran}">Tolak</button>` +
          `    <button class="btn btn-outline-dark btn-sm btn-aksi" data-aksi="ulang" data-id="${p.id_pendaftaran}">Ulang</button>` +
          '  </td>' +
          '</tr>'
        );
      })
      .join('');
  }

  function bukaModalJadwalUlang(idPendaftaran) {
    const p = window.KuaData.ambilData('pendaftaran').find(function (item) {
      return Number(item.id_pendaftaran) === Number(idPendaftaran);
    });
    if (!p) return;

    const hariIni = window.KuaData.getHariIni();
    const daftarLayanan = window.KuaData.ambilData('layanan');
    const jadwalTersedia = window.KuaData.ambilData('jadwal').filter(function (j) {
      return (
        j.tanggal >= hariIni &&
        Number(j.id_jadwal) !== Number(p.id_jadwal) &&
        window.KuaData.hitungSisaKuota(j.id_jadwal) > 0
      );
    });

    document.getElementById('rescheduleIdPendaftaran').value = p.id_pendaftaran;
    document.getElementById('rescheduleNamaPemohon').textContent = p.nama_pemohon;
    document.getElementById('rescheduleKode').textContent = p.kode_pendaftaran;

    const select = document.getElementById('selectJadwalBaru');
    select.innerHTML = '';

    if (jadwalTersedia.length === 0) {
      select.innerHTML = '<option value="">Tidak ada jadwal lain dengan kuota tersedia</option>';
    } else {
      jadwalTersedia.forEach(function (j) {
        const layanan = daftarLayanan.find(function (l) {
          return Number(l.id_layanan) === Number(j.id_layanan);
        });
        const sisa = window.KuaData.hitungSisaKuota(j.id_jadwal);
        const opt = document.createElement('option');
        opt.value = j.id_jadwal;
        opt.textContent =
          `${layanan ? layanan.nama_layanan : '-'} | ` +
          `${window.KuaData.formatTanggalIndo(j.tanggal)} ${j.jam_mulai}–${j.jam_selesai} (Sisa: ${sisa})`;
        select.appendChild(opt);
      });
    }

    modalJadwalUlang.show();
  }

  tbody.addEventListener('click', function (e) {
    const btn = e.target.closest('.btn-aksi');
    if (!btn) return;

    const aksi = btn.getAttribute('data-aksi');
    const id = Number(btn.getAttribute('data-id'));

    if (aksi === 'setujui') {
      window.KuaData.ubahData('pendaftaran', id, { status: 'disetujui' });
      tampilkanNotifikasi('success', 'Pendaftaran berhasil disetujui.');
      muatDashboard();
    } else if (aksi === 'tolak') {
      window.KuaData.ubahData('pendaftaran', id, { status: 'ditolak' });
      tampilkanNotifikasi('warning', 'Pendaftaran telah ditolak.');
      muatDashboard();
    } else if (aksi === 'ulang') {
      bukaModalJadwalUlang(id);
    }
  });

  document.getElementById('formJadwalUlang').addEventListener('submit', function (e) {
    e.preventDefault();
    const idPendaftaran = Number(document.getElementById('rescheduleIdPendaftaran').value);
    const idJadwalBaru = Number(document.getElementById('selectJadwalBaru').value);

    if (!idJadwalBaru) {
      tampilkanNotifikasi('warning', 'Pilih jadwal baru terlebih dahulu.');
      return;
    }

    window.KuaData.ubahData('pendaftaran', idPendaftaran, {
      id_jadwal: idJadwalBaru,
      status: 'disetujui'
    });
    modalJadwalUlang.hide();
    tampilkanNotifikasi('success', 'Pendaftaran berhasil dijadwalkan ulang dan disetujui.');
    muatDashboard();
  });

  muatDashboard();
})();
