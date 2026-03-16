// ─── State ─────────────────────────────────────────────────────────────────────
let allEmployees = [];
let currentPage = 'dashboard';

// ─── Init ────────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  startClock();
  navigateTo('dashboard');
  bindNavLinks();
});

function bindNavLinks() {
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      navigateTo(el.dataset.page);
    });
  });
}

// ─── Clock ────────────────────────────────────────────────────────────────────────
function startClock() {
  const tick = () => {
    const now = new Date();
    const opts = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    const date = now.toLocaleDateString('id-ID', opts);
    const time = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    document.getElementById('clock').textContent = `${date} · ${time}`;
  };
  tick();
  setInterval(tick, 1000);
}

// ─── Navigation ───────────────────────────────────────────────────────────────────
function navigateTo(page) {
  currentPage = page;

  // Update sidebar
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });

  // Update pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add('active');

  // Update topbar title
  const titles = { dashboard: 'Dashboard', employees: 'Data Karyawan', add: 'Tambah Karyawan' };
  document.getElementById('pageTitle').textContent = titles[page] || page;

  // Load page data
  if (page === 'dashboard') loadDashboard();
  if (page === 'employees') loadEmployees();
  if (page === 'add') {
    resetForm();
    document.getElementById('formTitle').textContent = 'Tambah Karyawan';
    document.getElementById('formSubtitle').textContent = 'Isi data karyawan baru';
    document.getElementById('submitBtn').textContent = 'Simpan Karyawan';
  }

  // Close mobile sidebar
  closeSidebar();
}

// ─── Dashboard ─────────────────────────────────────────────────────────────────────
async function loadDashboard() {
  const [statsRes, empRes] = await Promise.all([
    fetch('/api/stats'),
    fetch('/api/employees')
  ]);
  const stats = (await statsRes.json()).data;
  const employees = (await empRes.json()).data;

  renderStats(stats);
  renderDeptChart(stats.byDepartemen);
  renderRecentList(employees.slice(0, 5));
}

function renderStats(stats) {
  const grid = document.getElementById('statsGrid');
  const fmt = n => 'Rp ' + (n / 1e6).toFixed(0) + ' Jt';

  grid.innerHTML = `
    <div class="stat-card green">
      <div class="stat-label">Total Karyawan</div>
      <div class="stat-value">${stats.total}</div>
      <div class="stat-sub">Seluruh karyawan terdaftar</div>
      <div class="stat-icon">◉</div>
    </div>
    <div class="stat-card yellow">
      <div class="stat-label">Karyawan Aktif</div>
      <div class="stat-value">${stats.aktif}</div>
      <div class="stat-sub">${Math.round(stats.aktif / stats.total * 100)}% dari total</div>
      <div class="stat-icon">◈</div>
    </div>
    <div class="stat-card blue">
      <div class="stat-label">Sedang Cuti</div>
      <div class="stat-value">${stats.cuti}</div>
      <div class="stat-sub">${stats.cuti === 0 ? 'Tidak ada' : 'Karyawan dalam cuti'}</div>
      <div class="stat-icon">◎</div>
    </div>
    <div class="stat-card red">
      <div class="stat-label">Total Gaji / Bln</div>
      <div class="stat-value" style="font-size:22px">${fmt(stats.totalGaji)}</div>
      <div class="stat-sub">Estimasi pengeluaran aktif</div>
      <div class="stat-icon">◇</div>
    </div>
  `;
}

function renderDeptChart(deptData) {
  const chart = document.getElementById('deptChart');
  const entries = Object.entries(deptData).sort((a, b) => b[1] - a[1]);
  const max = Math.max(...entries.map(e => e[1]));

  chart.innerHTML = entries.map(([dept, count]) => `
    <div class="dept-bar-row">
      <span class="dept-label">${dept}</span>
      <div class="dept-bar-track">
        <div class="dept-bar-fill" style="width: 0%" data-target="${(count / max * 100).toFixed(0)}%"></div>
      </div>
      <span class="dept-count">${count}</span>
    </div>
  `).join('');

  // Animate bars
  setTimeout(() => {
    chart.querySelectorAll('.dept-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.target;
    });
  }, 100);
}

