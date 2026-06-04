// ════════════════════════════════════════════════════════════════
//  Learn-template core app
//  ----------------------------------------------------------------
//  Handles: sidebar nav, routing (hash-based), progress tracking,
//  Firebase auth + cloud sync, copy buttons.
//
//  No course-specific code lives here. All content goes in
//  curriculum.js. Branding lives in index.html.
// ════════════════════════════════════════════════════════════════

// ── Progress state ──────────────────────────────────────────────────
const STORAGE_KEY = 'lt_done';
let completed = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
let currentLessonId = null;

// Firebase state (populated by bootAuth if FIREBASE_ENABLED)
let firebaseApp = null;
let auth = null;
let db = null;
let currentUser = null;
let cloudSyncing = false;

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
  syncToCloud();
}

async function syncToCloud() {
  if (!currentUser || !db) return;
  try {
    cloudSyncing = true;
    renderAuthUI();
    await db.collection('users').doc(currentUser.uid).set({
      completed: [...completed],
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  } catch (e) {
    console.warn('Cloud sync failed:', e.message);
  } finally {
    cloudSyncing = false;
    renderAuthUI();
  }
}

// ── Flat lesson index ──────────────────────────────────────────────
const allLessons = curriculum.flatMap(m =>
  m.lessons.map(l => ({ ...l, moduleId: m.id, moduleTitle: m.title }))
);
function lessonIndex(id) { return allLessons.findIndex(l => l.id === id); }

// ── Sidebar ─────────────────────────────────────────────────────────
function renderNav(activeId) {
  const nav = document.getElementById('moduleList');
  nav.innerHTML = '';

  const home = document.createElement('a');
  home.className = 'lesson-link' + (!activeId ? ' active' : '');
  home.innerHTML = `<span class="check">⊞</span> Home`;
  home.onclick = () => navigate(null);
  nav.appendChild(home);

  curriculum.forEach(mod => {
    const header = document.createElement('div');
    header.className = 'mod-header';
    header.innerHTML = `<span class="mod-icon">${mod.icon}</span>${mod.title}<span class="mod-toggle">▾</span>`;
    nav.appendChild(header);

    const group = document.createElement('div');
    group.className = 'mod-lessons';

    mod.lessons.forEach(l => {
      const link = document.createElement('div');
      link.className = 'lesson-link' + (l.id === activeId ? ' active' : '') + (completed.has(l.id) ? ' done' : '');
      link.innerHTML = `<span class="check">${completed.has(l.id) ? '✓' : '○'}</span> ${l.title}`;
      link.onclick = () => navigate(l.id);
      group.appendChild(link);
    });

    nav.appendChild(group);
    header.onclick = () => { header.classList.toggle('collapsed'); group.classList.toggle('collapsed'); };
  });

  updateProgress();
}

function updateProgress() {
  const total = allLessons.length;
  const done = allLessons.filter(l => completed.has(l.id)).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressLabel').textContent = `${pct}% complete (${done}/${total})`;
}

// ── Hash-based routing ──────────────────────────────────────────────
function navigate(id) {
  currentLessonId = id;
  const targetHash = id ? '#' + id : '#';
  if (window.location.hash !== targetHash) {
    window.location.hash = targetHash;
    return;
  }
  renderRoute(id);
}

function renderRoute(id) {
  currentLessonId = id;
  renderNav(id);
  renderAuthUI();
  const el = document.getElementById('lesson');
  if (!id) { renderHome(el); document.getElementById('main').scrollTo(0, 0); return; }
  const lesson = allLessons.find(l => l.id === id);
  if (!lesson) { renderHome(el); return; }
  renderLesson(el, lesson);
  document.getElementById('main').scrollTo(0, 0);
}

window.addEventListener('hashchange', () => {
  const id = window.location.hash.slice(1) || null;
  renderRoute(id);
});

// ── Home screen ─────────────────────────────────────────────────────
function renderHome(el) {
  const total = allLessons.length;
  const done = allLessons.filter(l => completed.has(l.id)).length;

  let nextId = null;
  for (const l of allLessons) { if (!completed.has(l.id)) { nextId = l.id; break; } }

  const ctaLabel = done === 0 ? '▶ Start Learning' : '▶ Continue where you left off';
  const ctaHtml = nextId
    ? `<button class="cta-btn" onclick="navigate('${nextId}')">${ctaLabel}</button>`
    : `<div class="course-complete">🎉 Course complete! Nice work.</div>`;

  el.innerHTML = `
    <div class="home-hero">
      <h1>${COURSE.title}</h1>
      <p>${COURSE.subtitle}</p>
      <div class="home-stats">
        <div class="stat"><div class="stat-n">${total}</div><div class="stat-label">Lessons</div></div>
        <div class="stat"><div class="stat-n">${curriculum.length}</div><div class="stat-label">Modules</div></div>
        <div class="stat"><div class="stat-n">${done}</div><div class="stat-label">Completed</div></div>
      </div>
      ${ctaHtml}
    </div>
    <div class="modules-grid">
      ${curriculum.map(m => {
        const mdone = m.lessons.filter(l => completed.has(l.id)).length;
        return `<div class="module-card ${m.id}" onclick="navigate('${m.lessons[0]?.id}')">
          <div class="card-icon">${m.icon}</div>
          <h3>${m.title}</h3>
          <p>${m.description || ''}</p>
          <div class="card-count">${mdone}/${m.lessons.length} lessons complete</div>
        </div>`;
      }).join('')}
    </div>`;
}

// ── Lesson screen ───────────────────────────────────────────────────
function renderLesson(el, lesson) {
  const idx = lessonIndex(lesson.id);
  const prev = idx > 0 ? allLessons[idx - 1] : null;
  const next = idx < allLessons.length - 1 ? allLessons[idx + 1] : null;
  const isDone = completed.has(lesson.id);

  el.innerHTML = `
    <div class="lesson-header">
      <div class="lesson-breadcrumb">${lesson.moduleTitle} › <span>${lesson.title}</span></div>
      <h1>${lesson.title}</h1>
    </div>
    <div class="lesson-body">${lesson.content}</div>
    <div class="lesson-nav">
      <button class="nav-btn" onclick="${prev ? `navigate('${prev.id}')` : ''}" ${!prev ? 'disabled' : ''}>
        ${prev ? '← ' + escHtml(prev.title) : '← Previous'}
      </button>
      <button class="complete-btn${isDone ? ' done' : ''}" id="completeBtn" onclick="toggleComplete('${lesson.id}')">
        ${isDone ? '✓ Completed' : 'Mark Complete'}
      </button>
      <button class="nav-btn primary" onclick="${next ? `navigate('${next.id}')` : "navigate(null)"}">
        ${next ? escHtml(next.title) + ' →' : 'Finish Course →'}
      </button>
    </div>`;

  hljs.highlightAll();
  attachCopyButtons();
}

function toggleComplete(id) {
  if (completed.has(id)) { completed.delete(id); } else { completed.add(id); }
  save();
  navigate(id);
}

// ── Copy buttons on code blocks ─────────────────────────────────────
function attachCopyButtons() {
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const code = btn.dataset.code || '';
      try {
        await navigator.clipboard.writeText(code);
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) {}
        document.body.removeChild(ta);
      }
      btn.classList.add('copied');
      const orig = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(() => { btn.classList.remove('copied'); btn.textContent = orig; }, 1500);
    });
  });
}

