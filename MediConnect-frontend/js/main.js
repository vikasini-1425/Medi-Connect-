// Shared utilities
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

function toggleTheme() {
  document.body.classList.toggle('theme-light');
}
document.addEventListener('click', (e) => {
  if (e.target.id === 'toggleTheme') toggleTheme();
});

function getLS(key, fallback = []) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; }
}
function setLS(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

// Footer year
document.addEventListener('DOMContentLoaded', () => {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
});

// ----- Index page: top doctors slider -----
document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('topDoctors');
  if (!el) return;
  const docs = getLS('mc_doctors');
  el.innerHTML = docs.map(d => `
    <article class="doc-card">
      <div class="name">${d.name}</div>
      <div class="spec">${d.spec}</div>
      <div class="rating">★ ${d.rating.toFixed(1)}</div>
    </article>
  `).join('');
});

// ----- Patient Dashboard -----
document.addEventListener('DOMContentLoaded', () => {
  if (!location.pathname.endsWith('patient-dashboard.html')) return;

  // sidebar switching
  $$('.menu-item').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.menu-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const pane = btn.dataset.pane;
      $$('.pane').forEach(p => p.classList.remove('visible'));
      $('#pane-' + pane).classList.add('visible');
    });
  });

  // load profile
  $('#patientName').textContent = 'Patient Demo';
  $('#healthPoints').textContent = localStorage.getItem('mc_points') || '0';

  // Specializations
  const specs = [...new Set(getLS('mc_doctors').map(d => d.spec))];
  const specSelect = $('#specSelect');
  specSelect.innerHTML = specs.map(s => `<option value="${s}">${s}</option>`).join('');

  function refreshDoctorOptions(){
    const dsel = $('#doctorSelect');
    const selectedSpec = specSelect.value;
    const docs = getLS('mc_doctors').filter(d => d.spec === selectedSpec);
    dsel.innerHTML = docs.map(d => `<option value="${d.id}">${d.name} (${d.spec})</option>`).join('');
  }
  specSelect.addEventListener('change', refreshDoctorOptions);
  refreshDoctorOptions();

  // Booking
  $('#bookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const doctorId = $('#doctorSelect').value;
    const date = $('#dateInput').value;
    const time = $('#timeInput').value;
    const symptoms = ($('#symptomsInput').value || '').trim().toLowerCase();

    if (!date || !time) return alert('Please select date and time.');

    const appts = getLS('mc_appts');
    const id = 'APT-' + Math.floor(Math.random() * 9000 + 1000);
    appts.push({ id, doctorId, date, time, status: 'Pending', symptoms });
    setLS('mc_appts', appts);

    // Health points bonus
    const hp = parseInt(localStorage.getItem('mc_points') || '0', 10) + 5;
    localStorage.setItem('mc_points', String(hp));
    $('#healthPoints').textContent = hp;

    // Tips box
    const tipsBox = $('#tipsBox');
    tipsBox.innerHTML = '';
    if (symptoms && window.MC_TIPS[symptoms]) {
      tipsBox.innerHTML = '<h3>Care Tips</h3>' + window.MC_TIPS[symptoms].map(t => `<div class="tip">• ${t}</div>`).join('');
    } else if (symptoms) {
      tipsBox.innerHTML = '<div class="tip">No preset tips found. Please follow your doctor’s advice.</div>';
    }

    alert('Appointment requested! ID: ' + id);
    e.target.reset();
    renderAppointments();
  });

  function renderAppointments(){
    const el = $('#apptList');
    const appts = getLS('mc_appts');
    const docs = getLS('mc_doctors');
    if (!appts.length) { el.innerHTML = '<div class="tile">No appointments yet.</div>'; return; }
    el.innerHTML = appts.map(a => {
      const d = docs.find(x => x.id === a.doctorId);
      return `<div class="tile">
        <div><strong>${a.id}</strong> · ${a.date} ${a.time} with ${d ? d.name : 'Doctor'} (${d ? d.spec : ''})</div>
        <div>Status: <strong>${a.status}</strong></div>
        <div class="grid two" style="margin-top:.4rem">
          <button class="btn outline" data-cancel="${a.id}">Cancel</button>
          <button class="btn" data-resched="${a.id}">Reschedule</button>
        </div>
      </div>`;
    }).join('');

    // actions
    el.querySelectorAll('[data-cancel]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-cancel');
      const appts = getLS('mc_appts');
      const idx = appts.findIndex(x => x.id === id);
      if (idx >= 0) {
        appts[idx].status = 'Cancelled';
        setLS('mc_appts', appts);
        renderAppointments();
      }
    }));
    el.querySelectorAll('[data-resched]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-resched');
      const newTime = prompt('Enter new time (HH:MM):');
      if (!newTime) return;
      const appts = getLS('mc_appts');
      const idx = appts.findIndex(x => x.id === id);
      if (idx >= 0) {
        appts[idx].time = newTime;
        appts[idx].status = 'Rescheduled';
        setLS('mc_appts', appts);
        renderAppointments();
      }
    }));
  }
  renderAppointments();

  // Vault
  function renderVault(){
    const el = $('#vaultList');
    const items = getLS('mc_vault');
    if (!items.length) { el.innerHTML = '<div class="tile">No files yet.</div>'; return; }
    el.innerHTML = items.map(v => `
      <article class="tile">
        <div><strong>${v.title}</strong></div>
        <a class="btn outline" href="${v.url}" target="_blank">Open</a>
      </article>
    `).join('');
  }
  $('#vaultForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('#vaultTitle').value;
    const url = $('#vaultUrl').value;
    const items = getLS('mc_vault');
    items.push({ title, url, ts: Date.now() });
    setLS('mc_vault', items);
    e.target.reset();
    renderVault();
  });
  renderVault();

  // Feedback
  const fbDoctor = $('#fbDoctor');
  fbDoctor.innerHTML = getLS('mc_doctors').map(d => `<option value="${d.id}">${d.name}</option>`).join('');
  function renderFeedback(){
    const el = $('#fbList');
    const items = getLS('mc_feedback');
    if (!items.length) { el.innerHTML = '<div class="tile">No feedback yet.</div>'; return; }
    const docs = getLS('mc_doctors');
    el.innerHTML = items.map(f => {
      const d = docs.find(x => x.id === f.doctorId);
      return `<div class="tile"><strong>${d ? d.name : 'Doctor'}</strong>: ★ ${f.rating} — ${f.comment || ''}</div>`;
    }).join('');
  }
  $('#fbForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const doctorId = fbDoctor.value;
    const rating = parseFloat($('#fbRating').value);
    const comment = $('#fbComment').value;
    const list = getLS('mc_feedback');
    list.push({ doctorId, rating, comment });
    setLS('mc_feedback', list);
    e.target.reset();
    renderFeedback();

    // update doctor avg rating (simple)
    const docs = getLS('mc_doctors');
    const i = docs.findIndex(d => d.id === doctorId);
    if (i >= 0) {
      // blend new rating
      docs[i].rating = Math.min(5, (docs[i].rating + rating) / 2);
      setLS('mc_doctors', docs);
    }
  });
  renderFeedback();
});

