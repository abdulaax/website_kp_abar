/**
 * admin-rekap.js
 * Halaman rekapitulasi pendaftaran per layanan dan per status (untuk petugas, admin, dan kepala_kua).
 * Kepala KUA hanya dapat melihat dan mencetak laporan.
 */

(function () {
  const user = window.KuaAuth.wajibLogin(['admin', 'petugas', 'kepala_kua']);
  if (!user) return;

  window.KuaAuth.renderLayoutAdmin(user, 'rekap');

  const inputAwal = document.getElementById('tanggalAwal');
  const inputAkhir = document.getElementById('tanggalAkhir');
  const selectLayanan = document.getElementById('filterRekapLayanan');
  const formFilter = document.getElementById('formFilterRekap');
  const btnCetak = document.getElementById('btnCetakRekap');

  // Set default rentang tanggal ke awal bulan ini s/d hari ini
  const hariIni = window.KuaData.getHariIni();
  inputAwal.value = hariIni.slice(0, 8) + '01';
  inputAkhir.value = hariIni;

  function muatDropdownLayanan() {
    const layanan = window.KuaData.ambilData('layanan');
    selectLayanan.innerHTML = '<option value="">Semua layanan</option>';
    layanan.forEach(function (l) {
      const opt = document.createElement('option');
      opt.value = l.id_layanan;
      opt.textContent = l.nama_layanan;
      selectLayanan.appendChild(opt);
    });
  }

  function tampilkanRekap() {
    const tglAwal = inputAwal.value;
    const tglAkhir = inputAkhir.value;
    const idLayananFilter = selectLayanan.value;

    const daftarLayanan = window.KuaData.ambilData('layanan');
    const daftarJadwal = window.KuaData.ambilData('jadwal');
    const daftarPendaftaran = window.KuaData.ambilData('pendaftaran');

    // Update teks periode untuk kop cetak
    const teksPeriode =
      `Periode: ${tglAwal ? window.KuaData.formatTanggalIndo(tglAwal) : 'Semua'} ` +
      `s/d ${tglAkhir ? window.KuaData.formatTanggalIndo(tglAkhir) : 'Semua'}`;
    document.getElementById('infoPeriodeCetak').textContent = teksPeriode;

    // Gabungkan pendaftaran dengan info jadwal & layanan
    const dataGabungan = daftarPendaftaran
      .map(function (p) {
        const jadwal = daftarJadwal.find(function (j) {
          return Number(j.id_jadwal) === Number(p.id_jadwal);
        });
        const layanan = jadwal
          ? daftarLayanan.find(function (l) {
              return Number(l.id_layanan) === Number(jadwal.id_layanan);
            })
          : null;
        return Object.assign({}, p, {
          jadwal: jadwal,
          layanan: layanan
        });
      })
      .filter(function (item) {
        if (tglAwal && item.tanggal_daftar < tglAwal) return false;
        if (tglAkhir && item.tanggal_daftar > tglAkhir) return false;
        if (
          idLayananFilter &&
          (!item.layanan || Number(item.layanan.id_layanan) !== Number(idLayananFilter))
        ) {
          return false;
        }
        return true;
      });

    // Hitung jumlah per status
    const hitungStatus = { menunggu: 0, disetujui: 0, ditolak: 0, selesai: 0 };
    dataGabungan.forEach(function (item) {
      if (hitungStatus.hasOwnProperty(item.status)) {
        hitungStatus[item.status]++;
      }
    });

    document.getElementById('rekapMenunggu').textContent = hitungStatus.menunggu;
    document.getElementById('rekapDisetujui').textContent = hitungStatus.disetujui;
    document.getElementById('rekapDitolak').textContent = hitungStatus.ditolak;
    document.getElementById('rekapSelesai').textContent = hitungStatus.selesai;

    // Hitung rekap per layanan
    const layananDitampilkan = idLayananFilter
      ? daftarLayanan.filter(function (l) {
          return Number(l.id_layanan) === Number(idLayananFilter);
        })
      : daftarLayanan;

    const tbodyLayanan = document.getElementById('tabelRekapLayananBody');
    if (layananDitampilkan.length === 0) {
      tbodyLayanan.innerHTML =
        '<tr><td colspan="6" class="text-center text-muted py-3">Tidak ada data layanan.</td></tr>';
    } else {
      tbodyLayanan.innerHTML = layananDitampilkan
        .map(function (l) {
          const itemLayanan = dataGabungan.filter(function (d) {
            return d.layanan && Number(d.layanan.id_layanan) === Number(l.id_layanan);
          });
          const m = itemLayanan.filter(function (d) { return d.status === 'menunggu'; }).length;
          const ds = itemLayanan.filter(function (d) { return d.status === 'disetujui'; }).length;
          const dt = itemLayanan.filter(function (d) { return d.status === 'ditolak'; }).length;
          const sl = itemLayanan.filter(function (d) { return d.status === 'selesai'; }).length;

          return (
            '<tr>' +
            `  <td class="ps-3 fw-medium">${window.KuaData.escapeHtml(l.nama_layanan)}</td>` +
            `  <td class="text-center">${m}</td>` +
            `  <td class="text-center">${ds}</td>` +
            `  <td class="text-center">${dt}</td>` +
            `  <td class="text-center">${sl}</td>` +
            `  <td class="text-center pe-3 fw-bold">${itemLayanan.length}</td>` +
            '</tr>'
          );
        })
        .join('');
    }

    // Isi rincian tabel pendaftaran
    const tbodyRincian = document.getElementById('tabelRekapRincianBody');
    if (dataGabungan.length === 0) {
      tbodyRincian.innerHTML =
        '<tr><td colspan="6" class="text-center text-muted py-4">Tidak ada pendaftaran pada periode yang dipilih.</td></tr>';
      return;
    }

    tbodyRincian.innerHTML = dataGabungan
      .map(function (item) {
        const infoJadwal = item.jadwal
          ? `${window.KuaData.formatTanggalIndo(item.jadwal.tanggal)} ${item.jadwal.jam_mulai}`
          : '-';
        return (
          '<tr>' +
          `  <td class="ps-3 fw-semibold">${window.KuaData.escapeHtml(item.kode_pendaftaran)}</td>` +
          `  <td>${window.KuaData.formatTanggalIndo(item.tanggal_daftar)}</td>` +
          `  <td>${window.KuaData.escapeHtml(item.nama_pemohon)}</td>` +
          `  <td>${window.KuaData.escapeHtml(item.layanan ? item.layanan.nama_layanan : '-')}</td>` +
          `  <td>${window.KuaData.escapeHtml(infoJadwal)}</td>` +
          `  <td class="pe-3 text-capitalize fw-medium">${window.KuaData.escapeHtml(item.status)}</td>` +
          '</tr>'
        );
      })
      .join('');
  }

  formFilter.addEventListener('submit', function (e) {
    e.preventDefault();
    tampilkanRekap();
  });

  btnCetak.addEventListener('click', function () {
    window.print();
  });

  muatDropdownLayanan();
  tampilkanRekap();
})();
