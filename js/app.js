'use strict';

// ── Constants ─────────────────────────────────────────────────────────────────

const GRADE_POINTS = {
  'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7,
  'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'F': 0.0,
};

const DEPT_COLORS = [
  '#3B82F6','#10B981','#F59E0B','#8B5CF6',
  '#EC4899','#06B6D4','#F97316','#6366F1',
];

const AVATAR_COLORS = [
  '#3B82F6','#10B981','#F59E0B','#8B5CF6',
  '#EC4899','#EF4444','#06B6D4','#F97316',
];

// ── Sample seed data ───────────────────────────────────────────────────────────

const SEED_STUDENTS = [
  { id:1,  name:'Sumaiya Nafisa Nawar',  email:'sumaiya@nsu.edu.bd',    phone:'+880-1711-000001', department:'Computer Science',        year:4, enroll_date:'2021-01-15', status:'active',    created_at:'2021-01-15' },
  { id:2,  name:'Rahman Al Farabi',       email:'farabi@nsu.edu.bd',     phone:'+880-1711-000002', department:'Electrical Engineering',  year:3, enroll_date:'2022-02-10', status:'active',    created_at:'2022-02-10' },
  { id:3,  name:'Tasnim Hossain',         email:'tasnim@nsu.edu.bd',     phone:'+880-1711-000003', department:'Computer Science',        year:2, enroll_date:'2023-01-20', status:'active',    created_at:'2023-01-20' },
  { id:4,  name:'Arif Khan',              email:'arif@nsu.edu.bd',       phone:'+880-1711-000004', department:'Business Administration', year:1, enroll_date:'2024-01-15', status:'active',    created_at:'2024-01-15' },
  { id:5,  name:'Nadia Islam',            email:'nadia@nsu.edu.bd',      phone:'+880-1711-000005', department:'Mathematics',             year:3, enroll_date:'2022-01-10', status:'active',    created_at:'2022-01-10' },
  { id:6,  name:'Sakib Ahmed',            email:'sakib@nsu.edu.bd',      phone:'+880-1711-000006', department:'Computer Science',        year:4, enroll_date:'2021-01-15', status:'graduated', created_at:'2021-01-15' },
  { id:7,  name:'Fatema Begum',           email:'fatema@nsu.edu.bd',     phone:'+880-1711-000007', department:'Physics',                 year:2, enroll_date:'2023-02-01', status:'active',    created_at:'2023-02-01' },
  { id:8,  name:'Imran Hossain',          email:'imran@nsu.edu.bd',      phone:'+880-1711-000008', department:'Electrical Engineering',  year:1, enroll_date:'2024-02-15', status:'inactive',  created_at:'2024-02-15' },
  { id:9,  name:'Riya Sarker',            email:'riya@nsu.edu.bd',       phone:'+880-1711-000009', department:'Business Administration', year:3, enroll_date:'2022-01-20', status:'active',    created_at:'2022-01-20' },
  { id:10, name:'Tanvir Alam',            email:'tanvir@nsu.edu.bd',     phone:'+880-1711-000010', department:'Computer Science',        year:2, enroll_date:'2023-03-01', status:'active',    created_at:'2023-03-01' },
];

const SEED_GRADES = [
  { id:1, student_id:1, subject:'Data Structures',      grade:'A',  credits:3, semester:'Fall 2021'   },
  { id:2, student_id:1, subject:'Algorithms',            grade:'A-', credits:3, semester:'Spring 2022' },
  { id:3, student_id:1, subject:'Database Systems',      grade:'B+', credits:3, semester:'Fall 2022'   },
  { id:4, student_id:1, subject:'Computer Networks',     grade:'A',  credits:3, semester:'Spring 2023' },
  { id:5, student_id:1, subject:'Operating Systems',     grade:'B',  credits:3, semester:'Fall 2023'   },
  { id:6, student_id:2, subject:'Circuit Theory',        grade:'B+', credits:4, semester:'Fall 2022'   },
  { id:7, student_id:2, subject:'Signals & Systems',     grade:'B',  credits:3, semester:'Spring 2023' },
  { id:8, student_id:3, subject:'Programming Fundamentals', grade:'A', credits:3, semester:'Spring 2023' },
  { id:9, student_id:5, subject:'Calculus I',            grade:'A-', credits:3, semester:'Fall 2022'   },
  { id:10,student_id:5, subject:'Linear Algebra',        grade:'B+', credits:3, semester:'Spring 2023' },
];

