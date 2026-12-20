/**
 * admin-layanan.js
 * Pengelolaan CRUD layanan (khusus admin):
 * tambah, ubah, hapus layanan, serta ubah status aktif/nonaktif.
 */

(function () {
  const user = window.KuaAuth.wajibLogin(['admin']);
  if (!user) return;

  window.KuaAuth.renderLayoutAdmin(user, 'layanan');

  const alertBox = document.getElementById('alertLayanan');
  const tbody = document.getElementById('tabelLayananBody');
  const modalLayanan = new bootstrap.Modal(document.getElementById('modalLayanan'));
  const form = document.getElementById('formLayanan');

  function tampilkanNotifikasi(jenis, pesan) {
    alertBox.className = `alert alert-${jenis} alert-dismissible fade show`;
    alertBox.innerHTML =
      window.KuaData.escapeHtml(pesan) +
      '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>';
  }

  function muatTabel() {
    const daftarLayanan = window.KuaData.ambilData('layanan');
    if (daftarLayanan.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="6" class="text-center text-muted py-4">Belum ada layanan.</td></tr>';
      return;
    }

    tbody.innerHTML = daftarLayanan
      .map(function (l, idx) {
        const aktif = l.status === 'aktif';
        const badgeStatus = aktif
          ? '<span class="badge bg-success-subtle text-success border border-success-subtle">Aktif</span>'
          : '<span class="badge bg-secondary-subtle text-secondary border">Nonaktif</span>';
        const teksToggle = aktif ? 'Nonaktifkan' : 'Aktifkan';

        return (
          '<tr>' +
          `  <td class="ps-3">${idx + 1}</td>` +
          `  <td class="fw-medium">${window.KuaData.escapeHtml(l.nama_layanan)}</td>` +
          `  <td class="small text-secondary">${window.KuaData.escapeHtml(l.deskripsi)}</td>` +
          `  <td class="text-center">${Number(l.durasi_menit)} menit</td>` +
          `  <td class="text-center">${badgeStatus}</td>` +
          '  <td class="text-center pe-3 text-nowrap">' +
          `    <button class="btn btn-outline-secondary btn-sm me-1 btn-toggle" data-id="${l.id_layanan}">${teksToggle}</button>` +
          `    <button class="btn btn-outline-primary btn-sm me-1 btn-ubah" data-id="${l.id_layanan}">Ubah</button>` +
          `    <button class="btn btn-outline-danger btn-sm btn-hapus" data-id="${l.id_layanan}">Hapus</button>` +
          '  </td>' +
          '</tr>'
        );
      })
      .join('');
  }

  document.getElementById('btnTambahLayanan').addEventListener('click', function () {
    form.reset();
    document.getElementById('idLayanan').value = '';
    document.getElementById('durasiMenit').value = '60';
    document.getElementById('statusLayanan').value = 'aktif';
    document.getElementById('judulModalLayanan').textContent = 'Tambah Layanan';
    modalLayanan.show();
  });

  tbody.addEventListener('click', function (e) {
    const btnToggle = e.target.closest('.btn-toggle');
    const btnUbah = e.target.closest('.btn-ubah');
    const btnHapus = e.target.closest('.btn-hapus');

    if (btnToggle) {
      const id = Number(btnToggle.getAttribute('data-id'));
      const item = window.KuaData.ambilData('layanan').find(function (l) {
        return Number(l.id_layanan) === id;
      });
      if (!item) return;

      const statusBaru = item.status === 'aktif' ? 'nonaktif' : 'aktif';
      window.KuaData.ubahData('layanan', id, { status: statusBaru });
      tampilkanNotifikasi('success', `Status layanan diubah menjadi ${statusBaru}.`);
      muatTabel();
    }

    if (btnUbah) {
      const id = Number(btnUbah.getAttribute('data-id'));
      const item = window.KuaData.ambilData('layanan').find(function (l) {
        return Number(l.id_layanan) === id;
      });
      if (!item) return;

      document.getElementById('idLayanan').value = item.id_layanan;
      document.getElementById('namaLayanan').value = item.nama_layanan;
      document.getElementById('deskripsiLayanan').value = item.deskripsi;
      document.getElementById('durasiMenit').value = item.durasi_menit;
      document.getElementById('statusLayanan').value = item.status;
      document.getElementById('judulModalLayanan').textContent = 'Ubah Layanan';
      modalLayanan.show();
    }

    if (btnHapus) {
      const id = Number(btnHapus.getAttribute('data-id'));
      if (confirm('Yakin ingin menghapus layanan ini?')) {
        window.KuaData.hapusData('layanan', id);
        tampilkanNotifikasi('success', 'Layanan berhasil dihapus.');
        muatTabel();
      }
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const idLayanan = document.getElementById('idLayanan').value;
    const payload = {
      nama_layanan: document.getElementById('namaLayanan').value.trim(),
      deskripsi: document.getElementById('deskripsiLayanan').value.trim(),
      durasi_menit: Number(document.getElementById('durasiMenit').value),
      status: document.getElementById('statusLayanan').value
    };

    if (idLayanan) {
      window.KuaData.ubahData('layanan', Number(idLayanan), payload);
      tampilkanNotifikasi('success', 'Layanan berhasil diperbarui.');
    } else {
      window.KuaData.tambahData('layanan', payload);
      tampilkanNotifikasi('success', 'Layanan baru berhasil ditambahkan.');
    }

    modalLayanan.hide();
    muatTabel();
  });

  muatTabel();
})();