// ── Utilities ───────────────────────────────────────────────────────
function escHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function showToast(msg, kind = '') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast visible' + (kind ? ' ' + kind : '');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => { t.className = 'toast'; }, 2400);
}

// ── Firebase Auth + Cloud Sync ──────────────────────────────────────
function renderAuthUI() {
  const box = document.getElementById('authBox');
  if (!box) return;

  if (typeof FIREBASE_ENABLED === 'undefined' || !FIREBASE_ENABLED) {
    box.innerHTML = `<div class="auth-disabled">📁 Progress saved in this browser</div>`;
    return;
  }

  if (!currentUser) {
    box.innerHTML = `
      <button class="auth-signin-btn" id="signInBtn">
        <span class="g-icon"></span>
        <span>Sign in with Google</span>
      </button>
      <div class="auth-hint">Sync progress across devices</div>`;
    const btn = document.getElementById('signInBtn');
    if (btn) btn.onclick = signIn;
    return;
  }

  const name = (currentUser.displayName || '').split(' ')[0] || currentUser.email?.split('@')[0] || 'You';
  const photo = currentUser.photoURL || '';
  const statusClass = cloudSyncing ? 'syncing' : 'synced';
  const statusText = cloudSyncing ? 'Syncing…' : 'Synced';

  box.innerHTML = `
    <div class="auth-user">
      ${photo
        ? `<img class="auth-avatar" src="${escHtml(photo)}" alt="" referrerpolicy="no-referrer">`
        : `<div class="auth-avatar-fallback">${escHtml(name[0].toUpperCase())}</div>`}
      <div class="auth-user-info">
        <div class="auth-user-name">${escHtml(name)}</div>
        <div class="auth-user-status ${statusClass}">${escHtml(statusText)}</div>
      </div>
      <button class="auth-signout-btn" id="signOutBtn" title="Sign out">⏻</button>
    </div>`;
  const btn = document.getElementById('signOutBtn');
  if (btn) btn.onclick = signOut;
}