// ── State ─────────────────────────────────────────────────────────────────────

const state = {
  students: [],
  grades: [],
  currentPage: 'dashboard',
  sort: { col: 'created_at', dir: 'desc' },
  filters: { search: '', dept: 'all', year: 'all', status: 'all' },
  pagination: { page: 1, perPage: 8 },
  selectedStudentId: null,
  deleteTargetId: null,
  useBackend: false,
};

// ── Utilities ─────────────────────────────────────────────────────────────────

function fmtDate(str) {
  if (!str) return '—';
  const d = new Date(str);
  if (isNaN(d)) return str;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function initials(name) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function avatarColor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xFFFFFF;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function calcGPA(grades) {
  if (!grades.length) return null;
  let totalPts = 0, totalCredits = 0;
  grades.forEach(g => {
    const pts = GRADE_POINTS[g.grade];
    if (pts !== undefined) {
      const cr = parseInt(g.credits) || 3;
      totalPts    += pts * cr;
      totalCredits += cr;
    }
  });
  return totalCredits > 0 ? totalPts / totalCredits : null;
}

function gradeClass(g) {
  if (g.startsWith('A')) return 'g-A';
  if (g.startsWith('B')) return 'g-B';
  if (g.startsWith('C')) return 'g-C';
  if (g.startsWith('D')) return 'g-D';
  return 'g-F';
}

function standingLabel(gpa) {
  if (gpa === null) return '—';
  if (gpa >= 3.7) return 'Summa Cum Laude';
  if (gpa >= 3.3) return 'Magna Cum Laude';
  if (gpa >= 3.0) return 'Cum Laude';
  if (gpa >= 2.0) return 'Good Standing';
  return 'Academic Probation';
}

function uid() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

// ── localStorage helpers ───────────────────────────────────────────────────────

function lsGet(key, fallback = []) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function lsSet(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

// ── Backend detection ─────────────────────────────────────────────────────────

async function detectBackend() {
  try {
    const r = await fetch('php/api.php?resource=students', { signal: AbortSignal.timeout(2000) });
    if (r.ok) { state.useBackend = true; }
  } catch { state.useBackend = false; }

  const badge = document.getElementById('backendBadge');
  if (badge) {
    badge.textContent = state.useBackend ? 'PHP + MySQL' : 'localStorage';
    badge.className   = 'backend-badge ' + (state.useBackend ? 'php' : 'ls');
    badge.title       = state.useBackend ? 'Connected to PHP/MySQL backend' : 'Running with localStorage (no PHP server)';
  }
}

// ── API layer ─────────────────────────────────────────────────────────────────

async function apiFetch(method, resource, body = null, id = null, extra = '') {
  let url = `php/api.php?resource=${resource}${extra}`;
  if (id) url += `&id=${id}`;
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const r = await fetch(url, opts);
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.error || 'Request failed'); }
  return r.json();
}

// ── Students CRUD ─────────────────────────────────────────────────────────────

async function loadStudents() {
  if (state.useBackend) {
    state.students = await apiFetch('GET', 'students');
    return;
  }
  let s = lsGet('sms_students');
  if (!s.length) { s = SEED_STUDENTS; lsSet('sms_students', s); }
  state.students = s;
}

async function createStudent(data) {
  if (state.useBackend) {
    const s = await apiFetch('POST', 'students', data);
    state.students.unshift(s);
    return s;
  }
  const s = { ...data, id: uid(), created_at: new Date().toISOString().slice(0, 10) };
  state.students.unshift(s);
  lsSet('sms_students', state.students);
  return s;
}

async function updateStudent(id, data) {
  if (state.useBackend) {
    const s = await apiFetch('PUT', 'students', data, id);
    state.students = state.students.map(x => String(x.id) === String(id) ? s : x);
    return s;
  }
  state.students = state.students.map(x => String(x.id) === String(id) ? { ...x, ...data } : x);
  lsSet('sms_students', state.students);
  return state.students.find(x => String(x.id) === String(id));
}

