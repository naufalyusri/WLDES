(() => {
'use strict';

/* =====================================================================
   WildLife Data Entry System (WLDES) - one shared script for every page.
   ===================================================================== */

const PERMS = {
  admin: [
    'employee.create', 'employee.view', 'account.view', 'account.update',
    'animal.create', 'animal.update', 'animal.view', 'status.view',
    'species.create', 'species.view', 'report.generate', 'report.view',
    'donator.create', 'donator.update', 'donator.view'
  ],
  manager: [
    'account.view', 'account.update', 'animal.view', 'status.view',
    'species.view', 'report.view', 'donator.view'
  ],
  staff: [
    'account.view', 'account.update', 'animal.view',
    'status.create', 'status.view', 'status.update', 'status.delete',
    'species.view', 'donator.view'
  ]
};

const STATUSES = ['Healthy', 'Under Care', 'Critical'];
const BADGE = { 'Healthy': 'healthy', 'Under Care': 'care', 'Critical': 'critical' };
const GENDERS = ['Male', 'Female', 'Unknown'];
const SPECIES_TYPES = ['Reptile', 'Mammal', 'Avian'];
const STATES = ['Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Perak', 'Perlis', 'Pulau Pinang',
  'Sabah', 'Sarawak', 'Selangor', 'Terengganu', 'Kuala Lumpur', 'Labuan', 'Putrajaya'];

const ANIMAL_FIELDS = ['speciesID', 'localName', 'gender', 'dateOfBirth', 'timeOfBirth', 'microchipNo',
  'characteristic', 'initialBodyWeight', 'initialBodyLength', 'cage', 'donatorID'];

const ICONS = {
  dashboard: '<path d="M6 20v-6M12 20V6M18 20v-10"/>',
  profile: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.2 18.5c1.5-2.2 3.4-3.2 5.8-3.2s4.3 1 5.8 3.2"/>',
  staff: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 2.8-6 6.5-6s6.5 2.5 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.5c2 .7 3.5 2.7 3.5 5.5"/>',
  records: '<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2z"/><path d="M12 6v14"/>',
  status: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  species: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c2-4 5-7 9-9"/>',
  donators: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  reports: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h7M9 16h7"/>',
  paw: '<circle cx="7" cy="7" r="2"/><circle cx="16" cy="5" r="1.5"/><circle cx="19" cy="11" r="1.5"/><path d="M9 14c2-2 5-1 6 1s1 5-2 5-3-1.5-5-1.5-3-1-2-2.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>'
};
const icon = n => `<svg viewBox="0 0 24 24">${ICONS[n]}</svg>`;

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', need: null, group: 1, href: 'index.html' },
  { id: 'profile', label: 'My Profile', icon: 'profile', need: ['account.view'], group: 1, href: 'account.html' },
  { id: 'staff', label: 'Staff', icon: 'staff', need: ['employee.view', 'employee.create'], group: 1, href: 'staff.html' },
  { id: 'animalData', label: 'Animal Data', icon: 'records', need: ['animal.view'], group: 2, href: 'animalData.html' },
  { id: 'animalStatus', label: 'Animal Status', icon: 'status', need: ['status.view'], group: 2, href: 'animalStatus.html' },
  { id: 'species', label: 'Species', icon: 'species', need: ['species.view'], group: 2, href: 'species.html' },
  { id: 'donators', label: 'Donators', icon: 'donators', need: ['donator.view'], group: 2, href: 'donators.html' },
  { id: 'reports', label: 'Monthly Reports', icon: 'reports', need: ['report.view'], group: 2, href: 'reports.html' }
];

/* ---------- Small helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);
const nowTime = () => new Date().toTimeString().slice(0, 5);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const yesNo = b => (b ? 'Yes' : 'No');
const dash = v => (v === '' || v == null ? '—' : esc(v));
const withUnit = (v, unit) => (v === '' || v == null ? '—' : `${esc(v)} ${unit}`);
const nextId = (p, list, key) => p + String(list.reduce((m, x) => Math.max(m, parseInt(String(x[key]).slice(p.length), 10) || 0), 0) + 1).padStart(3, '0');
const KEY = 'wldes-db-v3', SKEY = 'wldes-session-v3';
const page = document.body.dataset.page;

/* ---------- Data ---------- */
function seed() {
  const users = [{
    staffID: '1', fullName: 'Nurfarah Wahida binti Mustafa', email: 'nurfarah@tamanbuaya.gov.my',
    password: 'admin123', phoneNum: '012-3456789', role: 'admin',
    address: { street: 'No. 12, Jalan Buaya Besar', city: 'Melaka', state: 'Melaka', postcode: '75450' },
    dateJoined: '2015-03-10', supervisorID: ''
  }];

  const species = [
    ['Buaya Muara', 'Crocodylus porosus'], ['Buaya Siam', 'Crocodylus siamensis'],
    ['Buaya Tembaga', 'Crocodylus palustris'], ['Ular Sawa', 'Python reticulatus'],
    ['Biawak', 'Varanus salvator'], ['Kura-kura Gergasi', 'Aldabrachelys gigantea']
  ].map(([commonName, scientificName], i) => ({
    speciesID: String(i + 1), commonName, scientificName,
    speciesType: 'Reptile', isVenomous: false, dietType: '', canFly: false
  }));

  const animals = [
    ['Rompin', '1', 'Male', 'Kolam Buaya A', '1'], ['Melati', '2', 'Female', 'Kolam Buaya B', '1'],
    ['Melor', '3', 'Female', 'Kolam Buaya Tua', '2'], ['Wira', '1', 'Male', 'Kolam Pameran Utama', '3'],
    ['Abu Piton', '4', 'Male', 'Reban Reptilia A', '2'], ['Biawak Hitam', '5', 'Unknown', 'Reban Reptilia B', '3'],
    ['Kura-kura Gergasi', '6', 'Female', 'Taman Kura-kura', '1']
  ].map(([localName, speciesID, gender, cage, donatorID], i) => ({
    animalID: String(i + 1), speciesID, localName, gender, dateOfBirth: '', timeOfBirth: '',
    microchipNo: '98500000' + String(i + 1).padStart(4, '0'), characteristic: '', initialBodyWeight: '', initialBodyLength: '',
    cage, donatorID
  }));

  const statuses = [
    ['2', '2026-06-20', 'Healthy'], ['4', '2026-06-20', 'Healthy'], ['6', '2026-06-20', 'Healthy'],
    ['5', '2026-06-26', 'Healthy'], ['7', '2026-06-27', 'Critical'], ['3', '2026-06-27', 'Under Care'],
    ['1', '2026-06-28', 'Healthy']
  ].map(([animalID, date, statusReport], i) => ({
    statusID: String(i + 1), animalID, statusReport, markingNo: '', date, time: '09:00',
    location: find(animals, 'animalID', animalID).cage, reportNotes: '', witness1: '', witness2: '',
    reportedBy: '1', checkedBy: '', approvedBy: ''
  }));

  const donators = [
    ['Syarikat Maju Jaya', '03-55512345', 'Sumbangan untuk penjagaan haiwan'],
    ['Aminah Binti Ali', '012-3456789', 'Sumbangan makanan'],
    ['Persatuan Alam Sekitar Melaka', '06-2345678', 'Program pemuliharaan']
  ].map(([donatorName, donatorPhoneNo, donateReason], i) => ({
    donatorID: String(i + 1), donatorName, donatorPhoneNo, donateReason
  }));

  return { users, species, animals, statuses, donators, reports: [], notifications: [] };
}

function find(list, key, id) { return list.find(x => x[key] === id); }

function load() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; }
  if (!d || !d.users) d = seed();
  ['users', 'species', 'animals', 'statuses', 'donators', 'reports', 'notifications'].forEach(k => { d[k] = d[k] || []; });
  d.users.forEach(u => { u.address = u.address || {}; u.phoneNum = u.phoneNum || ''; u.supervisorID = u.supervisorID || ''; });
  d.animals.forEach(a => { ANIMAL_FIELDS.forEach(f => { if (a[f] == null) a[f] = ''; }); });
  localStorage.setItem(KEY, JSON.stringify(d));
  return d;
}
const save = () => localStorage.setItem(KEY, JSON.stringify(db));

