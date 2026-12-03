(function () {
  const TOKEN_KEY = 'medora_jwt_token';

  function getApiBase() {
    if (window.location.protocol === 'file:') {
      return 'http://127.0.0.1:3000';
    }
    return '';
  }

  function showAlert(el, message, type) {
    if (!el) return;
    el.textContent = message;
    el.className = `auth-alert ${type || 'error'}`;
  }

  function clearAlert(el) {
    if (!el) return;
    el.textContent = '';
    el.className = 'auth-alert';
  }

  async function apiRequest(path, options) {
    const res = await fetch(`${getApiBase()}${path}`, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  // Login Page
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    if (localStorage.getItem(TOKEN_KEY)) {
      apiRequest('/api/me', {
        headers: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}` },
      })
        .then(() => {
          window.location.replace('dashboard.html');
        })
        .catch(() => {
          localStorage.removeItem(TOKEN_KEY);
        });
    }

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertBox = document.getElementById('authAlert');
      const submitBtn = document.getElementById('loginSubmitBtn');
      clearAlert(alertBox);

      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in...';

      try {
        const data = await apiRequest('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        localStorage.setItem(TOKEN_KEY, data.token);
        showAlert(alertBox, 'Login successful! Redirecting to dashboard...', 'success');
        window.location.href = 'dashboard.html';
      } catch (err) {
        showAlert(alertBox, err.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In';
      }
    });
  }

  // Register Page
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertBox = document.getElementById('authAlert');
      const submitBtn = document.getElementById('registerSubmitBtn');
      clearAlert(alertBox);

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating account...';

      try {
        const data = await apiRequest('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        localStorage.setItem(TOKEN_KEY, data.token);
        showAlert(alertBox, 'Account created! Redirecting to dashboard...', 'success');
        window.location.href = 'dashboard.html';
      } catch (err) {
        showAlert(alertBox, err.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
      }
    });
  }

  // Dashboard Page
  const dashboardCard = document.getElementById('dashboardCard');
  if (dashboardCard) {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      window.location.replace('login.html');
      return;
    }

    const alertBox = document.getElementById('authAlert');
    apiRequest('/api/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((data) => {
        const user = data.user;
        document.getElementById('welcomeHeading').textContent = `Welcome, ${user.name}`;
        document.getElementById('userIdVal').textContent = `#${user.id}`;
        document.getElementById('userNameVal').textContent = user.name;
        document.getElementById('userEmailVal').textContent = user.email;
        document.getElementById('userCreatedVal').textContent = new Date(user.created_at).toLocaleString();
      })
      .catch((err) => {
        localStorage.removeItem(TOKEN_KEY);
        showAlert(alertBox, err.message || 'Session expired. Please sign in again.', 'error');
        setTimeout(() => window.location.replace('login.html'), 900);
      });

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = 'login.html';
      });
    }
  }
})();