async function deleteStudent(id) {
  if (state.useBackend) {
    await apiFetch('DELETE', 'students', null, id);
  } else {
    state.students = state.students.filter(x => String(x.id) !== String(id));
    const g = lsGet('sms_grades').filter(x => String(x.student_id) !== String(id));
    lsSet('sms_students', state.students);
    lsSet('sms_grades', g);
  }
}

// ── Grades CRUD ───────────────────────────────────────────────────────────────

async function loadGrades(studentId) {
  if (state.useBackend) {
    state.grades = await apiFetch('GET', 'grades', null, null, `&student_id=${studentId}`);
    return;
  }
  const all = lsGet('sms_grades');
  if (!all.length) { lsSet('sms_grades', SEED_GRADES); }
  state.grades = lsGet('sms_grades').filter(g => String(g.student_id) === String(studentId));
}

async function addGrade(data) {
  if (state.useBackend) {
    const g = await apiFetch('POST', 'grades', data);
    state.grades.unshift(g);
    return g;
  }
  const g = { ...data, id: uid() };
  const all = lsGet('sms_grades');
  all.unshift(g);
  lsSet('sms_grades', all);
  state.grades.unshift(g);
  return g;
}

async function deleteGrade(id) {
  if (state.useBackend) {
    await apiFetch('DELETE', 'grades', null, id);
  } else {
    const all = lsGet('sms_grades').filter(g => String(g.id) !== String(id));
    lsSet('sms_grades', all);
  }
  state.grades = state.grades.filter(g => String(g.id) !== String(id));
}

// ── Toast ─────────────────────────────────────────────────────────────────────

function toast(msg, type = 'info') {
  const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
  const wrap  = document.getElementById('toastWrap');
  const el    = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-msg">${msg}</span>`;
  wrap.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 280);
  }, 3200);
}

// ── Clock ─────────────────────────────────────────────────────────────────────

function startClock() {
  const el = document.getElementById('clock');
  const tick = () => {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };
  tick();
  setInterval(tick, 1000);
}

// ── Navigation ────────────────────────────────────────────────────────────────

const PAGE_TITLES = {
  'dashboard':   'Dashboard',
  'students':    'Students',
  'add-student': 'Add Student',
  'grades':      'Grade Management',
};

async function navigate(page) {
  document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });

  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');
  document.getElementById('pageTitle').textContent = PAGE_TITLES[page] || page;
  state.currentPage = page;

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('show');

  if (page === 'dashboard')  await renderDashboard();
  if (page === 'students')   await renderStudentsPage();
  if (page === 'grades')     renderGradesPage();
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

async function renderDashboard() {
  await loadStudents();

  const total    = state.students.length;
  const active   = state.students.filter(s => s.status === 'active').length;
  const grads    = state.students.filter(s => s.status === 'graduated').length;
  const depts    = [...new Set(state.students.map(s => s.department).filter(Boolean))].length;

  const statsConfig = [
    { label: 'Total Students',  value: total,  icon: '👥', bg: 'rgba(59,130,246,0.15)',  color: '#3B82F6', pill: `${active} active`,    pillBg: 'rgba(16,185,129,0.12)', pillColor: '#10B981' },
    { label: 'Active',          value: active, icon: '✅', bg: 'rgba(16,185,129,0.15)',  color: '#10B981', pill: `${total - active} other`, pillBg: 'rgba(245,158,11,0.12)', pillColor: '#F59E0B' },
    { label: 'Graduated',       value: grads,  icon: '🎓', bg: 'rgba(139,92,246,0.15)', color: '#8B5CF6', pill: 'alumni',               pillBg: 'rgba(139,92,246,0.12)', pillColor: '#8B5CF6' },
    { label: 'Departments',     value: depts,  icon: '🏛️', bg: 'rgba(245,158,11,0.15)', color: '#F59E0B', pill: 'programmes',           pillBg: 'rgba(245,158,11,0.12)', pillColor: '#F59E0B' },
  ];

  document.getElementById('statsGrid').innerHTML = statsConfig.map(s => `
    <div class="stat-card">
      <div class="stat-icon" style="background:${s.bg}">
        <span style="font-size:22px">${s.icon}</span>
      </div>
      <div class="stat-info">
        <div class="stat-value">${s.value}</div>
        <div class="stat-label">${s.label}</div>
        <span class="stat-pill" style="background:${s.pillBg};color:${s.pillColor}">${s.pill}</span>
      </div>
    </div>
  `).join('');

  // Department chart data
  const deptMap = {};
  state.students.forEach(s => {
    if (s.department) deptMap[s.department] = (deptMap[s.department] || 0) + 1;
  });
  const deptData = Object.entries(deptMap)
    .map(([department, c]) => ({ department, c }))
    .sort((a, b) => b.c - a.c);

  document.getElementById('deptTotal').textContent = `${deptData.length} department${deptData.length !== 1 ? 's' : ''}`;

  drawDeptChart(deptData);

  // Recent list
  const recent = [...state.students]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 7);

  document.getElementById('recentList').innerHTML = recent.map(s => `
    <div class="recent-item">
      <div class="recent-avatar" style="background:${avatarColor(s.name)};color:#fff">${initials(s.name)}</div>
      <div class="recent-info">
        <div class="recent-name">${s.name}</div>
        <div class="recent-dept">${s.department || 'No dept'} · Yr ${s.year}</div>
      </div>
      <div class="recent-date">${fmtDate(s.enroll_date)}</div>
    </div>
  `).join('') || '<div class="empty-state"><p>No students yet</p></div>';
}

