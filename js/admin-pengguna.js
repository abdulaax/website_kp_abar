/**
 * admin-pengguna.js
 * Pengelolaan CRUD pengguna dan peran (khusus admin):
 * tambah, ubah, hapus pengguna serta ubah peran (admin / petugas / kepala_kua).
 */

(function () {
  const user = window.KuaAuth.wajibLogin(['admin']);
  if (!user) return;

  window.KuaAuth.renderLayoutAdmin(user, 'pengguna');

  const alertBox = document.getElementById('alertPengguna');
  const tbody = document.getElementById('tabelPenggunaBody');
  const modalPengguna = new bootstrap.Modal(document.getElementById('modalPengguna'));
  const errorModal = document.getElementById('errorModalPengguna');
  const form = document.getElementById('formPengguna');

  function tampilkanNotifikasi(jenis, pesan) {
    alertBox.className = `alert alert-${jenis} alert-dismissible fade show`;
    alertBox.innerHTML =
      window.KuaData.escapeHtml(pesan) +
      '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>';
  }

  function formatPeran(peran) {
    const peta = {
      admin: '<span class="badge bg-dark">Admin</span>',
      petugas: '<span class="badge bg-success-subtle text-success border border-success-subtle">Petugas</span>',
      kepala_kua: '<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Kepala KUA</span>'
    };
    return peta[peran] || peran;
  }

  function muatTabel() {
    const daftarPengguna = window.KuaData.ambilData('pengguna');
    if (daftarPengguna.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="6" class="text-center text-muted py-4">Belum ada pengguna.</td></tr>';
      return;
    }

    tbody.innerHTML = daftarPengguna
      .map(function (u, idx) {
        const diriSendiri = Number(u.id_pengguna) === Number(user.id_pengguna);
        const tombolHapus = diriSendiri
          ? '<button class="btn btn-outline-secondary btn-sm" disabled title="Sedang login">Aktif</button>'
          : `<button class="btn btn-outline-danger btn-sm btn-hapus" data-id="${u.id_pengguna}">Hapus</button>`;

        return (
          '<tr>' +
          `  <td class="ps-3">${idx + 1}</td>` +
          `  <td class="fw-medium">${window.KuaData.escapeHtml(u.nama_lengkap)}</td>` +
          `  <td><code>${window.KuaData.escapeHtml(u.username)}</code></td>` +
          `  <td>${formatPeran(u.peran)}</td>` +
          `  <td>${window.KuaData.escapeHtml(u.no_hp)}</td>` +
          '  <td class="text-center pe-3 text-nowrap">' +
          `    <button class="btn btn-outline-primary btn-sm me-1 btn-ubah" data-id="${u.id_pengguna}">Ubah</button>` +
          `    ${tombolHapus}` +
          '  </td>' +
          '</tr>'
        );
      })
      .join('');
  }

  document.getElementById('btnTambahPengguna').addEventListener('click', function () {
    form.reset();
    document.getElementById('idPengguna').value = '';
    document.getElementById('judulModalPengguna').textContent = 'Tambah Pengguna';
    document.getElementById('tandaWajibPassword').classList.remove('d-none');
    document.getElementById('catatanPassword').classList.add('d-none');
    document.getElementById('passwordPengguna').required = true;
    errorModal.classList.add('d-none');
    modalPengguna.show();
  });

  tbody.addEventListener('click', function (e) {
    const btnUbah = e.target.closest('.btn-ubah');
    const btnHapus = e.target.closest('.btn-hapus');

    if (btnUbah) {
      const id = Number(btnUbah.getAttribute('data-id'));
      const item = window.KuaData.ambilData('pengguna').find(function (u) {
        return Number(u.id_pengguna) === id;
      });
      if (!item) return;

      document.getElementById('idPengguna').value = item.id_pengguna;
      document.getElementById('namaLengkap').value = item.nama_lengkap;
      document.getElementById('usernamePengguna').value = item.username;
      document.getElementById('passwordPengguna').value = '';
      document.getElementById('passwordPengguna').required = false;
      document.getElementById('tandaWajibPassword').classList.add('d-none');
      document.getElementById('catatanPassword').classList.remove('d-none');
      document.getElementById('peranPengguna').value = item.peran;
      document.getElementById('noHpPengguna').value = item.no_hp;
      document.getElementById('judulModalPengguna').textContent = 'Ubah Pengguna';
      errorModal.classList.add('d-none');
      modalPengguna.show();
    }

    if (btnHapus) {
      const id = Number(btnHapus.getAttribute('data-id'));
      if (id === Number(user.id_pengguna)) return;
      if (confirm('Yakin ingin menghapus pengguna ini?')) {
        window.KuaData.hapusData('pengguna', id);
        tampilkanNotifikasi('success', 'Pengguna berhasil dihapus.');
        muatTabel();
      }
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorModal.classList.add('d-none');

    const idPengguna = document.getElementById('idPengguna').value;
    const namaLengkap = document.getElementById('namaLengkap').value.trim();
    const username = document.getElementById('usernamePengguna').value.trim();
    const password = document.getElementById('passwordPengguna').value;
    const peran = document.getElementById('peranPengguna').value;
    const noHp = document.getElementById('noHpPengguna').value.trim();

    // Cek duplikasi username
    const daftarPengguna = window.KuaData.ambilData('pengguna');
    const sudahAda = daftarPengguna.some(function (u) {
      return (
        u.username.toLowerCase() === username.toLowerCase() &&
        Number(u.id_pengguna) !== Number(idPengguna)
      );
    });

    if (sudahAda) {
      errorModal.textContent = 'Username sudah digunakan oleh pengguna lain.';
      errorModal.classList.remove('d-none');
      return;
    }

    if (!idPengguna && !password) {
      errorModal.textContent = 'Password wajib diisi untuk pengguna baru.';
      errorModal.classList.remove('d-none');
      return;
    }

    const payload = {
      nama_lengkap: namaLengkap,
      username: username,
      peran: peran,
      no_hp: noHp
    };

    if (password) {
      payload.password = password;
    }

    if (idPengguna) {
      window.KuaData.ubahData('pengguna', Number(idPengguna), payload);
      tampilkanNotifikasi('success', 'Data pengguna berhasil diperbarui.');
    } else {
      window.KuaData.tambahData('pengguna', payload);
      tampilkanNotifikasi('success', 'Pengguna baru berhasil ditambahkan.');
    }

    modalPengguna.hide();
    muatTabel();
  });

  muatTabel();
})();
