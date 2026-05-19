// ===== YK Life OS - script.js =====

// ===== STATE =====
let state = {
  tasks: [],
  habits: [],
  notes: [],
  currentNoteTab: 'quick',
  currentTaskFilter: 'all',
  activeTaskId: null,
  health: { water: 0, weight: null, weightHistory: [], sleep: 0, workoutDays: {} },
  learning: {},
  finance: { income: 0, expenses: 0, transactions: [] },
  pomodoro: { mode: 'focus', timeLeft: 25*60, running: false, session: 1, completed: 0, totalMinutes: 0 },
  settings: { name: 'يوسف', goal: '', theme: 'dark', notif: false, water: false, sound: true },
  xp: 0,
  habitStreak: 0,
  lastHabitDate: null,
};

const QUOTES = [
  '"النجاح ليس نهاية الفشل، الفشل ليس فاتحاً، الشجاعة للاستمرار هي ما يحسب." — ونستون تشرشل',
  '"لا تنتظر الفرصة المثالية، اصنع الوقت المناسب."',
  '"كل يوم هو فرصة جديدة لتكون أفضل مما كنت أمس."',
  '"العادات الصغيرة تصنع النتائج الكبيرة."',
  '"إنجاز شيء واحد اليوم أفضل من التخطيط لألف شيء غداً."',
];

const LEARNING_TRACKS = [
  { id: 'html', name: 'HTML', icon: '🌐', color: '#f06529', class: 'html', xpPerStep: 20 },
  { id: 'css', name: 'CSS', icon: '🎨', color: '#264de4', class: 'css', xpPerStep: 25 },
  { id: 'js', name: 'JavaScript', icon: '⚡', color: '#f7df1e', class: 'js', xpPerStep: 40 },
  { id: 'react', name: 'React', icon: '⚛️', color: '#61dafb', class: 'react', xpPerStep: 50 },
  { id: 'node', name: 'Node.js', icon: '🟢', color: '#68a063', class: 'node', xpPerStep: 50 },
  { id: 'cyber', name: 'Cyber Security', icon: '🛡️', color: '#ff5f7e', class: 'cyber', xpPerStep: 60 },
];

const XP_LEVELS = [
  { min: 0, name: 'مبتدئ ⭐' },
  { min: 500, name: 'متقدم 🌟' },
  { min: 1500, name: 'محترف 💎' },
  { min: 3000, name: 'خبير 🏆' },
  { min: 6000, name: 'أسطورة 🔥' },
];

let pomoInterval = null;
let quoteIndex = 0;
let quoteInterval = null;

// ===== INIT =====
window.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    startClocks();
    startQuotes();
    renderAll();
    injectPomoDefs();
  }, 2200);
});

function loadFromStorage() {
  const saved = localStorage.getItem('yk_state');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      state = deepMerge(state, parsed);
    } catch(e) {}
  }
  applyTheme(state.settings.theme, false);
  document.getElementById('profileName').value = state.settings.name;
  document.getElementById('profileGoal').value = state.settings.goal || '';
  updateAvatarDisplay();
}

function deepMerge(target, source) {
  const out = Object.assign({}, target);
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      out[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      out[key] = source[key];
    }
  }
  return out;
}

function save() {
  localStorage.setItem('yk_state', JSON.stringify(state));
}

function renderAll() {
  renderTasks();
  renderHabits();
  renderNotes();
  renderHealth();
  renderLearning();
  renderFinance();
  updateHomeStats();
  updateSidebarProgress();
  updateToggleUI();
}

// ===== NAVIGATION =====
function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');
  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('mobile-open');
  document.getElementById('sidebarOverlay')?.classList.remove('show');
  if (page === 'home') updateHomeStats();
  window.scrollTo(0, 0);
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const isMobile = window.innerWidth <= 768;
  if (isMobile) {
    sidebar.classList.toggle('mobile-open');
    let overlay = document.getElementById('sidebarOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'sidebarOverlay';
      overlay.className = 'sidebar-overlay';
      overlay.onclick = () => { sidebar.classList.remove('mobile-open'); overlay.classList.remove('show'); };
      document.body.appendChild(overlay);
    }
    overlay.classList.toggle('show', sidebar.classList.contains('mobile-open'));
  } else {
    sidebar.classList.toggle('collapsed');
    document.getElementById('mainContent').classList.toggle('full');
  }
}