// ── Dept Chart ────────────────────────────────────────────────────────────────

function drawDeptChart(data) {
  const canvas = document.getElementById('deptChart');
  if (!canvas || !data.length) return;

  const dpr  = window.devicePixelRatio || 1;
  const W    = canvas.parentElement.clientWidth;
  const H    = 220;
  canvas.width  = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width  = W + 'px';
  canvas.style.height = H + 'px';

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const pad = { top: 24, right: 16, bottom: 48, left: 36 };
  const cW  = W - pad.left - pad.right;
  const cH  = H - pad.top - pad.bottom;
  const max = Math.max(...data.map(d => d.c));
  const step = cW / data.length;
  const bW   = Math.min(50, step * 0.55);

  // Grid lines
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + cH - (cH * i / 4);
    ctx.beginPath();
    ctx.strokeStyle = '#1A2840';
    ctx.lineWidth = 1;
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + cW, y);
    ctx.stroke();

    ctx.fillStyle = '#4E6080';
    ctx.font = `11px 'DM Mono', monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(max * i / 4), pad.left - 6, y + 4);
  }

  // Bars
  data.forEach((d, i) => {
    const bH  = cH * (d.c / max);
    const x   = pad.left + step * i + (step - bW) / 2;
    const y   = pad.top + cH - bH;
    const col = DEPT_COLORS[i % DEPT_COLORS.length];

    const grad = ctx.createLinearGradient(0, y, 0, pad.top + cH);
    grad.addColorStop(0, col);
    grad.addColorStop(1, col + '33');
    ctx.fillStyle = grad;

    // Rounded top bar
    ctx.beginPath();
    const r = 5;
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + bW - r, y);
    ctx.quadraticCurveTo(x + bW, y, x + bW, y + r);
    ctx.lineTo(x + bW, pad.top + cH);
    ctx.lineTo(x, pad.top + cH);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.fill();

    // Value label
    ctx.fillStyle = '#E2E8F0';
    ctx.font = `bold 12px 'DM Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(d.c, x + bW / 2, y - 7);

    // Dept label (first word)
    ctx.fillStyle = '#4E6080';
    ctx.font = `11px 'Syne', sans-serif`;
    ctx.fillText(d.department.split(' ')[0], x + bW / 2, pad.top + cH + 18);
  });
}

// ── Students Page ─────────────────────────────────────────────────────────────

async function renderStudentsPage() {
  await loadStudents();
  populateDeptFilter();
  renderStudentsTable();
}

function populateDeptFilter() {
  const sel   = document.getElementById('filterDept');
  const depts = [...new Set(state.students.map(s => s.department).filter(Boolean))].sort();
  const cur   = sel.value;
  sel.innerHTML = '<option value="all">All Departments</option>' +
    depts.map(d => `<option value="${d}" ${d === cur ? 'selected' : ''}>${d}</option>`).join('');
}

