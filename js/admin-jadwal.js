/**
 * admin-jadwal.js
 * Pengelolaan CRUD jadwal (admin dan petugas):
 * tambah, ubah, hapus jadwal dengan validasi jam_selesai > jam_mulai.
 */

(function () {
  const user = window.KuaAuth.wajibLogin(['admin', 'petugas']);
  if (!user) return;

  window.KuaAuth.renderLayoutAdmin(user, 'jadwal');

  const alertBox = document.getElementById('alertJadwal');
  const tbody = document.getElementById('tabelKelolaJadwalBody');
  const modalEl = document.getElementById('modalJadwal');
  const modalJadwal = new bootstrap.Modal(modalEl);
  const errorModal = document.getElementById('errorModalJadwal');
  const form = document.getElementById('formJadwal');

  function tampilkanNotifikasi(jenis, pesan) {
    alertBox.className = `alert alert-${jenis} alert-dismissible fade show`;
    alertBox.innerHTML =
      window.KuaData.escapeHtml(pesan) +
      '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>';
  }

  function muatOpsiForm() {
    const layanan = window.KuaData.ambilData('layanan');
    const petugas = window.KuaData.ambilData('pengguna').filter(function (u) {
      return u.peran === 'petugas' || u.peran === 'admin';
    });

    const selLayanan = document.getElementById('jadwalLayanan');
    selLayanan.innerHTML = layanan
      .map(function (l) {
        const ketStatus = l.status === 'nonaktif' ? ' (Nonaktif)' : '';
        return `<option value="${l.id_layanan}">${window.KuaData.escapeHtml(l.nama_layanan + ketStatus)}</option>`;
      })
      .join('');

    const selPetugas = document.getElementById('jadwalPetugas');
    selPetugas.innerHTML = petugas
      .map(function (u) {
        return `<option value="${u.id_pengguna}">${window.KuaData.escapeHtml(u.nama_lengkap)} (${u.peran})</option>`;
      })
      .join('');
  }

  function muatTabel() {
    const daftarJadwal = window.KuaData.ambilData('jadwal')
      .slice()
      .sort(function (a, b) {
        if (a.tanggal !== b.tanggal) return b.tanggal.localeCompare(a.tanggal);
        return a.jam_mulai.localeCompare(b.jam_mulai);
      });

    const daftarLayanan = window.KuaData.ambilData('layanan');
    const daftarPengguna = window.KuaData.ambilData('pengguna');

    if (daftarJadwal.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="8" class="text-center text-muted py-4">Belum ada data jadwal.</td></tr>';
      return;
    }

    tbody.innerHTML = daftarJadwal
      .map(function (j, idx) {
        const layanan = daftarLayanan.find(function (l) {
          return Number(l.id_layanan) === Number(j.id_layanan);
        });
        const petugas = daftarPengguna.find(function (u) {
          return Number(u.id_pengguna) === Number(j.id_pengguna);
        });
        const sisa = window.KuaData.hitungSisaKuota(j.id_jadwal);

        return (
          '<tr>' +
          `  <td class="ps-3">${idx + 1}</td>` +
          `  <td class="fw-medium">${window.KuaData.escapeHtml(layanan ? layanan.nama_layanan : '-')}</td>` +
          `  <td>${window.KuaData.formatTanggalIndo(j.tanggal)}</td>` +
          `  <td>${window.KuaData.escapeHtml(j.jam_mulai)}–${window.KuaData.escapeHtml(j.jam_selesai)}</td>` +
          `  <td>${window.KuaData.escapeHtml(petugas ? petugas.nama_lengkap : '-')}</td>` +
          `  <td class="text-center">${Number(j.kuota)}</td>` +
          `  <td class="text-center fw-semibold ${sisa <= 0 ? 'text-danger' : 'text-success'}">${sisa}</td>` +
          '  <td class="text-center pe-3 text-nowrap">' +
          `    <button class="btn btn-outline-primary btn-sm me-1 btn-ubah" data-id="${j.id_jadwal}">Ubah</button>` +
          `    <button class="btn btn-outline-danger btn-sm btn-hapus" data-id="${j.id_jadwal}">Hapus</button>` +
          '  </td>' +
          '</tr>'
        );
      })
      .join('');
  }

  document.getElementById('btnTambahJadwal').addEventListener('click', function () {
    muatOpsiForm();
    form.reset();
    document.getElementById('idJadwal').value = '';
    document.getElementById('jadwalTanggal').value = window.KuaData.getHariIni();
    document.getElementById('jadwalJamMulai').value = '08:00';
    document.getElementById('jadwalJamSelesai').value = '09:00';
    document.getElementById('jadwalKuota').value = '5';
    document.getElementById('judulModalJadwal').textContent = 'Tambah Jadwal';
    errorModal.classList.add('d-none');
    modalJadwal.show();
  });

  tbody.addEventListener('click', function (e) {
    const btnUbah = e.target.closest('.btn-ubah');
    const btnHapus = e.target.closest('.btn-hapus');

    if (btnUbah) {
      const id = Number(btnUbah.getAttribute('data-id'));
      const jadwal = window.KuaData.ambilData('jadwal').find(function (j) {
        return Number(j.id_jadwal) === id;
      });
      if (!jadwal) return;

      muatOpsiForm();
      document.getElementById('idJadwal').value = jadwal.id_jadwal;
      document.getElementById('jadwalLayanan').value = jadwal.id_layanan;
      document.getElementById('jadwalTanggal').value = jadwal.tanggal;
      document.getElementById('jadwalJamMulai').value = jadwal.jam_mulai;
      document.getElementById('jadwalJamSelesai').value = jadwal.jam_selesai;
      document.getElementById('jadwalPetugas').value = jadwal.id_pengguna;
      document.getElementById('jadwalKuota').value = jadwal.kuota;
      document.getElementById('judulModalJadwal').textContent = 'Ubah Jadwal';
      errorModal.classList.add('d-none');
      modalJadwal.show();
    }

    if (btnHapus) {
      const id = Number(btnHapus.getAttribute('data-id'));
      if (confirm('Yakin ingin menghapus jadwal ini?')) {
        window.KuaData.hapusData('jadwal', id);
        tampilkanNotifikasi('success', 'Jadwal berhasil dihapus.');
        muatTabel();
      }
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorModal.classList.add('d-none');

    const idJadwal = document.getElementById('idJadwal').value;
    const idLayanan = Number(document.getElementById('jadwalLayanan').value);
    const tanggal = document.getElementById('jadwalTanggal').value;
    const jamMulai = document.getElementById('jadwalJamMulai').value;
    const jamSelesai = document.getElementById('jadwalJamSelesai').value;
    const idPetugas = Number(document.getElementById('jadwalPetugas').value);
    const kuota = Number(document.getElementById('jadwalKuota').value);

    // Validasi jam selesai harus lebih besar dari jam mulai
    if (jamSelesai <= jamMulai) {
      errorModal.textContent = 'Jam selesai harus lebih besar dari jam mulai.';
      errorModal.classList.remove('d-none');
      return;
    }

    if (kuota < 1) {
      errorModal.textContent = 'Kuota minimal adalah 1.';
      errorModal.classList.remove('d-none');
      return;
    }

    const payload = {
      id_layanan: idLayanan,
      id_pengguna: idPetugas,
      tanggal: tanggal,
      jam_mulai: jamMulai,
      jam_selesai: jamSelesai,
      kuota: kuota
    };

    if (idJadwal) {
      window.KuaData.ubahData('jadwal', Number(idJadwal), payload);
      tampilkanNotifikasi('success', 'Jadwal berhasil diperbarui.');
    } else {
      window.KuaData.tambahData('jadwal', payload);
      tampilkanNotifikasi('success', 'Jadwal baru berhasil ditambahkan.');
    }

    modalJadwal.hide();
    muatTabel();
  });

  muatTabel();
})();