// ===== CLOCKS =====
function startClocks() {
  updateClocks();
  setInterval(updateClocks, 1000);
}

function updateClocks() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const shortTime = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const hour = now.getHours();

  document.getElementById('heroClock').textContent = timeStr;
  document.getElementById('heroDate').textContent = dateStr;
  document.getElementById('topbarClock').textContent = shortTime;

  let greeting = '🌙 مساء الخير';
  if (hour >= 5 && hour < 12) greeting = '☀️ صباح الخير';
  else if (hour >= 12 && hour < 17) greeting = '🌤 مرحباً';
  else if (hour >= 17 && hour < 20) greeting = '🌇 مساء النور';
  document.getElementById('heroGreeting').textContent = greeting;
}

// ===== QUOTES =====
function startQuotes() {
  showQuote(0);
  quoteInterval = setInterval(() => {
    quoteIndex = (quoteIndex + 1) % QUOTES.length;
    showQuote(quoteIndex);
  }, 5000);
}

function showQuote(i) {
  const el = document.getElementById('quoteText');
  el.style.opacity = '0';
  setTimeout(() => {
    el.textContent = QUOTES[i];
    el.style.opacity = '1';
  }, 200);
  document.querySelectorAll('.dot').forEach((d, idx) => d.classList.toggle('active', idx === i));
}

document.querySelectorAll('.dot').forEach(d => {
  d.addEventListener('click', () => {
    const i = parseInt(d.dataset.i);
    quoteIndex = i;
    clearInterval(quoteInterval);
    showQuote(i);
    quoteInterval = setInterval(() => {
      quoteIndex = (quoteIndex + 1) % QUOTES.length;
      showQuote(quoteIndex);
    }, 5000);
  });
});

// ===== TASKS =====
function openTaskModal(id = null) {
  document.getElementById('taskTitle').value = '';
  document.getElementById('taskDesc').value = '';
  document.getElementById('taskCat').value = 'الدراسة';
  document.getElementById('taskPriority').value = 'عالية';
  document.getElementById('editTaskId').value = '';
  document.getElementById('taskModalTitle').textContent = 'إضافة مهمة جديدة';

  if (id) {
    const task = state.tasks.find(t => t.id === id);
    if (task) {
      document.getElementById('taskTitle').value = task.title;
      document.getElementById('taskDesc').value = task.desc || '';
      document.getElementById('taskCat').value = task.cat;
      document.getElementById('taskPriority').value = task.priority;
      document.getElementById('editTaskId').value = id;
      document.getElementById('taskModalTitle').textContent = 'تعديل المهمة';
    }
  }
  openModal('taskModal');
}

function saveTask() {
  const title = document.getElementById('taskTitle').value.trim();
  if (!title) { showNotification('الرجاء إدخال عنوان المهمة', '⚠️'); return; }

  const editId = document.getElementById('editTaskId').value;
  const task = {
    id: editId || Date.now().toString(),
    title,
    desc: document.getElementById('taskDesc').value.trim(),
    cat: document.getElementById('taskCat').value,
    priority: document.getElementById('taskPriority').value,
    done: false,
    createdAt: new Date().toISOString(),
  };

  if (editId) {
    const idx = state.tasks.findIndex(t => t.id === editId);
    if (idx > -1) { task.done = state.tasks[idx].done; state.tasks[idx] = task; }
  } else {
    state.tasks.unshift(task);
  }

  save(); renderTasks(); updateHomeStats(); updateSidebarProgress();
  closeModal('taskModal'); showNotification('تم حفظ المهمة ✅');
}

function deleteTask(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  save(); renderTasks(); updateHomeStats(); updateSidebarProgress();
  showNotification('تم حذف المهمة', '🗑');
}

function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (task) {
    task.done = !task.done;
    if (task.done) { state.xp += 10; showNotification('+10 XP! أحسنت 🎉'); }
    save(); renderTasks(); updateHomeStats(); updateSidebarProgress();
  }
}

function filterTasks(cat, btn) {
  state.currentTaskFilter = cat;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTasks();
}