function getFilteredStudents() {
  const { search, dept, year, status } = state.filters;
  return state.students.filter(s => {
    const q = search.toLowerCase();
    if (q && !s.name.toLowerCase().includes(q) &&
             !s.email.toLowerCase().includes(q) &&
             !(s.department || '').toLowerCase().includes(q)) return false;
    if (dept   !== 'all' && s.department !== dept) return false;
    if (year   !== 'all' && String(s.year) !== year) return false;
    if (status !== 'all' && s.status !== status) return false;
    return true;
  });
}

function sortStudents(list) {
  const { col, dir } = state.sort;
  return [...list].sort((a, b) => {
    let av = a[col] ?? '', bv = b[col] ?? '';
    if (col === 'year') { av = +av; bv = +bv; }
    const r = av < bv ? -1 : av > bv ? 1 : 0;
    return dir === 'asc' ? r : -r;
  });
}

function renderStudentsTable() {
  const filtered = getFilteredStudents();
  const sorted   = sortStudents(filtered);
  const { page, perPage } = state.pagination;
  const total = sorted.length;
  const start = (page - 1) * perPage;
  const slice = sorted.slice(start, start + perPage);

  document.getElementById('studentCount').textContent = `${total} student${total !== 1 ? 's' : ''}`;

  // Update sort indicators
  document.querySelectorAll('.data-table th.sortable').forEach(th => {
    th.classList.remove('sort-asc', 'sort-desc');
    if (th.dataset.col === state.sort.col) {
      th.classList.add(state.sort.dir === 'asc' ? 'sort-asc' : 'sort-desc');
    }
  });

  const tbody = document.getElementById('studentsBody');
  if (!slice.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
      <p>No students found. Try adjusting filters.</p>
    </div></td></tr>`;
  } else {
    tbody.innerHTML = slice.map(s => `
      <tr>
        <td>
          <div class="td-name">
            <div class="td-avatar" style="background:${avatarColor(s.name)};color:#fff">${initials(s.name)}</div>
            ${s.name}
          </div>
        </td>
        <td class="td-email">${s.email}</td>
        <td>${s.department || '—'}</td>
        <td class="td-year">Yr ${s.year}</td>
        <td><span class="badge badge-${s.status}">${s.status}</span></td>
        <td class="td-date">${fmtDate(s.enroll_date)}</td>
        <td>
          <div class="table-actions">
            <button class="btn-icon edit" data-id="${s.id}" title="Edit">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon delete" data-id="${s.id}" title="Delete">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  renderPagination(total);
}

function renderPagination(total) {
  const { page, perPage } = state.pagination;
  const pages = Math.ceil(total / perPage) || 1;
  const start = Math.min((page - 1) * perPage + 1, total);
  const end   = Math.min(page * perPage, total);

  const btns = [];
  btns.push(`<button class="page-btn" id="prevPage" ${page <= 1 ? 'disabled' : ''}>‹</button>`);
  for (let p = 1; p <= pages; p++) {
    if (pages <= 7 || p === 1 || p === pages || Math.abs(p - page) <= 1) {
      btns.push(`<button class="page-btn ${p === page ? 'active' : ''}" data-p="${p}">${p}</button>`);
    } else if (Math.abs(p - page) === 2) {
      btns.push(`<button class="page-btn" disabled>…</button>`);
    }
  }
  btns.push(`<button class="page-btn" id="nextPage" ${page >= pages ? 'disabled' : ''}>›</button>`);

  document.getElementById('tablePagination').innerHTML = `
    <span class="table-footer-info">Showing ${total ? start : 0}–${end} of ${total}</span>
    <div class="pagination">${btns.join('')}</div>
  `;
}

// ── CSV Export ────────────────────────────────────────────────────────────────

function exportCSV() {
  const cols  = ['id', 'name', 'email', 'phone', 'department', 'year', 'enroll_date', 'status'];
  const rows  = [cols.join(',')];
  getFilteredStudents().forEach(s => {
    rows.push(cols.map(c => `"${(s[c] ?? '').toString().replace(/"/g, '""')}"`).join(','));
  });
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = `students_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast('CSV exported successfully', 'success');
}

// ── Add Student Form ──────────────────────────────────────────────────────────

function setupStudentForm() {
  document.getElementById('fenroll').valueAsDate = new Date();

  document.getElementById('studentForm').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target;
    const data = {
      name:        form.name.value.trim(),
      email:       form.email.value.trim(),
      phone:       form.phone.value.trim(),
      department:  form.department.value,
      year:        parseInt(form.year.value),
      enroll_date: form.enroll_date.value,
      status:      form.status.value,
    };

    if (!data.name || !data.email || !data.department) {
      toast('Please fill in all required fields', 'warning');
      return;
    }

    const btn = document.getElementById('studentForm').querySelector('[type=submit]');
    btn.disabled = true; btn.textContent = 'Adding…';

    try {
      await createStudent(data);
      toast(`${data.name} added successfully!`, 'success');
      form.reset();
      document.getElementById('fenroll').valueAsDate = new Date();
    } catch (err) {
      toast(err.message || 'Failed to add student', 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12l7 7 7-7"/></svg> Add Student`;
    }
  });

  document.getElementById('formResetBtn').addEventListener('click', () => {
    document.getElementById('studentForm').reset();
    document.getElementById('fenroll').valueAsDate = new Date();
  });
}

