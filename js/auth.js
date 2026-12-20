/**
 * auth.js
 * Pengelolaan login, logout, sesi pengguna di sessionStorage,
 * pengecekan hak akses halaman admin, dan rendering menu samping.
 */

(function () {
  const SESSION_KEY = 'kua_session_user';

  /**
   * Memproses login berdasarkan username dan password dari data pengguna.
   */
  function login(username, password) {
    const daftarPengguna = window.KuaData.ambilData('pengguna');
    const userCocok = daftarPengguna.find(function (u) {
      return (
        u.username.trim().toLowerCase() === username.trim().toLowerCase() &&
        u.password === password
      );
    });

    if (!userCocok) {
      return { sukses: false, pesan: 'Username atau password salah.' };
    }

    // Simpan data sesi tanpa password ke sessionStorage
    const sesi = {
      id_pengguna: userCocok.id_pengguna,
      nama_lengkap: userCocok.nama_lengkap,
      username: userCocok.username,
      peran: userCocok.peran
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sesi));

    return { sukses: true, user: sesi };
  }

  /**
   * Mengambil data pengguna yang sedang login dari sessionStorage.
   */
  function getPenggunaLogin() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Menghapus sesi login dan mengarahkan ke halaman login.
   */
  function logout(targetLoginUrl) {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = targetLoginUrl || '../login.html';
  }

  /**
   * Menentukan halaman tujuan setelah login sesuai peran.
   */
  function getHalamanAwalPeran(peran) {
    if (peran === 'kepala_kua') {
      return 'admin/rekap.html';
    }
    return 'admin/dashboard.html';
  }

  /**
   * Mengecek login dan peran pada halaman di folder admin/.
   * Jika belum login atau tidak berhak, tampilkan pesan Akses ditolak dan arahkan ke login.
   */
  function wajibLogin(peranDiizinkan) {
    const user = getPenggunaLogin();
    const diizinkan = !user
      ? false
      : !peranDiizinkan || peranDiizinkan.includes(user.peran);

    if (!diizinkan) {
      document.body.innerHTML =
        '<div class="container py-5">' +
        '  <div class="alert alert-danger mx-auto text-center shadow-sm" style="max-width:480px;">' +
        '    <h5 class="fw-bold mb-2">Akses ditolak</h5>' +
        '    <p class="mb-3">Anda belum login atau tidak memiliki izin untuk membuka halaman ini. Mengalihkan ke halaman login...</p>' +
        '    <a href="../login.html" class="btn btn-dark btn-sm">Ke Halaman Login</a>' +
        '  </div>' +
        '</div>';

      setTimeout(function () {
        window.location.href = '../login.html';
      }, 1500);
      return null;
    }

    return user;
  }

  /**
   * Merender sidebar menu dan topbar secara konsisten di semua halaman admin/.
   */
  function renderLayoutAdmin(user, halamanAktif) {
    const escapeHtml = window.KuaData.escapeHtml;
    const judulPanel =
      user.peran === 'admin'
        ? 'Panel Admin'
        : user.peran === 'kepala_kua'
        ? 'Panel Kepala KUA'
        : 'Panel Petugas';

    const daftarMenu = [
      {
        id: 'dashboard',
        label: 'Dashboard',
        href: 'dashboard.html',
        ikon: 'bi-speedometer2',
        peran: ['admin', 'petugas']
      },
      {
        id: 'verifikasi',
        label: 'Verifikasi',
        href: 'verifikasi.html',
        ikon: 'bi-check2-square',
        peran: ['admin', 'petugas']
      },
      {
        id: 'jadwal',
        label: 'Kelola Jadwal',
        href: 'jadwal.html',
        ikon: 'bi-calendar-event',
        peran: ['admin', 'petugas']
      },
      {
        id: 'layanan',
        label: 'Kelola Layanan',
        href: 'layanan.html',
        ikon: 'bi-grid',
        peran: ['admin']
      },
      {
        id: 'pengguna',
        label: 'Kelola Pengguna',
        href: 'pengguna.html',
        ikon: 'bi-people',
        peran: ['admin']
      },
      {
        id: 'rekap',
        label: 'Rekap Layanan',
        href: 'rekap.html',
        ikon: 'bi-file-earmark-bar-graph',
        peran: ['admin', 'petugas', 'kepala_kua']
      }
    ];

    const menuTerfilter = daftarMenu.filter(function (m) {
      return m.peran.includes(user.peran);
    });

    const htmlMenu = menuTerfilter
      .map(function (m) {
        const kelasAktif = m.id === halamanAktif ? ' active' : '';
        return (
          `<a class="nav-link${kelasAktif}" href="${m.href}">` +
          `<i class="bi ${m.ikon}"></i><span>${m.label}</span>` +
          `</a>`
        );
      })
      .join('');

    const htmlKeluar =
      '<a class="nav-link text-danger mt-2 btn-logout-trigger" href="#">' +
      '<i class="bi bi-box-arrow-left"></i><span>Keluar</span>' +
      '</a>';

    // Isi sidebar desktop & mobile offcanvas
    const wadahDesktop = document.getElementById('sidebarDesktop');
    if (wadahDesktop) {
      wadahDesktop.innerHTML =
        `<div class="sidebar-header d-flex align-items-center gap-2">` +
        `  <i class="bi bi-building text-success"></i><span>${judulPanel}</span>` +
        `</div>` +
        `<nav class="nav flex-column py-3">${htmlMenu}${htmlKeluar}</nav>` +
        `<div class="mt-auto p-3 border-top small text-muted">` +
        `  <a href="../index.html" class="text-decoration-none text-muted">` +
        `    <i class="bi bi-arrow-left me-1"></i>Ke Beranda Publik` +
        `  </a>` +
        `</div>`;
    }

    const wadahMobile = document.getElementById('sidebarMobileBody');
    if (wadahMobile) {
      wadahMobile.innerHTML =
        `<nav class="nav flex-column">${htmlMenu}${htmlKeluar}</nav>` +
        `<hr><a href="../index.html" class="btn btn-outline-secondary btn-sm w-100">` +
        `<i class="bi bi-arrow-left me-1"></i>Ke Beranda Publik</a>`;
    }

    const judulMobile = document.getElementById('sidebarMobileLabel');
    if (judulMobile) {
      judulMobile.textContent = judulPanel;
    }

    // Info user di pojok kanan atas
    const infoUserTopbar = document.getElementById('topbarUserInfo');
    if (infoUserTopbar) {
      infoUserTopbar.innerHTML =
        `<span class="fw-medium text-dark">${escapeHtml(user.nama_lengkap)}</span>` +
        `<span class="text-muted mx-2">|</span>` +
        `<a href="#" class="text-danger text-decoration-none fw-medium btn-logout-trigger">Keluar</a>`;
    }

    // Pasang event klik logout pada semua tombol Keluar
    document.querySelectorAll('.btn-logout-trigger').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        logout('../login.html');
      });
    });
  }

  window.KuaAuth = {
    login: login,
    getPenggunaLogin: getPenggunaLogin,
    logout: logout,
    getHalamanAwalPeran: getHalamanAwalPeran,
    wajibLogin: wajibLogin,
    renderLayoutAdmin: renderLayoutAdmin
  };
})();