function renderTasks() {
  const list = document.getElementById('tasksList');
  let tasks = state.tasks;
  if (state.currentTaskFilter !== 'all') tasks = tasks.filter(t => t.cat === state.currentTaskFilter);

  const done = tasks.filter(t => t.done).length;
  const total = tasks.length;
  document.getElementById('taskProgressText').textContent = `${done} / ${total}`;
  document.getElementById('taskProgressBar').style.width = total ? `${(done/total)*100}%` : '0%';

  if (!tasks.length) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-text">لا توجد مهام بعد. أضف مهمتك الأولى!</div></div>`;
    return;
  }

  list.innerHTML = tasks.map(t => `
    <div class="task-item ${t.done ? 'done' : ''}">
      <div class="task-check ${t.done ? 'checked' : ''}" onclick="toggleTask('${t.id}')">
        ${t.done ? '✓' : ''}
      </div>
      <div class="task-info">
        <div class="task-title">${escHtml(t.title)}</div>
        <div class="task-meta">
          <span class="task-badge">${t.cat}</span>
          <span class="task-badge priority-${t.priority}">${t.priority}</span>
          ${t.desc ? `<span class="task-badge">${escHtml(t.desc).substring(0,30)}${t.desc.length > 30 ? '...' : ''}</span>` : ''}
        </div>
      </div>
      <div class="task-actions">
        <button class="task-action-btn" onclick="openTaskModal('${t.id}')" title="تعديل">✏️</button>
        <button class="task-action-btn" onclick="deleteTask('${t.id}')" title="حذف">🗑</button>
      </div>
    </div>
  `).join('');
}

// ===== HABITS =====
function openHabitModal() { openModal('habitModal'); }

function saveHabit() {
  const name = document.getElementById('habitName').value.trim();
  const icon = document.getElementById('habitIcon').value.trim() || '⭐';
  if (!name) { showNotification('أدخل اسم العادة', '⚠️'); return; }

  state.habits.push({ id: Date.now().toString(), name, icon, streak: 0, checked: false, lastChecked: null });
  document.getElementById('habitName').value = '';
  document.getElementById('habitIcon').value = '';
  save(); renderHabits(); closeModal('habitModal'); showNotification('تمت إضافة العادة 🔥');
}

function toggleHabit(id) {
  const habit = state.habits.find(h => h.id === id);
  if (!habit) return;
  const today = todayStr();

  if (habit.checked && habit.lastChecked === today) {
    habit.checked = false;
    habit.streak = Math.max(0, habit.streak - 1);
    habit.lastChecked = null;
  } else {
    habit.checked = true;
    habit.lastChecked = today;
    habit.streak += 1;
    state.xp += 15;
    showNotification(`+15 XP! عادة مكتملة 🔥`);
  }
  save(); renderHabits(); updateHomeStats();
}

function deleteHabit(id) {
  state.habits = state.habits.filter(h => h.id !== id);
  save(); renderHabits();
  showNotification('تم حذف العادة', '🗑');
}

function renderHabits() {
  const today = todayStr();
  // Reset checked if new day
  state.habits.forEach(h => {
    if (h.lastChecked !== today) h.checked = false;
  });

  const total = state.habits.length;
  const done = state.habits.filter(h => h.checked).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const maxStreak = total ? Math.max(...state.habits.map(h => h.streak), 0) : 0;

  document.getElementById('habitStreak').textContent = maxStreak;
  document.getElementById('habitToday').textContent = pct + '%';
  document.getElementById('habitTotal').textContent = total;
  document.getElementById('statStreak').textContent = maxStreak;

  const list = document.getElementById('habitsList');
  if (!state.habits.length) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">🔥</div><div class="empty-text">أضف عاداتك اليومية!</div></div>`;
    return;
  }

  list.innerHTML = state.habits.map(h => `
    <div class="habit-item">
      <div class="habit-emoji">${h.icon}</div>
      <div class="habit-info">
        <div class="habit-name">${escHtml(h.name)}</div>
        <div class="habit-streak">🔥 ${h.streak} يوم متواصل</div>
      </div>
      <button class="habit-check-btn ${h.checked ? 'checked' : ''}" onclick="toggleHabit('${h.id}')">
        ${h.checked ? '✓' : '○'}
      </button>
      <button class="habit-del-btn" onclick="deleteHabit('${h.id}')">🗑</button>
    </div>
  `).join('');

  updateSidebarProgress();
}

