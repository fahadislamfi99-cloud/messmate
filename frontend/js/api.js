// ========== API CONFIGURATION ==========
const API_BASE = '/api';

const api = {
  getToken: () => localStorage.getItem('mess_token'),
  
  getHeaders(includeAuth = true) {
    const headers = { 'Content-Type': 'application/json' };
    if (includeAuth) {
      const token = this.getToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  },

  async request(method, endpoint, body = null, auth = true) {
    try {
      const config = {
        method,
        headers: this.getHeaders(auth),
      };
      if (body) config.body = JSON.stringify(body);
      
      const response = await fetch(`${API_BASE}${endpoint}`, config);
      const data = await response.json();
      
      if (response.status === 401) {
        localStorage.removeItem('mess_token');
        localStorage.removeItem('mess_user');
        window.location.href = '/login.html';
        return;
      }
      
      return { ok: response.ok, status: response.status, data };
    } catch (error) {
      console.error('API Error:', error);
      return { ok: false, data: { message: 'Network error. Please check connection.' } };
    }
  },

  get: (endpoint, auth = true) => api.request('GET', endpoint, null, auth),
  post: (endpoint, body, auth = true) => api.request('POST', endpoint, body, auth),
  put: (endpoint, body) => api.request('PUT', endpoint, body),
  delete: (endpoint) => api.request('DELETE', endpoint),
};

// ========== AUTH HELPERS ==========
const auth = {
  setSession(token, user) {
    localStorage.setItem('mess_token', token);
    localStorage.setItem('mess_user', JSON.stringify(user));
  },

  clearSession() {
    localStorage.removeItem('mess_token');
    localStorage.removeItem('mess_user');
  },

  getUser() {
    try {
      return JSON.parse(localStorage.getItem('mess_user'));
    } catch { return null; }
  },

  isLoggedIn() {
    return !!localStorage.getItem('mess_token');
  },

  isAdmin() {
    const user = this.getUser();
    return user && (user.role === 'admin' || user.role === 'manager');
  },

  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = '/login.html';
      return false;
    }
    return true;
  },

  requireGuest() {
    if (this.isLoggedIn()) {
      window.location.href = '/';
      return false;
    }
    return true;
  }
};

// ========== TOAST NOTIFICATIONS ==========
const toast = {
  container: null,

  init() {
    this.container = document.getElementById('toastContainer');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      this.container.id = 'toastContainer';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'info', duration = 3500) {
    if (!this.container) this.init();
    
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<span>${icons[type] || icons.info}</span><span>${message}</span>`;
    this.container.appendChild(t);
    
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transform = 'translateX(20px)';
      t.style.transition = 'all 0.3s';
      setTimeout(() => t.remove(), 300);
    }, duration);
  },

  success: (msg) => toast.show(msg, 'success'),
  error: (msg) => toast.show(msg, 'error'),
  info: (msg) => toast.show(msg, 'info'),
};

// ========== UTILITY FUNCTIONS ==========
const utils = {
  formatCurrency(amount) {
    return '৳' + parseFloat(amount || 0).toFixed(2);
  },

  formatDate(date) {
    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  },

  getMonthName(month) {
    return new Date(2024, month - 1).toLocaleString('default', { month: 'long' });
  },

  getCurrentMonth() { return new Date().getMonth() + 1; },
  getCurrentYear() { return new Date().getFullYear(); },

  getInitials(name) {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '??';
  },

  categoryColor(cat) {
    const map = {
      vegetables: '#22c55e', meat: '#ef4444', fish: '#3b82f6',
      rice: '#eab308', oil: '#f97316', spices: '#a855f7',
      utilities: '#64748b', other: '#8b949e'
    };
    return map[cat] || map.other;
  },

  populateMonthYearSelects(monthId, yearId) {
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const monthSel = document.getElementById(monthId);
    const yearSel = document.getElementById(yearId);
    const currMonth = this.getCurrentMonth();
    const currYear = this.getCurrentYear();

    if (monthSel) {
      monthSel.innerHTML = months.map((m, i) =>
        `<option value="${i+1}" ${i+1 === currMonth ? 'selected' : ''}>${m}</option>`
      ).join('');
    }

    if (yearSel) {
      for (let y = currYear; y >= currYear - 3; y--) {
        const opt = document.createElement('option');
        opt.value = y;
        opt.text = y;
        if (y === currYear) opt.selected = true;
        yearSel.appendChild(opt);
      }
    }
  }
};

// ========== SIDEBAR ==========
function initSidebar() {
  const user = auth.getUser();
  if (!user) return;

  // Set user info
  const avatar = document.getElementById('sidebarAvatar');
  const userName = document.getElementById('sidebarUserName');
  const userRole = document.getElementById('sidebarUserRole');

  if (avatar) avatar.textContent = utils.getInitials(user.name);
  if (userName) userName.textContent = user.name;
  if (userRole) userRole.textContent = user.role;

  // Hide admin nav items for non-admins
  if (!auth.isAdmin()) {
    document.querySelectorAll('[data-admin-only]').forEach(el => el.style.display = 'none');
  }

  // Active nav item
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    if (item.dataset.page === currentPage) item.classList.add('active');
  });

  // Mobile sidebar toggle
  const toggleBtn = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');

  if (toggleBtn && sidebar && overlay) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('open');
    });
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
    });
  }

  // Logout
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    auth.clearSession();
    window.location.href = '/login.html';
  });
}
