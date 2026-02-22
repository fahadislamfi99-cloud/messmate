<!-- Sidebar template as JS string - included in each page -->
<script>
const SIDEBAR_HTML = `
<div id="sidebarOverlay" class="sidebar-overlay"></div>
<nav id="sidebar" class="sidebar">
  <div class="sidebar-header">
    <div class="sidebar-logo">🍽️</div>
    <div>
      <div class="sidebar-title">MessMate</div>
      <div class="sidebar-subtitle">Meal Manager</div>
    </div>
  </div>

  <div class="sidebar-nav">
    <div class="nav-section">
      <div class="nav-section-label">Overview</div>
      <a class="nav-item" data-page="index.html" href="/">
        <span class="nav-icon">📊</span> Dashboard
      </a>
    </div>

    <div class="nav-section">
      <div class="nav-section-label">Daily</div>
      <a class="nav-item" data-page="meals.html" href="/meals.html">
        <span class="nav-icon">🍽️</span> Meal Entry
      </a>
      <a class="nav-item" data-page="bazar.html" href="/bazar.html">
        <span class="nav-icon">🛒</span> Bazar Expense
      </a>
    </div>

    <div class="nav-section">
      <div class="nav-section-label">Reports</div>
      <a class="nav-item" data-page="report.html" href="/report.html">
        <span class="nav-icon">📋</span> Monthly Report
      </a>
    </div>

    <div class="nav-section" data-admin-only>
      <div class="nav-section-label">Management</div>
      <a class="nav-item" data-page="members.html" href="/members.html" data-admin-only>
        <span class="nav-icon">👥</span> Members
      </a>
    </div>
  </div>

  <div class="sidebar-footer">
    <div class="user-info">
      <div class="user-avatar" id="sidebarAvatar">?</div>
      <div style="flex:1; min-width:0;">
        <div class="user-name" id="sidebarUserName">Loading...</div>
        <div class="user-role" id="sidebarUserRole">member</div>
      </div>
      <button class="btn-logout" id="logoutBtn" title="Logout">⬚</button>
    </div>
  </div>
</nav>
`;

document.addEventListener('DOMContentLoaded', () => {
  const wrapper = document.querySelector('.app-wrapper');
  if (wrapper) {
    wrapper.insertAdjacentHTML('afterbegin', SIDEBAR_HTML);
    initSidebar();
  }
});
</script>