// ===== NOTES =====
function switchNoteTab(tab, btn) {
  state.currentNoteTab = tab;
  document.querySelectorAll('.notes-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderNotes();
}

function openNoteModal() {
  document.getElementById('noteTitle').value = '';
  document.getElementById('noteContent').value = '';
  document.getElementById('noteType').value = state.currentNoteTab;
  openModal('noteModal');
}

function saveNote() {
  const title = document.getElementById('noteTitle').value.trim();
  const content = document.getElementById('noteContent').value.trim();
  if (!title && !content) { showNotification('أدخل محتوى الملاحظة', '⚠️'); return; }

  state.notes.unshift({
    id: Date.now().toString(),
    title: title || 'ملاحظة',
    content,
    type: document.getElementById('noteType').value,
    date: new Date().toLocaleDateString('ar-EG'),
  });

  save(); renderNotes(); closeModal('noteModal'); showNotification('تم حفظ الملاحظة 📝');
}

function deleteNote(id) {
  state.notes = state.notes.filter(n => n.id !== id);
  save(); renderNotes();
  showNotification('تم حذف الملاحظة', '🗑');
}

function renderNotes() {
  const grid = document.getElementById('notesGrid');
  const notes = state.notes.filter(n => n.type === state.currentNoteTab);

  if (!notes.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">📝</div><div class="empty-text">لا توجد ملاحظات. أضف ملاحظتك الأولى!</div></div>`;
    return;
  }

  grid.innerHTML = notes.map(n => `
    <div class="note-card">
      <button class="note-del" onclick="deleteNote('${n.id}')">✕</button>
      <div class="note-title">${escHtml(n.title)}</div>
      <div class="note-content">${escHtml(n.content)}</div>
      <div class="note-date">📅 ${n.date}</div>
    </div>
  `).join('');
}

// ===== POMODORO =====
const POMO_MODES = { focus: 25*60, short: 5*60, long: 15*60 };
const POMO_LABELS = { focus: 'تركيز', short: 'استراحة', long: 'استراحة طويلة' };

function setPomoMode(mode, btn) {
  if (state.pomodoro.running) return;
  state.pomodoro.mode = mode;
  state.pomodoro.timeLeft = POMO_MODES[mode];
  document.querySelectorAll('.pomo-mode').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('pomoLabel').textContent = POMO_LABELS[mode];
  updatePomoDisplay();
}

function pomoStart() {
  if (state.pomodoro.running) {
    clearInterval(pomoInterval);
    state.pomodoro.running = false;
    document.getElementById('pomoStartBtn').textContent = '▶ استئناف';
  } else {
    state.pomodoro.running = true;
    document.getElementById('pomoStartBtn').textContent = '⏸ إيقاف مؤقت';
    pomoInterval = setInterval(() => {
      state.pomodoro.timeLeft--;
      updatePomoDisplay();
      if (state.pomodoro.timeLeft <= 0) {
        clearInterval(pomoInterval);
        state.pomodoro.running = false;
        pomoComplete();
      }
    }, 1000);
  }
}

function pomoReset() {
  clearInterval(pomoInterval);
  state.pomodoro.running = false;
  state.pomodoro.timeLeft = POMO_MODES[state.pomodoro.mode];
  document.getElementById('pomoStartBtn').textContent = '▶ ابدأ';
  updatePomoDisplay();
}

function pomoComplete() {
  if (state.pomodoro.mode === 'focus') {
    state.pomodoro.completed++;
    state.pomodoro.totalMinutes += 25;
    state.xp += 30;
    showNotification('🎉 جلسة مكتملة! +30 XP');
  }
  document.getElementById('pomoStartBtn').textContent = '▶ ابدأ';
  state.pomodoro.timeLeft = POMO_MODES[state.pomodoro.mode];
  document.getElementById('pomoCount').textContent = state.pomodoro.completed;
  document.getElementById('pomoMinutes').textContent = state.pomodoro.totalMinutes;
  updatePomoDisplay();
  save();
}

function updatePomoDisplay() {
  const t = state.pomodoro.timeLeft;
  const mins = String(Math.floor(t / 60)).padStart(2, '0');
  const secs = String(t % 60).padStart(2, '0');
  document.getElementById('pomoTime').textContent = `${mins}:${secs}`;

  // Update circle
  const total = POMO_MODES[state.pomodoro.mode];
  const fraction = t / total;
  const circumference = 628;
  const offset = circumference * (1 - fraction);
  document.getElementById('pomoCircle').style.strokeDashoffset = offset;
  document.getElementById('pomoSession').textContent = `الجلسة ${state.pomodoro.session}`;
  document.getElementById('pomoCount').textContent = state.pomodoro.completed;
  document.getElementById('pomoMinutes').textContent = state.pomodoro.totalMinutes;
}

function injectPomoDefs() {
  const svg = document.querySelector('.pomo-svg');
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  defs.innerHTML = `
    <linearGradient id="pomoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#4f7fff"/>
      <stop offset="100%" style="stop-color:#7c5fff"/>
    </linearGradient>`;
  svg.insertBefore(defs, svg.firstChild);
  document.getElementById('pomoCircle').setAttribute('stroke', 'url(#pomoGrad)');
  updatePomoDisplay();
}

// ===== HEALTH =====
function addWater() {
  if (state.health.water < 12) {
    state.health.water++;
    save(); renderHealth();
    updateHomeStats();
  }
}

function removeWater() {
  if (state.health.water > 0) {
    state.health.water--;
    save(); renderHealth();
    updateHomeStats();
  }
}

function saveWeight() {
  const val = parseFloat(document.getElementById('weightInput').value);
  if (isNaN(val) || val <= 0) return;
  state.health.weight = val;
  state.health.weightHistory = state.health.weightHistory || [];
  state.health.weightHistory.unshift({ val, date: new Date().toLocaleDateString('ar-EG') });
  if (state.health.weightHistory.length > 5) state.health.weightHistory = state.health.weightHistory.slice(0, 5);
  document.getElementById('weightInput').value = '';
  save(); renderHealth(); showNotification('تم حفظ الوزن ⚖️');
}

function saveSleep() {
  const val = parseFloat(document.getElementById('sleepInput').value);
  if (isNaN(val)) return;
  state.health.sleep = Math.min(12, Math.max(0, val));
  document.getElementById('sleepInput').value = '';
  save(); renderHealth(); showNotification('تم حفظ النوم 😴');
}

function toggleWorkout(btn) {
  const day = btn.closest('.workout-day');
  day.classList.toggle('done');
  btn.textContent = day.classList.contains('done') ? '✓' : '○';
  const dayName = day.dataset.day;
  state.health.workoutDays = state.health.workoutDays || {};
  state.health.workoutDays[dayName] = day.classList.contains('done');
  save(); renderHealthProgress();
}

function renderHealth() {
  // Water
  const cups = state.health.water;
  const waterPct = Math.min(100, (cups / 8) * 100);
  document.getElementById('waterFill').style.height = waterPct + '%';
  document.getElementById('waterCups').textContent = cups;
  document.getElementById('waterVal').textContent = `${cups} / 8`;

  // Weight
  document.getElementById('weightVal').textContent = state.health.weight ? state.health.weight.toFixed(1) : '--';
  const wh = state.health.weightHistory || [];
  document.getElementById('weightHistory').innerHTML = wh.length ?
    wh.slice(0, 3).map(w => `<div style="font-size:12px;color:var(--text2);margin-top:4px">📅 ${w.date}: ${w.val} كغ</div>`).join('') : '';

  // Workout days
  const workoutDays = state.health.workoutDays || {};
  document.querySelectorAll('.workout-day').forEach(d => {
    const dayName = d.dataset.day;
    if (workoutDays[dayName]) {
      d.classList.add('done');
      d.querySelector('.wd-check').textContent = '✓';
    }
  });

  renderHealthProgress();
  document.getElementById('statWater').textContent = cups;
}

function renderHealthProgress() {
  const waterPct = Math.min(100, (state.health.water / 8) * 100);
  const workoutDays = Object.values(state.health.workoutDays || {}).filter(Boolean).length;
  const workoutPct = Math.min(100, (workoutDays / 5) * 100);
  const sleepPct = Math.min(100, (state.health.sleep / 8) * 100);

  document.getElementById('hpWater').style.width = waterPct + '%';
  document.getElementById('hpWaterPct').textContent = Math.round(waterPct) + '%';
  document.getElementById('hpWorkout').style.width = workoutPct + '%';
  document.getElementById('hpWorkoutPct').textContent = Math.round(workoutPct) + '%';
  document.getElementById('hpSleep').style.width = sleepPct + '%';
  document.getElementById('hpSleepPct').textContent = Math.round(sleepPct) + '%';
}

// ===== LEARNING =====
function renderLearning() {
  const grid = document.getElementById('learningGrid');
  grid.innerHTML = LEARNING_TRACKS.map(track => {
    const prog = state.learning[track.id] || 0;
    const pct = Math.min(100, prog);
    let level = 'مبتدئ';
    if (pct >= 75) level = 'متقدم';
    else if (pct >= 40) level = 'متوسط';

    return `
      <div class="learn-card ${track.class}">
        <div class="learn-card-header">
          <div class="learn-icon">${track.icon}</div>
          <div>
            <div class="learn-name">${track.name}</div>
            <div class="learn-level">${level} · ${pct}%</div>
          </div>
        </div>
        <div class="learn-progress-wrap">
          <div class="learn-progress-info">
            <span>التقدم</span>
            <span>${pct}%</span>
          </div>
          <div class="learn-bar">
            <div class="learn-fill" style="width:${pct}%;background:linear-gradient(90deg,${track.color}cc,${track.color})"></div>
          </div>
        </div>
        <div class="learn-btns">
          <button class="learn-btn learn-btn-add" onclick="addLearningProgress('${track.id}')">+10% تقدم</button>
          <button class="learn-btn learn-btn-rm" onclick="removeLearningProgress('${track.id}')">-10%</button>
        </div>
        <span class="learn-xp-badge">+${track.xpPerStep} XP لكل 10%</span>
      </div>
    `;
  }).join('');

  updateXPDisplay();
}

function addLearningProgress(id) {
  const track = LEARNING_TRACKS.find(t => t.id === id);
  if (!track) return;
  const current = state.learning[id] || 0;
  if (current >= 100) { showNotification('تم الإكمال بالفعل! 🎓'); return; }
  state.learning[id] = Math.min(100, current + 10);
  state.xp += track.xpPerStep;
  showNotification(`+${track.xpPerStep} XP! ${track.name} 📈`);
  save(); renderLearning(); updateHomeStats();
}

function removeLearningProgress(id) {
  const current = state.learning[id] || 0;
  if (current <= 0) return;
  state.learning[id] = Math.max(0, current - 10);
  save(); renderLearning();
}

function updateXPDisplay() {
  const xp = state.xp;
  let level = XP_LEVELS[0];
  let nextLevel = XP_LEVELS[1];
  for (let i = XP_LEVELS.length - 1; i >= 0; i--) {
    if (xp >= XP_LEVELS[i].min) { level = XP_LEVELS[i]; nextLevel = XP_LEVELS[i+1]; break; }
  }
  const nextMin = nextLevel ? nextLevel.min : level.min + 500;
  const pct = nextLevel ? Math.min(100, ((xp - level.min) / (nextMin - level.min)) * 100) : 100;

  document.getElementById('xpLevel').textContent = level.name;
  document.getElementById('xpTotal').textContent = `${xp} XP`;
  document.getElementById('xpFill').style.width = pct + '%';
  document.getElementById('xpNext').textContent = nextLevel ? `${xp} / ${nextMin} XP للمستوى التالي` : 'المستوى الأقصى 🏆';
  document.getElementById('statXP').textContent = xp;
}

// ===== FINANCE =====
function addIncome() {
  const amount = parseFloat(document.getElementById('incomeInput').value);
  const desc = document.getElementById('incomeDesc').value.trim() || 'دخل';
  if (isNaN(amount) || amount <= 0) { showNotification('أدخل مبلغاً صحيحاً', '⚠️'); return; }

  state.finance.income += amount;
  state.finance.transactions.unshift({
    id: Date.now().toString(), type: 'income', amount, desc,
    cat: 'دخل', date: new Date().toLocaleDateString('ar-EG'),
  });
  document.getElementById('incomeInput').value = '';
  document.getElementById('incomeDesc').value = '';
  save(); renderFinance(); showNotification(`+${amount} تم إضافته 💵`);
}

function addExpense() {
  const amount = parseFloat(document.getElementById('expenseInput').value);
  const desc = document.getElementById('expenseDesc').value.trim() || 'مصروف';
  const cat = document.getElementById('expenseCat').value;
  if (isNaN(amount) || amount <= 0) { showNotification('أدخل مبلغاً صحيحاً', '⚠️'); return; }

  state.finance.expenses += amount;
  state.finance.transactions.unshift({
    id: Date.now().toString(), type: 'expense', amount, desc, cat,
    date: new Date().toLocaleDateString('ar-EG'),
  });
  document.getElementById('expenseInput').value = '';
  document.getElementById('expenseDesc').value = '';
  save(); renderFinance(); showNotification(`-${amount} تم تسجيله 💸`);
}

function deleteTransaction(id) {
  const tr = state.finance.transactions.find(t => t.id === id);
  if (!tr) return;
  if (tr.type === 'income') state.finance.income = Math.max(0, state.finance.income - tr.amount);
  else state.finance.expenses = Math.max(0, state.finance.expenses - tr.amount);
  state.finance.transactions = state.finance.transactions.filter(t => t.id !== id);
  save(); renderFinance();
}

function renderFinance() {
  const income = state.finance.income || 0;
  const expenses = state.finance.expenses || 0;
  const savings = Math.max(0, income - expenses);

  document.getElementById('finIncome').textContent = income.toLocaleString('ar-EG') + ' ج';
  document.getElementById('finExpenses').textContent = expenses.toLocaleString('ar-EG') + ' ج';
  document.getElementById('finSavings').textContent = savings.toLocaleString('ar-EG') + ' ج';

  const savingsPct = income > 0 ? Math.min(100, Math.round((savings / income) * 100)) : 0;
  document.getElementById('savingsPct').textContent = savingsPct + '%';
  document.getElementById('savingsBar').style.width = savingsPct + '%';

  const list = document.getElementById('transactionsList');
  if (!state.finance.transactions.length) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">💰</div><div class="empty-text">لا توجد معاملات بعد</div></div>`;
    return;
  }

  list.innerHTML = state.finance.transactions.slice(0, 20).map(t => `
    <div class="transaction-item">
      <div class="tr-info">
        <div class="tr-desc">${escHtml(t.desc)}</div>
        <div class="tr-cat">📂 ${t.cat} · ${t.date}</div>
      </div>
      <div style="display:flex;align-items:center;gap:10px">
        <div class="tr-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString('ar-EG')} ج</div>
        <button class="tr-del" onclick="deleteTransaction('${t.id}')">🗑</button>
      </div>
    </div>
  `).join('');
}