// ----- Doctor Dashboard -----
document.addEventListener('DOMContentLoaded', () => {
  if (!location.pathname.endsWith('doctor-dashboard.html')) return;

  // menu switching
  $$('.menu-item').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.menu-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const pane = btn.dataset.pane;
      $$('.pane').forEach(p => p.classList.remove('visible'));
      $('#pane-' + pane).classList.add('visible');
    });
  });

  // availability
  function renderAvail(){
    const el = $('#availList');
    const items = getLS('mc_avail');
    if (!items.length) { el.innerHTML = '<div class="tile">No slots yet.</div>'; return; }
    el.innerHTML = items.map(s => `<div class="tile">
      <div>${s.date} · ${s.from}–${s.to}</div>
      <button class="btn outline" data-del="${s.id}">Remove</button>
    </div>`).join('');
    el.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-del');
      const items = getLS('mc_avail');
      setLS('mc_avail', items.filter(x => x.id !== id));
      renderAvail();
    }));
  }
  $('#availForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const date = $('#availDate').value;
    const f = $('#availFrom').value;
    const t = $('#availTo').value;
    const list = getLS('mc_avail');
    list.push({ id: 'AVL-' + Math.floor(Math.random()*9000+1000), date, from: f, to: t });
    setLS('mc_avail', list);
    e.target.reset();
    renderAvail();
  });
  renderAvail();

  // requests (pending appts)
  function renderRequests(){
    const el = $('#reqList');
    const appts = getLS('mc_appts');
    if (!appts.length) { el.innerHTML = '<div class="tile">No requests yet.</div>'; return; }
    const docs = getLS('mc_doctors');
    el.innerHTML = appts.map(a => {
      const d = docs.find(x => x.id === a.doctorId);
      return `<div class="tile">
        <div><strong>${a.id}</strong> — ${a.date} ${a.time} — ${a.symptoms || 'no symptoms'}</div>
        <div>Status: <strong>${a.status}</strong></div>
        <div class="grid two" style="margin-top:.4rem">
          <button class="btn" data-approve="${a.id}">Approve</button>
          <button class="btn outline" data-reject="${a.id}">Reject</button>
        </div>
      </div>`;
    }).join('');

    el.querySelectorAll('[data-approve]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-approve');
      const appts = getLS('mc_appts');
      const idx = appts.findIndex(x => x.id === id);
      if (idx >= 0) { appts[idx].status = 'Approved'; setLS('mc_appts', appts); renderRequests(); }
    }));
    el.querySelectorAll('[data-reject]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-reject');
      const appts = getLS('mc_appts');
      const idx = appts.findIndex(x => x.id === id);
      if (idx >= 0) { appts[idx].status = 'Rejected'; setLS('mc_appts', appts); renderRequests(); }
    }));
  }
  renderRequests();

  // prescriptions
  function renderPresc(){
    const el = $('#prescList');
    const appts = getLS('mc_appts');
    const vault = getLS('mc_vault');
    if (!appts.length) { el.innerHTML = '<div class="tile">No appointments yet.</div>'; return; }
    el.innerHTML = appts.filter(a => a.status === 'Approved').map(a => {
      const p = vault.find(v => v.apptId === a.id);
      return `<div class="tile">
        <div><strong>${a.id}</strong> — ${a.date} ${a.time}</div>
        <div>${p ? `Attached: <a class="btn outline" href="${p.url}" target="_blank">Open</a>` : 'No file attached'}</div>
      </div>`;
    }).join('');
  }
  $('#prescForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const apptId = $('#prescApptId').value.trim();
    const url = $('#prescUrl').value.trim();
    const vault = getLS('mc_vault');
    vault.push({ apptId, title: 'Prescription for ' + apptId, url, ts: Date.now() });
    setLS('mc_vault', vault);
    e.target.reset();
    renderPresc();
    alert('Prescription attached to vault!');
  });
  renderPresc();
});