async function syncFromOracle() {
  try {
    const res = await fetch('api');
    if (!res.ok) return;
    const remote = await res.json();
    if (remote.users && remote.users.length) {
      Object.assign(db, remote);
      save();
      if (me) {
        me = userBy(me.staffID) || me;
        refresh();
      }
    }
  } catch (e) {
    console.warn('Oracle sync skipped:', e);
  }
}

function postToOracle(params) {
  fetch('api', { method: 'POST', body: new URLSearchParams(params) })
    .then(r => r.json())
    .then(res => {
      if (res.error) toast('Oracle Error: ' + res.error);
      else syncFromOracle();
    });
}

const db = load();
let me = null;
let refresh = () => {};

const can = a => !!me && PERMS[me.role].includes(a);
const allowed = n => !n.need || n.need.some(can);
const userBy = id => find(db.users, 'staffID', id);
const speciesBy = id => find(db.species, 'speciesID', id);
const animalBy = id => find(db.animals, 'animalID', id);
const donatorBy = id => find(db.donators, 'donatorID', id);
const uname = id => { const u = userBy(id); return u ? u.fullName : ''; };
const byDate = (a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')) || b.statusID.localeCompare(a.statusID);
const latestStatus = animalID => db.statuses.filter(s => s.animalID === animalID).sort(byDate)[0];

/* ---------- UI helpers ---------- */
function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 3200);
}

function openInfo(title, html, full = true) {
  const dlg = $('#modal');
  dlg.classList.toggle('fullpage', full);
  dlg.innerHTML = `<div class="minfo">
    <div class="mhead">
      <h3>${title}</h3>
      <button type="button" class="btn" data-close>Back</button>
    </div>
    ${html}
    <div class="mactions"><button type="button" class="btn" data-close>Close</button></div>
  </div>`;
  dlg.showModal();
}

