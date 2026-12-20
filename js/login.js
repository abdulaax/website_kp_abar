/**
 * login.js
 * Menangani proses submit login dan toggle lihat password.
 */

(function () {
  const form = document.getElementById('formLogin');
  const inputUsername = document.getElementById('username');
  const inputPassword = document.getElementById('password');
  const alertBox = document.getElementById('alertLogin');
  const togglePassword = document.getElementById('togglePassword');

  // Jika sudah login, langsung arahkan ke halaman awal sesuai perannya
  const sesiAktif = window.KuaAuth.getPenggunaLogin();
  if (sesiAktif) {
    window.location.href = window.KuaAuth.getHalamanAwalPeran(sesiAktif.peran);
    return;
  }

  // Lihat / sembunyikan password
  togglePassword.addEventListener('click', function () {
    const tipe = inputPassword.getAttribute('type') === 'password' ? 'text' : 'password';
    inputPassword.setAttribute('type', tipe);
    togglePassword.innerHTML =
      tipe === 'password' ? '<i class="bi bi-eye"></i>' : '<i class="bi bi-eye-slash"></i>';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const username = inputUsername.value.trim();
    const password = inputPassword.value;

    if (!username || !password) {
      alertBox.textContent = 'Username dan password wajib diisi.';
      alertBox.classList.remove('d-none');
      return;
    }

    const hasil = window.KuaAuth.login(username, password);
    if (!hasil.sukses) {
      alertBox.textContent = hasil.pesan;
      alertBox.classList.remove('d-none');
      return;
    }

    // Arahkan sesuai peran (admin/petugas -> admin/dashboard.html, kepala_kua -> admin/rekap.html)
    window.location.href = window.KuaAuth.getHalamanAwalPeran(hasil.user.peran);
  });
})();
