/**
 * jadwal.js
 * Menampilkan daftar jadwal layanan yang akan datang dan layanan aktif,
 * lengkap dengan filter layanan & tanggal serta pagination.
 */

(function () {
  const filterLayanan = document.getElementById('filterLayanan');
  const filterTanggal = document.getElementById('filterTanggal');
  const formFilter = document.getElementById('formFilterJadwal');
  const btnReset = document.getElementById('btnResetFilter');
  const tbody = document.getElementById('tabelJadwalBody');
  const pagination = document.getElementById('paginationJadwal');

  const ITEM_PER_HALAMAN = 6;
  let halamanSaatIni = 1;

  // Isi opsi dropdown layanan (hanya layanan aktif)
  function muatDropdownLayanan() {
    const layananAktif = window.KuaData.ambilData('layanan').filter(function (l) {
      return l.status === 'aktif';
    });

    filterLayanan.innerHTML = '<option value="">Semua layanan</option>';
    layananAktif.forEach(function (l) {
      const opt = document.createElement('option');
      opt.value = l.id_layanan;
      opt.textContent = l.nama_layanan;
      filterLayanan.appendChild(opt);
    });

    // Cek apakah ada parameter ?layanan= di URL
    const params = new URLSearchParams(window.location.search);
    if (params.get('layanan')) {
      filterLayanan.value = params.get('layanan');
    }
  }

  // Ambil jadwal yang memenuhi syarat: tanggal >= hari ini dan layanan aktif
  function ambilJadwalTerfilter() {
    const hariIni = window.KuaData.getHariIni();
    const daftarLayanan = window.KuaData.ambilData('layanan');
    const daftarPengguna = window.KuaData.ambilData('pengguna');
    const daftarJadwal = window.KuaData.ambilData('jadwal');

    const idLayananDipilih = filterLayanan.value;
    const tglDipilih = filterTanggal.value;

    const hasil = daftarJadwal
      .map(function (j) {
        const layanan = daftarLayanan.find(function (l) {
          return Number(l.id_layanan) === Number(j.id_layanan);
        });
        const petugas = daftarPengguna.find(function (u) {
          return Number(u.id_pengguna) === Number(j.id_pengguna);
        });
        const sisaKuota = window.KuaData.hitungSisaKuota(j.id_jadwal);

        return Object.assign({}, j, {
          layanan: layanan,
          nama_layanan: layanan ? layanan.nama_layanan : '-',
          nama_petugas: petugas ? petugas.nama_lengkap : '-',
          sisa_kuota: sisaKuota
        });
      })
      .filter(function (item) {
        // Hanya layanan aktif dan tanggal belum lewat
        if (!item.layanan || item.layanan.status !== 'aktif') return false;
        if (item.tanggal < hariIni) return false;

        if (idLayananDipilih && Number(item.id_layanan) !== Number(idLayananDipilih)) {
          return false;
        }
        if (tglDipilih && item.tanggal !== tglDipilih) {
          return false;
        }
        return true;
      })
      .sort(function (a, b) {
        // Urutkan dari tanggal & jam terdekat
        if (a.tanggal !== b.tanggal) return a.tanggal.localeCompare(b.tanggal);
        return a.jam_mulai.localeCompare(b.jam_mulai);
      });

    return hasil;
  }

  // Render tabel & pagination
  function tampilkanJadwal() {
    const semuaData = ambilJadwalTerfilter();
    const totalHalaman = Math.max(1, Math.ceil(semuaData.length / ITEM_PER_HALAMAN));
    if (halamanSaatIni > totalHalaman) halamanSaatIni = totalHalaman;

    const mulai = (halamanSaatIni - 1) * ITEM_PER_HALAMAN;
    const dataHalaman = semuaData.slice(mulai, mulai + ITEM_PER_HALAMAN);

    if (dataHalaman.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="7" class="text-center text-muted py-4">Tidak ada jadwal layanan yang tersedia sesuai filter.</td></tr>';
      pagination.innerHTML = '';
      return;
    }

    tbody.innerHTML = dataHalaman
      .map(function (item, idx) {
        const nomor = mulai + idx + 1;
        const penuh = item.sisa_kuota <= 0;
        const teksKuota = penuh
          ? '<span class="badge bg-secondary-subtle text-secondary border">0 (Penuh)</span>'
          : `<span class="fw-semibold text-success">${item.sisa_kuota}</span>`;
        const tombolAksi = penuh
          ? '<span class="text-muted">—</span>'
          : `<a href="daftar.html?jadwal=${item.id_jadwal}" class="btn btn-outline-kua btn-sm px-3">Daftar</a>`;

        return (
          '<tr>' +
          `  <td class="ps-3">${nomor}</td>` +
          `  <td class="fw-medium">${window.KuaData.escapeHtml(item.nama_layanan)}</td>` +
          `  <td>${window.KuaData.formatTanggalIndo(item.tanggal)}</td>` +
          `  <td>${window.KuaData.escapeHtml(item.jam_mulai)}–${window.KuaData.escapeHtml(item.jam_selesai)}</td>` +
          `  <td>${window.KuaData.escapeHtml(item.nama_petugas)}</td>` +
          `  <td class="text-center">${teksKuota}</td>` +
          `  <td class="text-center pe-3">${tombolAksi}</td>` +
          '</tr>'
        );
      })
      .join('');

    renderPagination(totalHalaman);
  }

  function renderPagination(totalHalaman) {
    if (totalHalaman <= 1) {
      pagination.innerHTML = '';
      return;
    }

    let html = '';
    html += `<li class="page-item ${halamanSaatIni === 1 ? 'disabled' : ''}">` +
            `<a class="page-link" href="#" data-page="${halamanSaatIni - 1}">&laquo; Sebelumnya</a></li>`;

    for (let i = 1; i <= totalHalaman; i++) {
      html += `<li class="page-item ${i === halamanSaatIni ? 'active' : ''}">` +
              `<a class="page-link" href="#" data-page="${i}">${i}</a></li>`;
    }

    html += `<li class="page-item ${halamanSaatIni === totalHalaman ? 'disabled' : ''}">` +
            `<a class="page-link" href="#" data-page="${halamanSaatIni + 1}">Berikutnya &raquo;</a></li>`;

    pagination.innerHTML = html;

    pagination.querySelectorAll('a.page-link').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        const target = Number(link.getAttribute('data-page'));
        if (target >= 1 && target <= totalHalaman) {
          halamanSaatIni = target;
          tampilkanJadwal();
        }
      });
    });
  }

  formFilter.addEventListener('submit', function (e) {
    e.preventDefault();
    halamanSaatIni = 1;
    tampilkanJadwal();
  });

  btnReset.addEventListener('click', function () {
    filterLayanan.value = '';
    filterTanggal.value = '';
    halamanSaatIni = 1;
    tampilkanJadwal();
  });

  muatDropdownLayanan();
  tampilkanJadwal();
})();