function renderRecentList(employees) {
  const list = document.getElementById('recentList');
  list.innerHTML = employees.map((e, i) => `
    <div class="recent-item" onclick="showDetail('${e.id}')">
      <div class="recent-avatar color-${i % 8}">${initials(e.nama)}</div>
      <div class="recent-info">
        <div class="recent-name">${e.nama}</div>
        <div class="recent-meta">${e.jabatan} · ${e.departemen}</div>
      </div>
      <span class="status-badge status-${e.status.toLowerCase().replace(' ', '-')}">${e.status}</span>
    </div>
  `).join('');
}

// ─── Employees ───────────────────────────────────────────────────────────────────
async function loadEmployees() {
  const res = await fetch('/api/employees');
  const data = await res.json();
  allEmployees = data.data;
  renderTable(allEmployees);
}

function renderTable(employees) {
  const tbody = document.getElementById('employeeTable');
  document.getElementById('resultCount').textContent = `${employees.length} karyawan`;

  if (employees.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="7">
        <div class="empty-state">
          <div class="icon">◎</div>
          <p>Tidak ada karyawan ditemukan</p>
        </div>
      </td></tr>
    `;
    return;
  }

  tbody.innerHTML = employees.map((e, i) => `
    <tr>
      <td><span class="nip-badge">${e.nip}</span></td>
      <td>
        <div class="emp-cell">
          <div class="emp-avatar color-${i % 8}">${initials(e.nama)}</div>
          <div>
            <div class="emp-name">${e.nama}</div>
            <div class="emp-email">${e.email}</div>
          </div>
        </div>
      </td>
      <td>${e.jabatan}</td>
      <td>${e.departemen}</td>
      <td><span class="status-badge status-${e.status.toLowerCase().replace(' ', '-')}">${e.status}</span></td>
      <td><span class="salary-text">${formatRupiah(e.gaji)}</span></td>
      <td>
        <div class="action-btns">
          <button class="btn-icon" onclick="showDetail('${e.id}')" title="Detail">◎</button>
          <button class="btn-icon" onclick="editEmployee('${e.id}')" title="Edit">✎</button>
          <button class="btn-icon danger" onclick="deleteEmployee('${e.id}', '${e.nama}')" title="Hapus">✕</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function filterEmployees() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const dept = document.getElementById('filterDept').value;
  const status = document.getElementById('filterStatus').value;

  const filtered = allEmployees.filter(e => {
    const matchSearch = !search ||
      e.nama.toLowerCase().includes(search) ||
      e.nip.toLowerCase().includes(search) ||
      e.jabatan.toLowerCase().includes(search) ||
      e.email.toLowerCase().includes(search);
    const matchDept = !dept || e.departemen === dept;
    const matchStatus = !status || e.status === status;
    return matchSearch && matchDept && matchStatus;
  });

  renderTable(filtered);
}

// ─── Form ─────────────────────────────────────────────────────────────────────────
async function submitForm(e) {
  e.preventDefault();

  const id = document.getElementById('editId').value;
  const payload = {
    nip: document.getElementById('nip').value.trim(),
    nama: document.getElementById('nama').value.trim(),
    email: document.getElementById('email').value.trim(),
    telepon: document.getElementById('telepon').value.trim(),
    jabatan: document.getElementById('jabatan').value.trim(),
    departemen: document.getElementById('departemen').value,
    tanggalMasuk: document.getElementById('tanggalMasuk').value,
    status: document.getElementById('status').value,
    gaji: document.getElementById('gaji').value,
  };

  const url = id ? `/api/employees/${id}` : '/api/employees';
  const method = id ? 'PUT' : 'POST';

  const btn = document.getElementById('submitBtn');
  btn.textContent = 'Menyimpan...';
  btn.disabled = true;

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (data.success) {
      showToast(data.message, 'success');
      resetForm();
      navigateTo('employees');
    } else {
      showToast(data.message || 'Terjadi kesalahan', 'error');
    }
  } catch (err) {
    showToast('Gagal terhubung ke server', 'error');
  }

  btn.textContent = id ? 'Perbarui Karyawan' : 'Simpan Karyawan';
  btn.disabled = false;
}

