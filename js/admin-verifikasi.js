/**
 * admin-verifikasi.js
 * Menampilkan seluruh daftar pendaftaran beserta tombol Setujui, Tolak,
 * Jadwal Ulang (memilih jadwal lain yang punya kuota), dan Tandai Selesai.
 */

(function () {
  const user = window.KuaAuth.wajibLogin(['admin', 'petugas']);
  if (!user) return;

  window.KuaAuth.renderLayoutAdmin(user, 'verifikasi');

  const alertBox = document.getElementById('alertVerifikasi');
  const tbody = document.getElementById('tabelVerifikasiBody');
  const cariInput = document.getElementById('cariPemohon');
  const filterStatus = document.getElementById('filterStatus');
  const jumlahText = document.getElementById('jumlahDataTampil');
  const modalJadwalUlang = new bootstrap.Modal(document.getElementById('modalJadwalUlang'));

  function tampilkanNotifikasi(jenis, pesan) {
    alertBox.className = `alert alert-${jenis} alert-dismissible fade show`;
    alertBox.innerHTML =
      window.KuaData.escapeHtml(pesan) +
      '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>';
  }

  function getBadgeStatus(status) {
    const peta = {
      menunggu: '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">Menunggu</span>',
      disetujui: '<span class="badge bg-success-subtle text-success border border-success-subtle">Disetujui</span>',
      ditolak: '<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Ditolak</span>',
      selesai: '<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Selesai</span>'
    };
    return peta[status] || status;
  }

  function muatTabel() {
    const kataKunci = cariInput.value.trim().toLowerCase();
    const statusDipilih = filterStatus.value;

    const daftarPendaftaran = window.KuaData.ambilData('pendaftaran').slice().reverse();
    const daftarJadwal = window.KuaData.ambilData('jadwal');
    const daftarLayanan = window.KuaData.ambilData('layanan');

    const terfilter = daftarPendaftaran.filter(function (p) {
      if (statusDipilih && p.status !== statusDipilih) return false;
      if (kataKunci) {
        const cocokKode = (p.kode_pendaftaran || '').toLowerCase().includes(kataKunci);
        const cocokNama = (p.nama_pemohon || '').toLowerCase().includes(kataKunci);
        if (!cocokKode && !cocokNama) return false;
      }
      return true;
    });

    jumlahText.textContent = `Menampilkan ${terfilter.length} pendaftaran`;

    if (terfilter.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="7" class="text-center text-muted py-4">Data pendaftaran tidak ditemukan.</td></tr>';
      return;
    }

    tbody.innerHTML = terfilter
      .map(function (p) {
        const jadwal = daftarJadwal.find(function (j) {
          return Number(j.id_jadwal) === Number(p.id_jadwal);
        });
        const layanan = jadwal
          ? daftarLayanan.find(function (l) {
              return Number(l.id_layanan) === Number(jadwal.id_layanan);
            })
          : null;

        const infoJadwal = jadwal
          ? `${window.KuaData.formatTanggalIndo(jadwal.tanggal)}, ${jadwal.jam_mulai}–${jadwal.jam_selesai}`
          : '-';

        let tombolAksi = '';
        if (p.status === 'menunggu') {
          tombolAksi =
            `<button class="btn btn-success btn-sm me-1 mb-1 btn-aksi" data-aksi="setujui" data-id="${p.id_pendaftaran}">Setujui</button>` +
            `<button class="btn btn-outline-danger btn-sm me-1 mb-1 btn-aksi" data-aksi="tolak" data-id="${p.id_pendaftaran}">Tolak</button>` +
            `<button class="btn btn-outline-dark btn-sm mb-1 btn-aksi" data-aksi="ulang" data-id="${p.id_pendaftaran}">Ulang</button>`;
        } else if (p.status === 'disetujui') {
          tombolAksi =
            `<button class="btn btn-primary btn-sm me-1 mb-1 btn-aksi" data-aksi="selesai" data-id="${p.id_pendaftaran}">Tandai Selesai</button>` +
            `<button class="btn btn-outline-dark btn-sm mb-1 btn-aksi" data-aksi="ulang" data-id="${p.id_pendaftaran}">Ulang</button>`;
        } else {
          tombolAksi =
            `<button class="btn btn-outline-dark btn-sm mb-1 btn-aksi" data-aksi="ulang" data-id="${p.id_pendaftaran}">Ulang</button>`;
        }

        return (
          '<tr>' +
          `  <td class="ps-3 fw-semibold">${window.KuaData.escapeHtml(p.kode_pendaftaran)}</td>` +
          `  <td><div class="fw-medium">${window.KuaData.escapeHtml(p.nama_pemohon)}</div><div class="small text-muted">Daftar: ${window.KuaData.formatTanggalIndo(p.tanggal_daftar)}</div></td>` +
          `  <td><div class="small">${window.KuaData.escapeHtml(p.nik)}</div><div class="small text-muted">${window.KuaData.escapeHtml(p.no_hp)}</div></td>` +
          `  <td><div class="fw-medium">${window.KuaData.escapeHtml(layanan ? layanan.nama_layanan : '-')}</div><div class="small text-muted">${window.KuaData.escapeHtml(infoJadwal)}</div></td>` +
          `  <td class="small" style="max-width:220px;">${window.KuaData.escapeHtml(p.keperluan)}</td>` +
          `  <td>${getBadgeStatus(p.status)}</td>` +
          `  <td class="text-center pe-3">${tombolAksi}</td>` +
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
      select.innerHTML = '<option value="">Tidak ada jadwal lain yang punya kuota</option>';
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
      tampilkanNotifikasi('success', 'Status pendaftaran diubah menjadi Disetujui.');
      muatTabel();
    } else if (aksi === 'tolak') {
      window.KuaData.ubahData('pendaftaran', id, { status: 'ditolak' });
      tampilkanNotifikasi('warning', 'Status pendaftaran diubah menjadi Ditolak.');
      muatTabel();
    } else if (aksi === 'selesai') {
      window.KuaData.ubahData('pendaftaran', id, { status: 'selesai' });
      tampilkanNotifikasi('primary', 'Konsultasi ditandai Selesai.');
      muatTabel();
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
    tampilkanNotifikasi('success', 'Jadwal pendaftaran berhasil diperbarui.');
    muatTabel();
  });

  cariInput.addEventListener('input', muatTabel);
  filterStatus.addEventListener('change', muatTabel);

  muatTabel();
})();