// ===== SETTINGS =====
function saveProfile() {
  state.settings.name = document.getElementById('profileName').value.trim() || 'يوسف';
  state.settings.goal = document.getElementById('profileGoal').value.trim();
  updateAvatarDisplay();
  save(); showNotification('تم حفظ الملف الشخصي 👤');
}

function updateAvatarDisplay() {
  const initials = state.settings.name.substring(0, 2);
  ['sidebarAvatar', 'topbarAvatar', 'settingsAvatar'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = initials;
  });
  document.getElementById('sidebarName').textContent = state.settings.name;
  document.getElementById('heroName').textContent = state.settings.name;
}

function applyTheme(theme, notify = true) {
  document.body.className = `${theme}-theme`;
  state.settings.theme = theme;
  document.querySelectorAll('.theme-opt').forEach(o => o.classList.toggle('selected', o.dataset.theme === theme));
  const themeBtn = document.querySelector('.theme-btn');
  if (themeBtn) themeBtn.textContent = theme === 'light' ? '🌙' : '☀️';
  if (notify) { save(); showNotification('تم تغيير الثيم 🎨'); }
}

function toggleTheme() {
  const themes = ['dark', 'light', 'purple'];
  const cur = themes.indexOf(state.settings.theme);
  applyTheme(themes[(cur + 1) % themes.length]);
}