// ── Edit Modal ────────────────────────────────────────────────────────────────

function openEditModal(studentId) {
  const s = state.students.find(x => String(x.id) === String(studentId));
  if (!s) return;

  document.getElementById('editStudentId').value = s.id;
  document.getElementById('eName').value         = s.name;
  document.getElementById('eEmail').value        = s.email;
  document.getElementById('ePhone').value        = s.phone || '';
  document.getElementById('eDept').value         = s.department || '';
  document.getElementById('eYear').value         = s.year || 1;
  document.getElementById('eEnroll').value       = s.enroll_date || '';
  document.getElementById('eStatus').value       = s.status || 'active';

  document.getElementById('editModalBackdrop').classList.remove('hidden');
}

function closeEditModal() {
  document.getElementById('editModalBackdrop').classList.add('hidden');
}

function setupEditModal() {
  document.getElementById('editModalClose').addEventListener('click', closeEditModal);
  document.getElementById('editCancelBtn').addEventListener('click', closeEditModal);
  document.getElementById('editModalBackdrop').addEventListener('click', e => {
    if (e.target === document.getElementById('editModalBackdrop')) closeEditModal();
  });

  document.getElementById('editStudentForm').addEventListener('submit', async e => {
    e.preventDefault();
    const id   = document.getElementById('editStudentId').value;
    const data = {
      name:        document.getElementById('eName').value.trim(),
      email:       document.getElementById('eEmail').value.trim(),
      phone:       document.getElementById('ePhone').value.trim(),
      department:  document.getElementById('eDept').value,
      year:        parseInt(document.getElementById('eYear').value),
      enroll_date: document.getElementById('eEnroll').value,
      status:      document.getElementById('eStatus').value,
    };

    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true; btn.textContent = 'Saving…';

    try {
      await updateStudent(id, data);
      closeEditModal();
      toast('Student updated successfully', 'success');
      if (state.currentPage === 'students') renderStudentsTable();
      if (state.currentPage === 'dashboard') renderDashboard();
    } catch (err) {
      toast(err.message || 'Update failed', 'error');
    } finally {
      btn.disabled = false; btn.textContent = 'Save Changes';
    }
  });
}

// ── Delete Modal ──────────────────────────────────────────────────────────────

function openDeleteModal(studentId) {
  const s = state.students.find(x => String(x.id) === String(studentId));
  if (!s) return;
  state.deleteTargetId = studentId;
  document.getElementById('deleteStudentName').textContent = s.name;
  document.getElementById('deleteModalBackdrop').classList.remove('hidden');
}

function closeDeleteModal() {
  state.deleteTargetId = null;
  document.getElementById('deleteModalBackdrop').classList.add('hidden');
}