function bootAuth() {
  renderAuthUI();
  if (typeof FIREBASE_ENABLED === 'undefined' || !FIREBASE_ENABLED) return;

  try {
    firebaseApp = firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();

    auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(e => {
      console.warn('Auth persistence failed:', e.message);
    });

    auth.getRedirectResult()
      .then(result => {
        if (result && result.user) {
          showToast(`Welcome, ${result.user.displayName?.split(' ')[0] || 'friend'}`, 'success');
        }
      })
      .catch(err => {
        console.warn('Sign-in redirect error:', err);
        if (err && err.message) showToast('Sign-in failed: ' + err.message, 'error');
      });

    auth.onAuthStateChanged(user => {
      currentUser = user;
      renderAuthUI();
      if (user) mergeFromCloud(user);
    });
  } catch (e) {
    console.warn('Firebase init failed (offline-only mode):', e);
    renderAuthUI();
  }
}

async function mergeFromCloud(user) {
  if (!db) return;
  cloudSyncing = true;
  renderAuthUI();
  try {
    const docRef = db.collection('users').doc(user.uid);
    const doc = await docRef.get();
    const cloud = doc.exists ? (doc.data().completed || []) : [];

    const merged = new Set([...completed, ...cloud]);
    const grew = merged.size > completed.size;
    completed = merged;
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));

    await docRef.set({
      completed: [...completed],
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      email: user.email || null,
      displayName: user.displayName || null
    }, { merge: true });

    cloudSyncing = false;
    renderAuthUI();
    renderNav(currentLessonId);
    updateProgress();

    if (grew) showToast('Progress synced from cloud', 'success');
  } catch (e) {
    console.warn('Cloud merge failed:', e.message);
    cloudSyncing = false;
    renderAuthUI();
    if (e.code === 'failed-precondition' || e.code === 'unavailable') {
      showToast('Firestore not enabled — see SETUP.md', 'error');
    }
  }
}

function signIn() {
  if (!auth) return;
  const provider = new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  auth.signInWithRedirect(provider).catch(err => {
    console.warn('signInWithRedirect failed:', err);
    showToast('Sign-in failed', 'error');
  });
}

function signOut() {
  if (!auth) return;
  auth.signOut().then(() => showToast('Signed out', ''));
}

// ── Boot ────────────────────────────────────────────────────────────
const initialId = window.location.hash.slice(1) || null;
renderRoute(initialId);
bootAuth();