// ----- Admin Dashboard -----
document.addEventListener('DOMContentLoaded', () => {
  if (!location.pathname.endsWith('admin-dashboard.html')) return;

  // Doctors
  function renderDoctors(){
    const el = $('#docList');
    const docs = getLS('mc_doctors');
    if (!docs.length){ el.innerHTML = '<div class="tile">No doctors yet.</div>'; return; }
    el.innerHTML = docs.map(d => `
      <article class="card glass">
        <div class="name">${d.name}</div>
        <div class="spec">${d.spec}</div>
        <div class="rating">★ ${d.rating.toFixed(1)}</div>
        <button class="btn outline" data-del="${d.id}">Remove</button>
      </article>
    `).join('');

    el.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-del');
      const docs = getLS('mc_doctors');
      setLS('mc_doctors', docs.filter(x => x.id !== id));
      renderDoctors();
    }));
  }
  $('#docForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#docName').value.trim();
    const spec = $('#docSpec').value.trim();
    const rating = Math.max(1, Math.min(5, parseFloat($('#docRating').value)));
    const docs = getLS('mc_doctors');
    docs.push({ id: 'D' + Math.floor(Math.random()*900 + 100), name, spec, rating });
    setLS('mc_doctors', docs);
    e.target.reset();
    renderDoctors();
  });
  renderDoctors();

  // Analytics (appointments by status)
  const ctx = document.getElementById('apptChart');
  if (ctx) {
    const appts = getLS('mc_appts');
    const statusCounts = appts.reduce((acc, a) => (acc[a.status] = (acc[a.status]||0)+1, acc), {});
    const labels = Object.keys(statusCounts);
    const data = Object.values(statusCounts);
    new Chart(ctx, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Appointments', data }] },
      options: { responsive: true, plugins:{ legend:{ display: true } } }
    });
  }
});