function toggleSetting(key) {
  state.settings[key] = !state.settings[key];
  updateToggleUI();
  save();
}

function updateToggleUI() {
  const toggles = { notif: 'notifToggle', water: 'waterToggle', sound: 'soundToggle' };
  Object.entries(toggles).forEach(([key, id]) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', !!state.settings[key]);
  });
}

function clearAllData() {
  if (!confirm('هل أنت متأكد؟ سيتم مسح كل البيانات!')) return;
  localStorage.removeItem('yk_state');
  location.reload();
}

// ===== HOME STATS =====
function updateHomeStats() {
  const todayTasks = state.tasks.filter(t => t.done).length;
  document.getElementById('statTasks').textContent = todayTasks;
  document.getElementById('statWater').textContent = state.health.water || 0;
  document.getElementById('statXP').textContent = state.xp || 0;
  const maxStreak = state.habits.length ? Math.max(...state.habits.map(h => h.streak), 0) : 0;
  document.getElementById('statStreak').textContent = maxStreak;
  updateXPDisplay();
}

function updateSidebarProgress() {
  const tasks = state.tasks;
  const done = tasks.filter(t => t.done).length;
  const total = tasks.length;
  const habits = state.habits;
  const habitsDone = habits.filter(h => h.checked).length;
  const habitsTotal = habits.length;

  const allDone = done + habitsDone;
  const allTotal = total + habitsTotal;
  const pct = allTotal ? Math.round((allDone / allTotal) * 100) : 0;
  document.getElementById('sidebarProgress').style.width = pct + '%';
}