function resetForm() {
  document.getElementById('employeeForm').reset();
  document.getElementById('editId').value = '';
}

async function editEmployee(id) {
  const res = await fetch(`/api/employees/${id}`);
  const { data: e } = await res.json();

  navigateTo('add');
  document.getElementById('formTitle').textContent = 'Edit Karyawan';
  document.getElementById('formSubtitle').textContent = `Memperbarui data ${e.nama}`;
  document.getElementById('submitBtn').textContent = 'Perbarui Karyawan';

  document.getElementById('editId').value = e.id;
  document.getElementById('nip').value = e.nip;
  document.getElementById('nama').value = e.nama;
  document.getElementById('email').value = e.email;
  document.getElementById('telepon').value = e.telepon || '';
  document.getElementById('jabatan').value = e.jabatan;
  document.getElementById('departemen').value = e.departemen;
  document.getElementById('tanggalMasuk').value = e.tanggalMasuk || '';
  document.getElementById('status').value = e.status;
  document.getElementById('gaji').value = e.gaji || '';
}

async function deleteEmployee(id, nama) {
  if (!confirm(`Hapus karyawan "${nama}"? Tindakan ini tidak dapat dibatalkan.`)) return;

  const res = await fetch(`/api/employees/${id}`, { method: 'DELETE' });
  const data = await res.json();

  if (data.success) {
    showToast(data.message, 'success');
    loadEmployees();
  } else {
    showToast(data.message || 'Gagal menghapus', 'error');
  }
}

// ─── Detail Modal ──────────────────────────────────────────────────────────────────
async function showDetail(id) {
  const res = await fetch(`/api/employees/${id}`);
  const { data: e } = await res.json();

  const idx = allEmployees.findIndex(x => x.id === id) || 0;
  const colorClass = `color-${idx % 8}`;

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-head">
      <div class="modal-avatar ${colorClass}">${initials(e.nama)}</div>
      <div>
        <div class="modal-name">${e.nama}</div>
        <div class="modal-pos">${e.jabatan} — ${e.departemen}</div>
      </div>
    </div>
    <div class="modal-body">
      <div class="modal-grid">
        <div class="modal-field"><label>NIP</label><span>${e.nip}</span></div>
        <div class="modal-field"><label>Status</label><span>
          <span class="status-badge status-${e.status.toLowerCase().replace(' ', '-')}">${e.status}</span>
        </span></div>
        <div class="modal-field"><label>Email</label><span>${e.email}</span></div>
        <div class="modal-field"><label>Telepon</label><span>${e.telepon || '—'}</span></div>
        <div class="modal-field"><label>Tanggal Masuk</label><span>${formatDate(e.tanggalMasuk)}</span></div>
        <div class="modal-field"><label>Gaji</label><span>${formatRupiah(e.gaji)}</span></div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" onclick="closeModal()">Tutup</button>
      <button class="btn-primary" onclick="closeModal(); editEmployee('${e.id}')">Edit Data</button>
    </div>
  `;

  document.getElementById('modalOverlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}

// ─── Sidebar Mobile ────────────────────────────────────────────────────────────────
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('visible');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('visible');
}

// ─── Toast ─────────────────────────────────────────────────────────────────────────
let toastTimer = null;
function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.innerHTML = `<span class="toast-dot"></span>${msg}`;
  toast.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

// ─── Helpers ───────────────────────────────────────────────────────────────────────
function initials(name) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function formatRupiah(n) {
  if (!n) return 'Rp 0';
  return 'Rp ' + parseInt(n).toLocaleString('id-ID');
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
}