function setupDeleteModal() {
  document.getElementById('deleteModalClose').addEventListener('click', closeDeleteModal);
  document.getElementById('deleteCancelBtn').addEventListener('click', closeDeleteModal);
  document.getElementById('deleteModalBackdrop').addEventListener('click', e => {
    if (e.target === document.getElementById('deleteModalBackdrop')) closeDeleteModal();
  });

  document.getElementById('deleteConfirmBtn').addEventListener('click', async () => {
    const id  = state.deleteTargetId;
    const btn = document.getElementById('deleteConfirmBtn');
    btn.disabled = true; btn.textContent = 'Deleting…';

    try {
      await deleteStudent(id);
      closeDeleteModal();
      toast('Student deleted', 'info');
      if (state.currentPage === 'students')  renderStudentsTable();
      if (state.currentPage === 'dashboard') renderDashboard();
    } catch (err) {
      toast(err.message || 'Delete failed', 'error');
    } finally {
      btn.disabled = false; btn.textContent = 'Delete Student';
    }
  });
}

// ── Grades Page ───────────────────────────────────────────────────────────────

function renderGradesPage() {
  loadStudents().then(() => {
    const sel = document.getElementById('gradeStudentSelect');
    const cur = sel.value;
    sel.innerHTML = '<option value="">— Select a student —</option>' +
      state.students.map(s =>
        `<option value="${s.id}" ${String(s.id) === cur ? 'selected' : ''}>${s.name} (${s.department || 'No dept'})</option>`
      ).join('');

    if (state.selectedStudentId) {
      sel.value = state.selectedStudentId;
      loadAndRenderGrades(state.selectedStudentId);
    }
  });
}

async function loadAndRenderGrades(studentId) {
  await loadGrades(studentId);
  renderGradesTable();
  updateGPADisplay();
  document.getElementById('addGradeBtn').disabled = false;
}