// ===== MODALS =====
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ===== NOTIFICATION =====
let notifTimeout = null;
function showNotification(text, icon = '✓') {
  const notif = document.getElementById('notification');
  document.getElementById('notif-text').textContent = text;
  notif.querySelector('.notif-icon').textContent = icon;
  notif.classList.remove('hidden');
  clearTimeout(notifTimeout);
  notifTimeout = setTimeout(() => notif.classList.add('hidden'), 2800);
}

// ===== HELPERS =====
function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ===== SEARCH =====
document.getElementById('searchInput').addEventListener('input', function () {
  const q = this.value.trim().toLowerCase();
  if (!q) return;

  // Simple search: navigate to tasks and highlight
  navigate('tasks');
  const tasks = state.tasks.filter(t =>
    t.title.toLowerCase().includes(q) || (t.desc && t.desc.toLowerCase().includes(q))
  );

  const list = document.getElementById('tasksList');
  if (!tasks.length) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-text">لا توجد نتائج لـ "${q}"</div></div>`;
  } else {
    list.innerHTML = tasks.map(t => `
      <div class="task-item ${t.done ? 'done' : ''}">
        <div class="task-check ${t.done ? 'checked' : ''}" onclick="toggleTask('${t.id}')">${t.done ? '✓' : ''}</div>
        <div class="task-info">
          <div class="task-title">${escHtml(t.title)}</div>
          <div class="task-meta">
            <span class="task-badge">${t.cat}</span>
            <span class="task-badge priority-${t.priority}">${t.priority}</span>
          </div>
        </div>
        <div class="task-actions">
          <button class="task-action-btn" onclick="openTaskModal('${t.id}')">✏️</button>
          <button class="task-action-btn" onclick="deleteTask('${t.id}')">🗑</button>
        </div>
      </div>
    `).join('');
  }
});

document.getElementById('searchInput').addEventListener('keydown', function(e) {
  if (e.key === 'Escape') { this.value = ''; renderTasks(); }
});

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.key === 'h') navigate('home');
  if (e.key === 't') navigate('tasks');
  if (e.key === 'f') navigate('focus');
  if (e.key === 'n') navigate('notes');
  if (e.key === ' ' && document.getElementById('page-focus').classList.contains('active')) {
    e.preventDefault(); pomoStart();
  }
});

// ===== MOBILE SIDEBAR OVERLAY =====
document.getElementById('sidebar').addEventListener('click', (e) => {
  if (window.innerWidth <= 768) {
    // keep open when clicking inside
  }
});
