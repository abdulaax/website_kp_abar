/**
 * daftar.js
 * Menangani formulir pendaftaran konsultasi masyarakat:
 * - Mengisi pilihan layanan aktif & jadwal yang belum lewat
 * - Mendukung parameter URL ?jadwal=ID atau ?layanan=ID
 * - Validasi kolom wajib, NIK 16 angka, dan pengecekan ulang sisa kuota
 * - Membuat kode pendaftaran format KD-0001 dan menampilkan hasil
 */

(function () {
  const form = document.getElementById('formPendaftaran');
  const alertBox = document.getElementById('alertPendaftaran');
  const inputNama = document.getElementById('namaPemohon');
  const inputNik = document.getElementById('nikPemohon');
  const inputNoHp = document.getElementById('noHpPemohon');
  const selectLayanan = document.getElementById('pilihLayanan');
  const selectJadwal = document.getElementById('pilihJadwal');
  const infoKuota = document.getElementById('infoKuotaJadwal');
  const inputKeperluan = document.getElementById('keperluanKonsultasi');

  function tampilkanPesan(jenis, htmlIsi) {
    alertBox.className = `alert alert-${jenis} shadow-sm`;
    alertBox.innerHTML = htmlIsi;
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // Hanya izinkan angka pada input NIK
  inputNik.addEventListener('input', function () {
    inputNik.value = inputNik.value.replace(/\D/g, '').slice(0, 16);
  });

  // Muat daftar layanan aktif
  function muatLayanan() {
    const layananAktif = window.KuaData.ambilData('layanan').filter(function (l) {
      return l.status === 'aktif';
    });

    selectLayanan.innerHTML = '<option value="">Pilih layanan</option>';
    layananAktif.forEach(function (l) {
      const opt = document.createElement('option');
      opt.value = l.id_layanan;
      opt.textContent = l.nama_layanan;
      selectLayanan.appendChild(opt);
    });
  }

  // Muat jadwal sesuai layanan terpilih (tanggal >= hari ini)
  function muatJadwal(idLayanan, idJadwalTerpilih) {
    const hariIni = window.KuaData.getHariIni();
    const semuaJadwal = window.KuaData.ambilData('jadwal');
    const pengguna = window.KuaData.ambilData('pengguna');

    const jadwalTersedia = semuaJadwal
      .filter(function (j) {
        if (j.tanggal < hariIni) return false;
        if (idLayanan && Number(j.id_layanan) !== Number(idLayanan)) return false;
        return true;
      })
      .sort(function (a, b) {
        if (a.tanggal !== b.tanggal) return a.tanggal.localeCompare(b.tanggal);
        return a.jam_mulai.localeCompare(b.jam_mulai);
      });

    selectJadwal.innerHTML = '<option value="">Pilih tanggal dan jam</option>';
    infoKuota.textContent = '';

    if (idLayanan && jadwalTersedia.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Belum ada jadwal tersedia untuk layanan ini';
      selectJadwal.appendChild(opt);
      return;
    }

    jadwalTersedia.forEach(function (j) {
      const sisa = window.KuaData.hitungSisaKuota(j.id_jadwal);
      const petugas = pengguna.find(function (u) {
        return Number(u.id_pengguna) === Number(j.id_pengguna);
      });
      const namaPetugas = petugas ? petugas.nama_lengkap : '-';
      const opt = document.createElement('option');
      opt.value = j.id_jadwal;
      opt.textContent =
        `${window.KuaData.formatTanggalIndo(j.tanggal)} | ` +
        `${j.jam_mulai}–${j.jam_selesai} | ${namaPetugas} ` +
        `(Sisa kuota: ${sisa > 0 ? sisa : 'Penuh'})`;
      selectJadwal.appendChild(opt);
    });

    if (idJadwalTerpilih) {
      selectJadwal.value = String(idJadwalTerpilih);
      perbaruiInfoKuota();
    }
  }

  function perbaruiInfoKuota() {
    const idJadwal = selectJadwal.value;
    if (!idJadwal) {
      infoKuota.textContent = '';
      return;
    }
    const sisa = window.KuaData.hitungSisaKuota(idJadwal);
    if (sisa <= 0) {
      infoKuota.innerHTML = '<span class="text-danger fw-semibold">Kuota pada jadwal ini sudah penuh.</span>';
    } else {
      infoKuota.innerHTML = `<span class="text-success">Tersisa ${sisa} kuota pada jadwal ini.</span>`;
    }
  }

  selectLayanan.addEventListener('change', function () {
    muatJadwal(selectLayanan.value, null);
  });

  selectJadwal.addEventListener('change', perbaruiInfoKuota);

  // Proses URL parameter (?jadwal=ID atau ?layanan=ID)
  function terapkanParameterUrl() {
    const params = new URLSearchParams(window.location.search);
    const paramJadwal = params.get('jadwal');
    const paramLayanan = params.get('layanan');

    if (paramJadwal) {
      const jadwalObj = window.KuaData.ambilData('jadwal').find(function (j) {
        return Number(j.id_jadwal) === Number(paramJadwal);
      });
      if (jadwalObj) {
        selectLayanan.value = String(jadwalObj.id_layanan);
        muatJadwal(jadwalObj.id_layanan, jadwalObj.id_jadwal);
        return;
      }
    }

    if (paramLayanan) {
      selectLayanan.value = String(paramLayanan);
      muatJadwal(paramLayanan, null);
      return;
    }

    muatJadwal('', null);
  }

  // Submit formulir pendaftaran
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const nama = inputNama.value.trim();
    const nik = inputNik.value.trim();
    const noHp = inputNoHp.value.trim();
    const idLayanan = selectLayanan.value;
    const idJadwal = selectJadwal.value;
    const keperluan = inputKeperluan.value.trim();

    // Cek semua kolom terisi
    if (!nama || !nik || !noHp || !idLayanan || !idJadwal || !keperluan) {
      tampilkanPesan('warning', '<i class="bi bi-exclamation-triangle me-2"></i>Harap lengkapi semua kolom pendaftaran terlebih dahulu.');
      return;
    }

    // Validasi NIK tepat 16 angka
    if (!/^\d{16}$/.test(nik)) {
      tampilkanPesan('warning', '<i class="bi bi-exclamation-triangle me-2"></i>NIK harus terdiri dari tepat 16 digit angka.');
      inputNik.focus();
      return;
    }

    // Validasi No HP minimal 9 digit angka
    if (!/^\d{9,15}$/.test(noHp.replace(/[\s+-]/g, ''))) {
      tampilkanPesan('warning', '<i class="bi bi-exclamation-triangle me-2"></i>Masukkan nomor HP / WhatsApp yang valid.');
      inputNoHp.focus();
      return;
    }

    // Cek kuota ulang sebelum simpan
    const sisaKuota = window.KuaData.hitungSisaKuota(idJadwal);
    if (sisaKuota <= 0) {
      tampilkanPesan('danger', '<i class="bi bi-x-circle me-2"></i><strong>Kuota penuh.</strong> Silakan pilih jadwal lain yang masih tersedia.');
      muatJadwal(idLayanan, idJadwal);
      return;
    }

    // Buat kode pendaftaran baru format KD-0001
    const kodeBaru = window.KuaData.buatKodePendaftaranBaru();

    window.KuaData.tambahData('pendaftaran', {
      kode_pendaftaran: kodeBaru,
      id_jadwal: Number(idJadwal),
      nama_pemohon: nama,
      nik: nik,
      no_hp: noHp,
      keperluan: keperluan,
      status: 'menunggu',
      tanggal_daftar: window.KuaData.getHariIni()
    });

    tampilkanPesan(
      'success',
      '<div class="text-center py-2">' +
      '  <i class="bi bi-check-circle-fill fs-2 text-success d-block mb-2"></i>' +
      '  <h5 class="fw-bold mb-1">Pendaftaran Berhasil Dikirim!</h5>' +
      '  <p class="mb-2">Simpan kode pendaftaran berikut untuk mengecek status permohonan Anda:</p>' +
      `  <div class="d-inline-block bg-white border border-success rounded px-4 py-2 fs-4 fw-bold text-success mb-3">${kodeBaru}</div>` +
      '  <div class="d-flex justify-content-center gap-2">' +
      `    <a href="status.html?kode=${kodeBaru}" class="btn btn-kua btn-sm px-3">Cek Status Sekarang</a>` +
      '    <a href="jadwal.html" class="btn btn-outline-secondary btn-sm px-3">Kembali ke Jadwal</a>' +
      '  </div>' +
      '</div>'
    );

    form.reset();
    muatJadwal('', null);
  });

  muatLayanan();
  terapkanParameterUrl();
})();