const head = (title, sub, btn = '') => `<div class="head"><div><h1>${title}</h1><p class="sub">${sub}</p></div>${btn}</div>`;
const addBtn = (act, label) => `<button class="btn primary" data-act="${act}">${icon('plus')}${label}</button>`;
const rowBtn = (act, id, label, cls = '') => `<button class="btn small ${cls}" data-act="${act}" data-id="${id}">${label}</button>`;
const badge = s => `<span class="badge ${BADGE[s] || ''}">${esc(s)}</span>`;
const details = rows => `<dl class="details">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;

function table(cols, rows, empty) {
  if (!rows.length) return `<div class="card"><p class="empty">${empty}</p></div>`;
  return `<div class="card"><div class="tbl-wrap"><table><thead><tr>${cols.map(c => `<th>${c.h}</th>`).join('')}</tr></thead><tbody>${
    rows.map(r => `<tr>${cols.map(c => `<td${c.cls ? ` class="${c.cls}"` : ''}>${c.f(r)}</td>`).join('')}</tr>`).join('')
  }</tbody></table></div></div>`;
}

function fieldHtml(f, v) {
  const val = v ?? f.value ?? '';
  const req = f.required === false ? '' : 'required';
  let c;
  if (f.type === 'select') {
    c = `<select name="${f.name}" ${req}>${f.options.map(o => {
      const [ov, ol] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(ov)}" ${String(ov) === String(val) ? 'selected' : ''}>${esc(ol)}</option>`;
    }).join('')}</select>`;
  } else if (f.type === 'textarea') {
    c = `<textarea name="${f.name}" rows="3" ${req}>${esc(val)}</textarea>`;
  } else {
    c = `<input name="${f.name}" type="${f.type || 'text'}" value="${esc(val)}" ${req} ${f.attrs || ''}>`;
  }
  const show = f.showIf ? ` data-showif="${f.showIf[0]}=${f.showIf[1]}"` : '';
  return `<label class="fld"${show}><span>${f.label}</span>${c}</label>`;
}

function applyShowIf(form) {
  form.querySelectorAll('[data-showif]').forEach(l => {
    const [n, v] = l.dataset.showif.split('=');
    const on = !!form.elements[n] && form.elements[n].value === v;
    l.hidden = !on;
    l.querySelectorAll('input,select,textarea').forEach(i => { i.disabled = !on; });
  });
}

function openForm({ title, fields, values = {}, submit = 'Save', onSubmit }) {
  const dlg = $('#modal');
  dlg.classList.add('fullpage');
  dlg.innerHTML = `<form class="mform" novalidate>
    <div class="mhead">
      <h3>${title}</h3>
      <button type="button" class="btn" data-close>Cancel</button>
    </div>
    <div class="fgrid">${fields.map(f => fieldHtml(f, values[f.name])).join('')}</div>
    <div class="err" id="formErr"></div>
    <div class="mactions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary">${submit}</button></div>
  </form>`;
  const form = $('form', dlg);
  applyShowIf(form);
  form.addEventListener('change', () => applyShowIf(form));
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    Object.keys(data).forEach(k => { if (typeof data[k] === 'string') data[k] = data[k].trim(); });
    const err = onSubmit(data);
    if (err) { $('#formErr').textContent = err; return; }
    dlg.close();
    refresh();
  });
  dlg.showModal();
}

/* ---------- Shell ---------- */
function chrome() {
  $('#userName').textContent = me.fullName.split(' ')[0];
  const current = page === 'account' ? 'profile' : page;
  const link = n => `<li><a href="${n.href}" class="${n.id === current ? 'active' : ''}">${icon(n.icon)}${n.label}</a></li>`;
  const group = (g, cls) => {
    const items = NAV.filter(n => n.group === g && allowed(n));
    return items.length ? `<div class="nav-group ${cls}"><ul class="nav" style="list-style:none">${items.map(link).join('')}</ul></div>` : '';
  };
  $('#nav').innerHTML = group(1, '') + group(2, 'second');
  const unread = db.notifications.filter(n => n.staffID === me.staffID && !n.read).length;
  const c = $('#bellCount');
  c.textContent = unread;
  c.hidden = !unread;
}

function initShell() {
  chrome();
  $('#modal').addEventListener('click', e => {
    if (e.target.closest('[data-close]') || e.target === e.currentTarget) e.currentTarget.close();
  });
  $('#menuBtn').addEventListener('click', () => document.body.classList.add('nav-open'));
  $('#closeMenu').addEventListener('click', () => document.body.classList.remove('nav-open'));
  $('#signOut')?.addEventListener('click', () => {
      sessionStorage.removeItem(SKEY);
      localStorage.removeItem(SKEY);
      location.replace('login.html');
    });
  $('#bellBtn').addEventListener('click', () => {
    const mine = db.notifications.filter(n => n.staffID === me.staffID).reverse();
    openInfo('Notifications', mine.length
      ? `<ul class="notes">${mine.map(n => `<li class="${n.read ? '' : 'new'}">${esc(n.text)}<small>${esc(n.date)}</small></li>`).join('')}</ul>`
      : '<p class="empty">No notifications.</p>', false);
    mine.forEach(n => { n.read = true; });
    save(); chrome();
  });
}

/* =====================================================================
   login.html
   ===================================================================== */
   function initLogin() {
     localStorage.removeItem(SKEY); // clears any old sticky session
     if (userBy(sessionStorage.getItem(SKEY))) { location.replace('index.html'); return; }
     $('#loginForm').addEventListener('submit', e => {
       e.preventDefault();
       const f = Object.fromEntries(new FormData(e.target));
       const id = f.identifier.trim().toLowerCase();
       const u = db.users.find(x => (x.email.toLowerCase() === id || x.staffID.toLowerCase() === id) && x.password === f.password);
       if (!u) { $('#loginErr').textContent = 'Wrong email / staff ID or password.'; return; }
       sessionStorage.setItem(SKEY, u.staffID);
       location.href = 'index.html';
     });
   }

/* =====================================================================
   Pages
   ===================================================================== */
const views = {};

views.dashboard = () => {
  const recentReports = [...db.statuses].sort(byDate).slice(0, 5);

  return `${head('Dashboard', `Taman Buaya &amp; Rekreasi Melaka · Role: ${cap(me.role)}`)}

  <section class="stats">
    <div class="stat">
      <div class="stat-top">Total Animals <span style="color:#22b665">${icon('paw')}</span></div>
      <div class="num">${db.animals.length}</div>
    </div>
    <div class="stat">
      <div class="stat-top">Species <span style="color:#10b981">${icon('species')}</span></div>
      <div class="num">${db.species.length}</div>
    </div>
    <div class="stat">
      <div class="stat-top">Donators <span style="color:#f59e0b">${icon('donators')}</span></div>
      <div class="num">${db.donators.length}</div>
    </div>
    <div class="stat">
      <div class="stat-top">Staff <span style="color:#3b8de0">${icon('staff')}</span></div>
      <div class="num">${db.users.length}</div>
    </div>
  </section>

  <div style="margin-top:1.5rem;">
    <h3>Recent Status Reports</h3>
    ${table([
      { h: 'Date &amp; Time', f: s => `${esc(s.date)} <span class="meta">${esc(s.time)}</span>` },
      { h: 'Animal', f: s => { const a = animalBy(s.animalID); return a ? `<b>${esc(a.localName)}</b> (${esc(a.animalID)})` : '—'; } },
      { h: 'Status', f: s => badge(s.statusReport) },
      { h: 'Location', f: s => dash(s.location) },
      { h: 'Reported By', f: s => dash(uname(s.reportedBy)) }
    ], recentReports, 'No status reports recorded yet.')}
  </div>`;
};

views.staff = () => `${head('Staff', 'Employee accounts', can('employee.create') ? addBtn('emp-new', 'Create employee account') : '')}
  ${can('employee.view') ? table([
    { h: 'Staff ID', f: u => esc(u.staffID) },
    { h: 'Full name', f: u => `<b>${esc(u.fullName)}</b>` },
    { h: 'Email', f: u => esc(u.email) },
    { h: 'Phone', f: u => dash(u.phoneNum) },
    { h: 'Role', f: u => `<span class="badge role">${esc(u.role)}</span>` },
    { h: 'Supervisor', f: u => u.supervisorID ? `${esc(u.supervisorID)}<div class="meta">${esc(uname(u.supervisorID))}</div>` : '—' },
    { h: 'Date joined', f: u => esc(u.dateJoined) }
  ], db.users, 'No employee accounts.') : ''}`;

views.animalData = () => `${head('Animal Data', `${db.animals.length} animals registered`, can('animal.create') ? addBtn('animal-new', 'Create animal data') : '')}
  ${table([
    { h: 'Animal ID', f: a => esc(a.animalID) },
    { h: 'Local name', f: a => `<b>${esc(a.localName)}</b>` },
    { h: 'Species', f: a => { const s = speciesBy(a.speciesID); return s ? `${esc(s.commonName)}<div class="meta"><i>${esc(s.scientificName)}</i></div>` : '—'; } },
    { h: 'Gender', f: a => esc(a.gender) },
    { h: 'Date of birth', cls: 'nowrap', f: a => dash(a.dateOfBirth) },
    { h: 'Time of birth', cls: 'nowrap', f: a => dash(a.timeOfBirth) },
    { h: 'Microchip no.', cls: 'nowrap', f: a => dash(a.microchipNo) },
    { h: 'Characteristic', cls: 'wrap', f: a => dash(a.characteristic) },
    { h: 'Initial weight', cls: 'nowrap', f: a => withUnit(a.initialBodyWeight, 'kg') },
    { h: 'Initial length', cls: 'nowrap', f: a => withUnit(a.initialBodyLength, 'cm') },
    { h: 'Cage', f: a => dash(a.cage) },
    { h: 'Donator', f: a => { const d = donatorBy(a.donatorID); return d ? esc(d.donatorName) : '—'; } },
    { h: 'Current status', f: a => { const l = latestStatus(a.animalID); return l ? badge(l.statusReport) : '—'; } },
    { h: '', cls: 'acts', f: a => rowBtn('animal-view', a.animalID, 'View') + (can('animal.update') ? ' ' + rowBtn('animal-edit', a.animalID, 'Update') : '') }
  ], db.animals, 'No animals yet.')}`;

views.animalStatus = () => `${head('Animal Status', `${db.statuses.length} status reports`, can('status.create') ? addBtn('status-new', 'Create animal status') : '')}
  ${table([
    { h: 'Status ID', f: s => esc(s.statusID) },
    { h: 'Date &amp; time', f: s => `${esc(s.date)}<div class="meta">${esc(s.time)}</div>` },
    { h: 'Animal', f: s => { const a = animalBy(s.animalID); return a ? `<b>${esc(a.localName)}</b><div class="meta">${esc(a.animalID)}</div>` : '<i>Removed</i>'; } },
    { h: 'Status', f: s => badge(s.statusReport) },
    { h: 'Location', f: s => dash(s.location) },
    { h: 'Reported by', f: s => dash(uname(s.reportedBy)) },
    { h: '', cls: 'acts', f: s => rowBtn('status-view', s.statusID, 'View') +
      (can('status.update') ? ' ' + rowBtn('status-edit', s.statusID, 'Update') : '') +
      (can('status.delete') ? ' ' + rowBtn('status-del', s.statusID, 'Delete', 'danger') : '') }
  ], [...db.statuses].sort(byDate), 'No status reports yet.')}`;

const speciesDetail = s => s.speciesType === 'Reptile' ? `Venomous: ${yesNo(s.isVenomous)}`
  : s.speciesType === 'Mammal' ? `Diet: ${esc(s.dietType)}` : s.speciesType === 'Avian' ? `Can fly: ${yesNo(s.canFly)}` : '—';
views.species = () => `${head('Species', `${db.species.length} species`, can('species.create') ? addBtn('species-new', 'Create species') : '')}
  ${table([
    { h: 'Species ID', f: s => esc(s.speciesID) },
    { h: 'Common name', f: s => `<b>${esc(s.commonName)}</b>` },
    { h: 'Scientific name', f: s => `<i>${esc(s.scientificName)}</i>` },
    { h: 'Species type', f: s => `<span class="badge role">${esc(s.speciesType)}</span>` },
    { h: 'Details', f: s => speciesDetail(s) },
    { h: 'Animals', f: s => db.animals.filter(a => a.speciesID === s.speciesID).length }
  ], db.species, 'No species yet.')}`;

views.donators = () => `${head('Donators', `${db.donators.length} donators`, can('donator.create') ? addBtn('don-new', 'Create donator') : '')}
  ${table([
    { h: 'Donator ID', f: d => esc(d.donatorID) },
    { h: 'Name', f: d => `<b>${esc(d.donatorName)}</b>` },
    { h: 'Phone', f: d => dash(d.donatorPhoneNo) },
    { h: 'Donate reason', f: d => dash(d.donateReason) },
    { h: 'Animals donated', f: d => db.animals.filter(a => a.donatorID === d.donatorID).length },
    ...(can('donator.update') ? [{ h: '', cls: 'acts', f: d => rowBtn('don-edit', d.donatorID, 'Update') }] : [])
  ], db.donators, 'No donators yet.')}`;

views.reports = () => `${head('Monthly Reports', 'Summary of animals and animal status reports per month', can('report.generate') ? addBtn('rep-new', 'Generate monthly report') : '')}
  ${table([
    { h: 'Month', f: r => `<b>${esc(r.month)}</b>` },
    { h: 'Animals', f: r => r.animals },
    { h: 'Status reports', f: r => r.entries },
    { h: 'Generated by', f: r => esc(r.by) },
    { h: 'Generated on', f: r => esc(r.on) },
    { h: '', cls: 'acts', f: r => rowBtn('rep-view', r.id, 'View') }
  ], [...db.reports].reverse(), 'No reports yet.')}`;

/* ---------- Actions ---------- */
const guard = a => { if (!can(a)) { toast('Your role cannot do that.'); return false; } return true; };
const num = v => (v === '' || v == null ? '' : Number(v));
const userOptions = (blank, filter = () => true) =>
  [['', blank], ...db.users.filter(filter).map(u => [u.staffID, `${u.staffID} · ${u.fullName}`])];

const acts = {
  'emp-new'() {
    if (!guard('employee.create')) return;
    const sup = db.users.find(u => u.role === 'manager') || db.users.find(u => u.role === 'admin');
    openForm({
      title: 'Create employee account', submit: 'Create account',
      values: { supervisorID: sup ? sup.staffID : '' },
      fields: [
        { name: 'fullName', label: 'Full name' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'phoneNum', label: 'Phone number', type: 'tel', required: false },
        { name: 'role', label: 'Role', type: 'select', options: [['staff', 'Staff'], ['manager', 'Manager']] },
        { name: 'supervisorID', label: 'Supervisor', type: 'select', options: userOptions('Select supervisor', u => u.role !== 'staff') },
        { name: 'password', label: 'Temporary password (min. 6 characters)' }
      ],
      onSubmit(d) {
        if (db.users.some(u => u.email.toLowerCase() === d.email.toLowerCase())) return 'That email is already used by another account.';
        if (d.password.length < 6) return 'Password must be at least 6 characters.';
        const u = {
          staffID: nextId('STF', db.users, 'staffID'), fullName: d.fullName, email: d.email, password: d.password,
          phoneNum: d.phoneNum, role: d.role, address: {}, dateJoined: today(), supervisorID: d.supervisorID
        };
        db.users.push(u);
        db.notifications.push({
          id: uid(), staffID: u.staffID, read: false, date: today(),
          text: `Welcome, ${u.fullName}! ${me.fullName} created your ${u.role} account. Sign in with your email or Staff ID (${u.staffID}).`
        });
        save();
        postToOracle({ action: 'emp-create', ...d });
        toast(`Account ${u.staffID} created. A notification was sent to ${u.fullName}.`);
      }
    });
  },

  'animal-new'() { animalForm(); },
  'animal-edit'(id) { animalForm(id); },
  'animal-view'(id) {
    if (!guard('animal.view')) return;
    const a = animalBy(id); if (!a) return;
    const s = speciesBy(a.speciesID), d = donatorBy(a.donatorID), l = latestStatus(a.animalID);
    openInfo(`${esc(a.localName)} · ${esc(a.animalID)}`, details([
      ['Species', s ? `${esc(s.commonName)} (<i>${esc(s.scientificName)}</i>) · ${esc(s.speciesType)}` : '—'],
      ['Gender', esc(a.gender)],
      ['Date of birth', dash(a.dateOfBirth)], ['Time of birth', dash(a.timeOfBirth)],
      ['Microchip no.', dash(a.microchipNo)], ['Characteristic', dash(a.characteristic)],
      ['Initial body weight', withUnit(a.initialBodyWeight, 'kg')],
      ['Initial body length', withUnit(a.initialBodyLength, 'cm')],
      ['Cage', dash(a.cage)],
      ['Donated by', d ? `${esc(d.donatorName)} (${esc(d.donatorID)})` : '—'],
      ['Current status', l ? badge(l.statusReport) : '—']
    ]));
  },

  'status-new'() { statusForm(); },
  'status-edit'(id) { statusForm(id); },
  'status-view'(id) {
    if (!guard('status.view')) return;
    const s = find(db.statuses, 'statusID', id); if (!s) return;
    const a = animalBy(s.animalID);
    const person = i => (i ? `${esc(i)} · ${esc(uname(i))}` : '—');
    openInfo(`Status report · ${esc(s.statusID)}`, details([
      ['Animal', a ? `${esc(a.localName)} (${esc(a.animalID)})` : '—'],
      ['Status report', badge(s.statusReport)], ['Marking no.', dash(s.markingNo)],
      ['Date', esc(s.date)], ['Time', esc(s.time)], ['Location', dash(s.location)],
      ['Report notes', dash(s.reportNotes)], ['Witness 1', dash(s.witness1)], ['Witness 2', dash(s.witness2)],
      ['Reported by', person(s.reportedBy)], ['Checked by', person(s.checkedBy)], ['Approved by', person(s.approvedBy)]
    ]));
  },
  'status-del'(id) {
    if (!guard('status.delete')) return;
    if (!confirm('Delete this status report?')) return;
    db.statuses = db.statuses.filter(s => s.statusID !== id);
    save();
    postToOracle({ action: 'status-del', statusID: id });
    refresh(); toast('Status report deleted.');
  },

  'species-new'() {
    if (!guard('species.create')) return;
    openForm({
      title: 'Create species',
      fields: [
        { name: 'commonName', label: 'Common name' },
        { name: 'scientificName', label: 'Scientific name' },
        { name: 'speciesType', label: 'Species type', type: 'select', options: SPECIES_TYPES },
        { name: 'isVenomous', label: 'Venomous?', type: 'select', showIf: ['speciesType', 'Reptile'], options: [['no', 'No'], ['yes', 'Yes']] },
        { name: 'dietType', label: 'Diet type', type: 'select', showIf: ['speciesType', 'Mammal'], options: ['Carnivore', 'Herbivore', 'Omnivore'] },
        { name: 'canFly', label: 'Can fly?', type: 'select', showIf: ['speciesType', 'Avian'], options: [['no', 'No'], ['yes', 'Yes']] }
      ],
      onSubmit(d) {
        if (db.species.some(s => s.commonName.toLowerCase() === d.commonName.toLowerCase())) return 'This species already exists.';
        db.species.push({
          speciesID: nextId('SP', db.species, 'speciesID'), commonName: d.commonName, scientificName: d.scientificName,
          speciesType: d.speciesType, isVenomous: d.isVenomous === 'yes', dietType: d.dietType || '', canFly: d.canFly === 'yes'
        });
        save();
        postToOracle({ action: 'species-create', ...d });
        toast('Species added.');
      }
    });
  },

  'don-new'() { donatorForm(); },
  'don-edit'(id) { donatorForm(id); },

  'rep-new'() {
    if (!guard('report.generate')) return;
    const last = db.statuses.map(s => s.date).sort().pop();
    openForm({
      title: 'Generate monthly report', submit: 'Generate',
      values: { month: (last || today()).slice(0, 7) },
      fields: [{ name: 'month', label: 'Month', type: 'month' }],
      onSubmit(d) {
        const entries = db.statuses.filter(x => x.date.startsWith(d.month));
        const report = {
          id: uid(), month: d.month, by: me.fullName, on: today(), animals: db.animals.length, donators: db.donators.length,
          entries: entries.length, counts: Object.fromEntries(STATUSES.map(s => [s, entries.filter(e => e.statusReport === s).length]))
        };
        const i = db.reports.findIndex(r => r.month === d.month);
        if (i >= 0) db.reports[i] = report; else db.reports.push(report);
        save(); toast(`Report for ${d.month} generated.`);
      }
    });
  },
  'rep-view'(id) {
    if (!guard('report.view')) return;
    const r = db.reports.find(x => x.id === id); if (!r) return;
    openInfo(`Monthly report · ${esc(r.month)}`, `<dl class="kv">
      <dt>Animals registered</dt><dd>${r.animals}</dd>
      <dt>Donators</dt><dd>${r.donators}</dd>
      <div class="sep"></div>
      <dt>Status reports this month</dt><dd>${r.entries}</dd>
      ${STATUSES.map(s => `<dt>${s}</dt><dd>${r.counts[s]}</dd>`).join('')}
      <div class="sep"></div>
      <dt>Generated by</dt><dd>${esc(r.by)}</dd>
      <dt>Generated on</dt><dd>${esc(r.on)}</dd></dl>`);
  }
};

function animalForm(id) {
  const edit = !!id;
  if (!guard(edit ? 'animal.update' : 'animal.create')) return;
  if (!db.species.length) { toast('Create a species first.'); return; }
  if (!db.donators.length) { toast('Create a donator first.'); return; }
  openForm({
    title: edit ? 'Update animal data' : 'Create animal data',
    values: edit ? animalBy(id) : { gender: 'Unknown' },
    fields: [
      { name: 'localName', label: 'Local name' },
      { name: 'speciesID', label: 'Species', type: 'select', options: db.species.map(s => [s.speciesID, `${s.commonName} (${s.scientificName})`]) },
      { name: 'gender', label: 'Gender', type: 'select', options: GENDERS },
      { name: 'dateOfBirth', label: 'Date of birth', type: 'date', required: false },
      { name: 'timeOfBirth', label: 'Time of birth', type: 'time', required: false },
      { name: 'microchipNo', label: 'Microchip no.', required: false },
      { name: 'characteristic', label: 'Characteristic', type: 'textarea', required: false },
      { name: 'initialBodyWeight', label: 'Initial body weight (kg)', type: 'number', required: false, attrs: 'min="0" step="any"' },
      { name: 'initialBodyLength', label: 'Initial body length (cm)', type: 'number', required: false, attrs: 'min="0" step="any"' },
      { name: 'cage', label: 'Cage' },
      { name: 'donatorID', label: 'Donator', type: 'select', options: db.donators.map(d => [d.donatorID, `${d.donatorName} (${d.donatorID})`]) }
    ],
    onSubmit(d) {
      d.initialBodyWeight = num(d.initialBodyWeight);
      d.initialBodyLength = num(d.initialBodyLength);
      if (edit) Object.assign(animalBy(id), d);
      else db.animals.push({ animalID: nextId('AN', db.animals, 'animalID'), ...d });
      save();
      postToOracle({ action: 'animal-save', animalID: edit ? id : '', ...d });
      toast(edit ? 'Animal updated.' : 'Animal added.');
    }
  });
}

function statusForm(id) {
  const edit = !!id;
  if (!guard(edit ? 'status.update' : 'status.create')) return;
  if (!db.animals.length) { toast('Create animal data first.'); return; }
  openForm({
    title: edit ? 'Update animal status' : 'Create animal status',
    values: edit ? find(db.statuses, 'statusID', id) : { date: today(), time: nowTime() },
    fields: [
      { name: 'animalID', label: 'Animal', type: 'select', options: db.animals.map(a => [a.animalID, `${a.localName} (${a.animalID})`]) },
      { name: 'statusReport', label: 'Status report', type: 'select', options: STATUSES },
      { name: 'markingNo', label: 'Marking no.', required: false },
      { name: 'date', label: 'Date', type: 'date' },
      { name: 'time', label: 'Time', type: 'time' },
      { name: 'location', label: 'Location' },
      { name: 'reportNotes', label: 'Report notes', type: 'textarea', required: false },
      { name: 'witness1', label: 'Witness 1', required: false },
      { name: 'witness2', label: 'Witness 2', required: false },
      { name: 'checkedBy', label: 'Checked by', type: 'select', required: false, options: userOptions('Not yet checked') },
      { name: 'approvedBy', label: 'Approved by', type: 'select', required: false, options: userOptions('Not yet approved', u => u.role !== 'staff') }
    ],
    onSubmit(d) {
      if (edit) Object.assign(find(db.statuses, 'statusID', id), d);
      else db.statuses.push({ statusID: nextId('ST', db.statuses, 'statusID'), ...d, reportedBy: me.staffID });
      save();
      postToOracle({ action: 'status-save', statusID: edit ? id : '', reportedBy: me.staffID, ...d });
      toast(edit ? 'Status updated.' : 'Status recorded.');
    }
  });
}

function donatorForm(id) {
  const edit = !!id;
  if (!guard(edit ? 'donator.update' : 'donator.create')) return;
  openForm({
    title: edit ? 'Update donator' : 'Create donator',
    values: edit ? donatorBy(id) : {},
    fields: [
      { name: 'donatorName', label: 'Donator name' },
      { name: 'donatorPhoneNo', label: 'Phone number', type: 'tel' },
      { name: 'donateReason', label: 'Donate reason', type: 'textarea' }
    ],
    onSubmit(d) {
      if (edit) Object.assign(donatorBy(id), d);
      else db.donators.push({ donatorID: nextId('DN', db.donators, 'donatorID'), ...d });
      save();
      postToOracle({ action: 'donator-save', donatorID: edit ? id : '', ...d });
      toast(edit ? 'Donator updated.' : 'Donator added.');
    }
  });
}

function initPage() {
  const item = NAV.find(n => n.id === page);
  if (!item || !views[page] || !allowed(item)) { location.replace('index.html'); return; }
  refresh = () => { $('#main').innerHTML = views[page](); chrome(); };
  $('#main').addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (b && acts[b.dataset.act]) acts[b.dataset.act](b.dataset.id);
  });
  refresh();
}

/* =====================================================================
   account.html
   ===================================================================== */
function initAccount() {
  const el = id => document.getElementById(id);
  const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
  el('state').innerHTML = '<option value="">Select state</option>' + STATES.map(s => `<option>${s}</option>`).join('');

  function fill() {
    const a = me.address || {};
    el('staffId').value = me.staffID;
    el('fullName').value = me.fullName;
    el('phone').value = me.phoneNum || '';
    el('email').value = me.email || '';
    el('password').value = me.password;
    el('role').value = cap(me.role);
    el('supervisorId').value = me.supervisorID || '—';
    el('supHint').textContent = uname(me.supervisorID);
    el('dateJoined').value = me.dateJoined || '—';
    el('street').value = a.street || '';
    el('city').value = a.city || '';
    el('state').value = a.state || '';
    el('postcode').value = a.postcode || '';
    el('avatar').textContent = initials(me.fullName);
    el('idName').textContent = me.fullName;
    el('idRole').textContent = me.role;
    el('idStaff').textContent = me.staffID;
    el('sub').textContent = `View and update your account · ${me.staffID}`;
    chrome();
  }
  fill();

  const EDITABLE = ['fullName', 'phone', 'email', 'password', 'street', 'city', 'postcode'];
  function setEditing(on) {
    document.body.classList.toggle('editing', on);
    EDITABLE.forEach(id => { el(id).readOnly = !on; });
    el('state').disabled = !on;
    el('editBtn').hidden = on;
    el('cancelBtn').hidden = !on;
    el('saveBtn').hidden = !on;
    el('pwHint').hidden = !on;
    el('formErr').textContent = '';
    document.querySelectorAll('.invalid').forEach(x => x.classList.remove('invalid'));
    if (on) el('fullName').focus();
  }
  const canEdit = can('account.update');
  el('editBtn').hidden = !canEdit;
  el('editBtn').addEventListener('click', () => setEditing(true));
  el('cancelBtn').addEventListener('click', () => { fill(); setEditing(false); });
  el('togglePw').addEventListener('click', e => {
    const show = el('password').type === 'password';
    el('password').type = show ? 'text' : 'password';
    e.target.textContent = show ? 'Hide' : 'Show';
  });

  el('profileForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!canEdit) return;
    const v = id => el(id).value.trim();
    const emailTaken = db.users.some(u => u.staffID !== me.staffID && u.email.toLowerCase() === v('email').toLowerCase());
    const checks = [
      ['fullName', v('fullName').length >= 2, 'Enter your full name.'],
      ['phone', /^0\d{1,2}-?\d{6,8}$/.test(v('phone')), 'Enter a valid phone number, for example 012-3456789.'],
      ['email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')), 'Enter a valid email address.'],
      ['email', !emailTaken, 'That email is already used by another account.'],
      ['password', el('password').value.length >= 6, 'Password must be at least 6 characters.'],
      ['postcode', v('postcode') === '' || /^\d{5}$/.test(v('postcode')), 'Postcode must be 5 digits.']
    ];
    document.querySelectorAll('.invalid').forEach(x => x.classList.remove('invalid'));
    const bad = checks.find(c => !c[1]);
    if (bad) { el(bad[0]).classList.add('invalid'); el(bad[0]).focus(); el('formErr').textContent = bad[2]; return; }

    Object.assign(me, {
      fullName: v('fullName'), phoneNum: v('phone'), email: v('email'), password: el('password').value,
      address: { street: v('street'), city: v('city'), state: el('state').value, postcode: v('postcode') }
    });
    save();
    postToOracle({
      action: 'profile-update',
      staffID: me.staffID,
      fullName: v('fullName'),
      phoneNum: v('phone'),
      email: v('email'),
      password: el('password').value,
      address: [v('street'), v('city'), el('state').value, v('postcode')].filter(Boolean).join(', ')
    });
    fill(); setEditing(false);
    el('password').type = 'password'; el('togglePw').textContent = 'Show';
    toast('Profile updated.');
  });
}

/* ---------- Boot ---------- */
syncFromOracle();
if (page === 'login') {
  initLogin();
} else {
  localStorage.removeItem(SKEY); // ensures old localStorage login is ignored
  me = userBy(sessionStorage.getItem(SKEY));
  if (!me) { location.replace('login.html'); return; }
  initShell();
  if (page === 'account') initAccount(); else initPage();
}

})();