function renderGradesTable() {
  const grades = state.grades;
  const container = document.getElementById('gradesContent');

  if (!grades.length) {
    container.innerHTML = `<div class="grades-placeholder">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
      <p>No grades recorded yet</p>
    </div>`;
    return;
  }

  container.innerHTML = `
    <div class="grades-table-wrap">
      <table class="grades-table">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Grade</th>
            <th>GPA Pts</th>
            <th>Credits</th>
            <th>Semester</th>
            <th>Del</th>
          </tr>
        </thead>
        <tbody>
          ${grades.map(g => `
            <tr>
              <td>${g.subject}</td>
              <td><span class="grade-badge ${gradeClass(g.grade)}">${g.grade}</span></td>
              <td>${GRADE_POINTS[g.grade]?.toFixed(1) ?? '—'}</td>
              <td>${g.credits}</td>
              <td>${g.semester || '—'}</td>
              <td>
                <button class="btn-icon delete del-grade" data-gid="${g.id}" title="Remove grade">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function updateGPADisplay() {
  const gpa      = calcGPA(state.grades);
  const circle   = document.getElementById('gpaCircle');
  const valEl    = document.getElementById('gpaValue');

  if (gpa === null) {
    valEl.textContent = '—';
    circle.className  = 'gpa-circle';
    document.getElementById('gpaTotalCredits').textContent = '—';
    document.getElementById('gpaSubjects').textContent     = '—';
    document.getElementById('gpaHighest').textContent      = '—';
    document.getElementById('gpaStanding').textContent     = '—';
    return;
  }

  valEl.textContent = gpa.toFixed(2);
  circle.className  = 'gpa-circle' + (gpa >= 3.3 ? ' high' : gpa < 2.0 ? ' low' : '');

  const totalCredits = state.grades.reduce((s, g) => s + (parseInt(g.credits) || 3), 0);
  const grades       = state.grades.map(g => g.grade);
  const highest      = grades.sort((a, b) => (GRADE_POINTS[b] ?? 0) - (GRADE_POINTS[a] ?? 0))[0] || '—';

  document.getElementById('gpaTotalCredits').textContent = totalCredits;
  document.getElementById('gpaSubjects').textContent     = state.grades.length;
  document.getElementById('gpaHighest').textContent      = highest;
  document.getElementById('gpaStanding').textContent     = standingLabel(gpa);
}

function setupGradesPage() {
  document.getElementById('gradeStudentSelect').addEventListener('change', e => {
    const id = e.target.value;
    state.selectedStudentId = id || null;
    document.getElementById('addGradeBtn').disabled = !id;
    if (id) {
      loadAndRenderGrades(id);
    } else {
      document.getElementById('gradesContent').innerHTML = `
        <div class="grades-placeholder">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
          <p>Select a student to view their grades</p>
        </div>`;
      updateGPADisplay();
    }
  });

  document.getElementById('gradesContent').addEventListener('click', async e => {
    const btn = e.target.closest('.del-grade');
    if (!btn) return;
    const gid = btn.dataset.gid;
    try {
      await deleteGrade(gid);
      renderGradesTable();
      updateGPADisplay();
      toast('Grade removed', 'info');
    } catch { toast('Failed to remove grade', 'error'); }
  });

  document.getElementById('gradeForm').addEventListener('submit', async e => {
    e.preventDefault();
    if (!state.selectedStudentId) return;

    const data = {
      student_id: state.selectedStudentId,
      subject:    document.getElementById('gSubject').value.trim(),
      grade:      document.getElementById('gGrade').value,
      credits:    parseInt(document.getElementById('gCredits').value),
      semester:   document.getElementById('gSemester').value.trim(),
    };

    if (!data.subject || !data.grade) { toast('Subject and grade are required', 'warning'); return; }

    const btn = document.getElementById('addGradeBtn');
    btn.disabled = true; btn.textContent = 'Adding…';

    try {
      await addGrade(data);
      renderGradesTable();
      updateGPADisplay();
      e.target.reset();
      document.getElementById('gCredits').value = '3';
      toast(`Grade added for ${data.subject}`, 'success');
    } catch (err) {
      toast(err.message || 'Failed to add grade', 'error');
    } finally {
      btn.disabled = false; btn.textContent = 'Add Grade';
    }
  });
}

// ── Event Delegation ──────────────────────────────────────────────────────────

function setupTableEvents() {
  // Sort headers
  document.querySelectorAll('.data-table th.sortable').forEach(th => {
    th.innerHTML = `<span class="sort-icon">${th.textContent}</span>`;
    th.addEventListener('click', () => {
      const col = th.dataset.col;
      if (state.sort.col === col) {
        state.sort.dir = state.sort.dir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sort.col = col;
        state.sort.dir = 'asc';
      }
      state.pagination.page = 1;
      renderStudentsTable();
    });
  });

  // Table row actions (edit / delete)
  document.getElementById('studentsBody').addEventListener('click', e => {
    const edit = e.target.closest('.btn-icon.edit');
    const del  = e.target.closest('.btn-icon.delete');
    if (edit) openEditModal(edit.dataset.id);
    if (del)  openDeleteModal(del.dataset.id);
  });

  // Pagination
  document.getElementById('tablePagination').addEventListener('click', e => {
    const btn = e.target.closest('.page-btn');
    if (!btn || btn.disabled) return;
    if (btn.id === 'prevPage') state.pagination.page--;
    else if (btn.id === 'nextPage') state.pagination.page++;
    else if (btn.dataset.p) state.pagination.page = parseInt(btn.dataset.p);
    renderStudentsTable();
  });

  // Filters
  document.getElementById('studentSearch').addEventListener('input', e => {
    state.filters.search   = e.target.value;
    state.pagination.page  = 1;
    renderStudentsTable();
  });

  document.getElementById('filterDept').addEventListener('change', e => {
    state.filters.dept    = e.target.value;
    state.pagination.page = 1;
    renderStudentsTable();
  });

  document.getElementById('filterYear').addEventListener('change', e => {
    state.filters.year    = e.target.value;
    state.pagination.page = 1;
    renderStudentsTable();
  });

  document.getElementById('filterStatus').addEventListener('change', e => {
    state.filters.status  = e.target.value;
    state.pagination.page = 1;
    renderStudentsTable();
  });

  document.getElementById('csvExportBtn').addEventListener('click', exportCSV);
}

// ── Sidebar & Nav ─────────────────────────────────────────────────────────────

function setupNav() {
  document.querySelectorAll('.nav-link').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.page));
  });

  document.getElementById('menuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebarOverlay').classList.toggle('show');
  });

  document.getElementById('sidebarOverlay').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('show');
  });

  // Keyboard: Escape closes modals
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeEditModal(); closeDeleteModal(); }
  });
}

// ── Init ──────────────────────────────────────────────────────────────────────

async function init() {
  startClock();
  await detectBackend();
  setupNav();
  setupTableEvents();
  setupStudentForm();
  setupEditModal();
  setupDeleteModal();
  setupGradesPage();
  await navigate('dashboard');
}

init();
