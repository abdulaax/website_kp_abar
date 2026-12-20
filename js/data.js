/**
 * data.js
 * Pengelolaan seluruh data aplikasi di localStorage:
 * Tabel: pengguna, layanan, jadwal, pendaftaran.
 * Dilengkapi fungsi ambil, simpan, tambah, ubah, hapus, dan hitung sisa kuota.
 */

(function () {
  // Nama kunci tabel di localStorage sesuai spesifikasi database
  const TABLES = ['pengguna', 'layanan', 'jadwal', 'pendaftaran'];

  /**
   * Mengembalikan tanggal format YYYY-MM-DD dengan offset hari dari hari ini.
   */
  function getTanggalOffset(offsetHari) {
    const d = new Date();
    d.setDate(d.getDate() + offsetHari);
    const tahun = d.getFullYear();
    const bulan = String(d.getMonth() + 1).padStart(2, '0');
    const hari = String(d.getDate()).padStart(2, '0');
    return `${tahun}-${bulan}-${hari}`;
  }

  /**
   * Data awal contoh yang dibuat otomatis jika localStorage masih kosong.
   */
  function buatDataAwal() {
    const hariIni = getTanggalOffset(0);
    const besok = getTanggalOffset(1);
    const lusa = getTanggalOffset(2);
    const hari3 = getTanggalOffset(3);
    const hari4 = getTanggalOffset(4);
    const hari5 = getTanggalOffset(5);

    // 1 admin, 1 petugas, 1 kepala_kua (password awal: 12345)
    const penggunaAwal = [
      {
        id_pengguna: 1,
        nama_lengkap: 'Administrator KUA',
        username: 'admin',
        password: '12345',
        peran: 'admin',
        no_hp: '081234567890'
      },
      {
        id_pengguna: 2,
        nama_lengkap: 'Petugas 1',
        username: 'petugas1',
        password: '12345',
        peran: 'petugas',
        no_hp: '081234567891'
      },
      {
        id_pengguna: 3,
        nama_lengkap: 'Kepala KUA Marelan',
        username: 'kepalakua',
        password: '12345',
        peran: 'kepala_kua',
        no_hp: '081234567892'
      }
    ];

    // 3 layanan konsultasi KUA
    const layananAwal = [
      {
        id_layanan: 1,
        nama_layanan: 'Konsultasi Pranikah',
        deskripsi: 'Persyaratan dan bimbingan nikah',
        durasi_menit: 60,
        status: 'aktif'
      },
      {
        id_layanan: 2,
        nama_layanan: 'Konsultasi Keagamaan',
        deskripsi: 'Penasihatan dan konsultasi keluarga',
        durasi_menit: 60,
        status: 'aktif'
      },
      {
        id_layanan: 3,
        nama_layanan: 'Konsultasi Perwakafan',
        deskripsi: 'Informasi dan prosedur wakaf',
        durasi_menit: 60,
        status: 'aktif'
      }
    ];

    // 6 jadwal ke depan (jadwal id 4 sengaja kuotanya penuh oleh data pendaftaran awal)
    const jadwalAwal = [
      {
        id_jadwal: 1,
        id_layanan: 1,
        id_pengguna: 2,
        tanggal: besok,
        jam_mulai: '08:00',
        jam_selesai: '09:00',
        kuota: 5
      },
      {
        id_jadwal: 2,
        id_layanan: 2,
        id_pengguna: 2,
        tanggal: besok,
        jam_mulai: '09:30',
        jam_selesai: '10:30',
        kuota: 4
      },
      {
        id_jadwal: 3,
        id_layanan: 3,
        id_pengguna: 2,
        tanggal: lusa,
        jam_mulai: '10:00',
        jam_selesai: '11:00',
        kuota: 3
      },
      {
        id_jadwal: 4,
        id_layanan: 1,
        id_pengguna: 2,
        tanggal: hari3,
        jam_mulai: '13:00',
        jam_selesai: '14:00',
        kuota: 2
      },
      {
        id_jadwal: 5,
        id_layanan: 2,
        id_pengguna: 2,
        tanggal: hari4,
        jam_mulai: '09:00',
        jam_selesai: '10:00',
        kuota: 5
      },
      {
        id_jadwal: 6,
        id_layanan: 3,
        id_pengguna: 2,
        tanggal: hari5,
        jam_mulai: '14:00',
        jam_selesai: '15:00',
        kuota: 4
      }
    ];

    // 3 pendaftaran awal (2 di jadwal id 4 sehingga kuota jadwal 4 penuh = 0, 1 di jadwal id 1)
    const pendaftaranAwal = [
      {
        id_pendaftaran: 1,
        kode_pendaftaran: 'KD-0001',
        id_jadwal: 4,
        nama_pemohon: 'Ahmad Fauzi',
        nik: '1271011205950001',
        no_hp: '081370001111',
        keperluan: 'Konsultasi berkas persyaratan nikah dan jadwal akad.',
        status: 'disetujui',
        tanggal_daftar: hariIni
      },
      {
        id_pendaftaran: 2,
        kode_pendaftaran: 'KD-0002',
        id_jadwal: 4,
        nama_pemohon: 'Siti Rahma',
        nik: '1271015508970002',
        no_hp: '081370002222',
        keperluan: 'Bimbingan pra nikah calon pengantin.',
        status: 'menunggu',
        tanggal_daftar: hariIni
      },
      {
        id_pendaftaran: 3,
        kode_pendaftaran: 'KD-0003',
        id_jadwal: 1,
        nama_pemohon: 'Muhammad Ridwan',
        nik: '1271012003940003',
        no_hp: '081370003333',
        keperluan: 'Tanya prosedur surat numpang nikah antar kecamatan.',
        status: 'menunggu',
        tanggal_daftar: hariIni
      }
    ];

    return {
      pengguna: penggunaAwal,
      layanan: layananAwal,
      jadwal: jadwalAwal,
      pendaftaran: pendaftaranAwal
    };
  }

  /**
   * Inisialisasi localStorage jika salah satu tabel belum ada.
   */
  function initData() {
    const awal = buatDataAwal();
    TABLES.forEach(function (namaTabel) {
      if (!localStorage.getItem(namaTabel)) {
        localStorage.setItem(namaTabel, JSON.stringify(awal[namaTabel]));
      }
    });
  }

  /**
   * Mengambil seluruh data dari tabel tertentu di localStorage.
   */
  function ambilData(namaTabel) {
    initData();
    try {
      const raw = localStorage.getItem(namaTabel);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  /**
   * Menyimpan seluruh array data ke tabel tertentu di localStorage.
   */
  function simpanData(namaTabel, daftarData) {
    localStorage.setItem(namaTabel, JSON.stringify(daftarData));
  }

  /**
   * Menentukan nama kolom ID berdasarkan nama tabel.
   */
  function getNamaId(namaTabel) {
    const petaId = {
      pengguna: 'id_pengguna',
      layanan: 'id_layanan',
      jadwal: 'id_jadwal',
      pendaftaran: 'id_pendaftaran'
    };
    return petaId[namaTabel] || 'id';
  }

  /**
   * Menambahkan satu baris baru ke tabel dan otomatis membuat ID berurutan.
   */
  function tambahData(namaTabel, itemBaru) {
    const daftar = ambilData(namaTabel);
    const kolomId = getNamaId(namaTabel);
    const maxId = daftar.reduce(function (maks, item) {
      return Math.max(maks, Number(item[kolomId]) || 0);
    }, 0);

    const dataSimpan = Object.assign({}, itemBaru);
    if (!dataSimpan[kolomId]) {
      dataSimpan[kolomId] = maxId + 1;
    }

    daftar.push(dataSimpan);
    simpanData(namaTabel, daftar);
    return dataSimpan;
  }

  /**
   * Mengubah satu baris data berdasarkan ID.
   */
  function ubahData(namaTabel, id, dataPerubahan) {
    const daftar = ambilData(namaTabel);
    const kolomId = getNamaId(namaTabel);
    let berhasil = false;

    const daftarBaru = daftar.map(function (item) {
      if (Number(item[kolomId]) === Number(id)) {
        berhasil = true;
        return Object.assign({}, item, dataPerubahan);
      }
      return item;
    });

    if (berhasil) {
      simpanData(namaTabel, daftarBaru);
    }
    return berhasil;
  }

  /**
   * Menghapus satu baris data berdasarkan ID.
   */
  function hapusData(namaTabel, id) {
    const daftar = ambilData(namaTabel);
    const kolomId = getNamaId(namaTabel);
    const daftarBaru = daftar.filter(function (item) {
      return Number(item[kolomId]) !== Number(id);
    });
    simpanData(namaTabel, daftarBaru);
    return daftarBaru.length !== daftar.length;
  }

  /**
   * Menghitung sisa kuota suatu jadwal:
   * kuota dikurangi jumlah pendaftaran berstatus 'menunggu' atau 'disetujui'.
   */
  function hitungSisaKuota(idJadwal) {
    const daftarJadwal = ambilData('jadwal');
    const jadwal = daftarJadwal.find(function (j) {
      return Number(j.id_jadwal) === Number(idJadwal);
    });
    if (!jadwal) return 0;

    const daftarPendaftaran = ambilData('pendaftaran');
    const terpakai = daftarPendaftaran.filter(function (p) {
      return (
        Number(p.id_jadwal) === Number(idJadwal) &&
        (p.status === 'menunggu' || p.status === 'disetujui')
      );
    }).length;

    const sisa = Number(jadwal.kuota) - terpakai;
    return sisa > 0 ? sisa : 0;
  }

  /**
   * Mengembalikan tanggal hari ini dalam format YYYY-MM-DD (waktu lokal).
   */
  function getHariIni() {
    return getTanggalOffset(0);
  }

  /**
   * Memformat tanggal YYYY-MM-DD menjadi dd/mm/yyyy agar mudah dibaca.
   */
  function formatTanggalIndo(tglStr) {
    if (!tglStr || !tglStr.includes('-')) return tglStr || '-';
    const bagian = tglStr.split('-');
    if (bagian.length !== 3) return tglStr;
    return `${bagian[2]}/${bagian[1]}/${bagian[0]}`;
  }

  /**
   * Membuat kode pendaftaran baru format KD-0001 (nomor urut 4 digit).
   */
  function buatKodePendaftaranBaru() {
    const daftar = ambilData('pendaftaran');
    let nomorTerbesar = 0;
    daftar.forEach(function (item) {
      if (item.kode_pendaftaran && item.kode_pendaftaran.startsWith('KD-')) {
        const angka = parseInt(item.kode_pendaftaran.replace('KD-', ''), 10);
        if (!isNaN(angka) && angka > nomorTerbesar) {
          nomorTerbesar = angka;
        }
      }
    });
    const nomorBaru = Math.max(nomorTerbesar, daftar.length) + 1;
    return 'KD-' + String(nomorBaru).padStart(4, '0');
  }

  /**
   * Mereset seluruh data localStorage ke data contoh awal.
   */
  function resetDataContoh() {
    const awal = buatDataAwal();
    TABLES.forEach(function (namaTabel) {
      localStorage.setItem(namaTabel, JSON.stringify(awal[namaTabel]));
    });
  }

  /**
   * Menghindari XSS saat menampilkan teks input pengguna ke HTML.
   */
  function escapeHtml(teks) {
    if (teks === null || teks === undefined) return '';
    return String(teks)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Jalankan inisialisasi saat file dimuat
  initData();

  // Ekspor ke objek global KuaData
  window.KuaData = {
    ambilData: ambilData,
    simpanData: simpanData,
    tambahData: tambahData,
    ubahData: ubahData,
    hapusData: hapusData,
    hitungSisaKuota: hitungSisaKuota,
    getHariIni: getHariIni,
    formatTanggalIndo: formatTanggalIndo,
    buatKodePendaftaranBaru: buatKodePendaftaranBaru,
    resetDataContoh: resetDataContoh,
    escapeHtml: escapeHtml
  };
})();
