'use strict';

// ============ Константы ============
const CATEGORIES = [
  { id: 'food',        label: 'Еда',                  icon: '🍜' },
  { id: 'shopping',    label: 'Шоппинг',              icon: '🛍' },
  { id: 'attractions', label: 'Достопримечательности', icon: '⛩' },
  { id: 'transport',   label: 'Транспорт',            icon: '🚆' }
];
const CAT_BY_ID = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

const STORAGE = {
  settings: 'trip.settings',
  expenses: 'trip.expenses',
  memo: 'trip.memo',
  docs: 'trip.docs'
};

const DEFAULT_MEMO = [
  {
    id: 'm-greetings',
    icon: '👋',
    title: 'Базовые приветствия',
    content: `Привет — Konnichiwa (こんにちは)
Доброе утро — Ohayou gozaimasu (おはようございます)
Добрый вечер — Konbanwa (こんばんは)
До свидания — Sayounara (さようなら)
Пока (неформально) — Ja ne (じゃあね)
Спасибо — Arigatou gozaimasu (ありがとうございます)
Пожалуйста / прошу — Onegaishimasu (お願いします)
Извините / простите — Sumimasen (すみません)
Да — Hai (はい)
Нет — Iie (いいえ)`
  },
  {
    id: 'm-useful',
    icon: '💬',
    title: 'Полезные фразы',
    content: `Я не понимаю — Wakarimasen (わかりません)
Вы говорите по-английски? — Eigo o hanasemasu ka? (英語を話せますか？)
Сколько стоит? — Ikura desu ka? (いくらですか？)
Где туалет? — Toire wa doko desu ka? (トイレはどこですか？)
Помогите! — Tasukete! (助けて！)
Это очень вкусно — Totemo oishii desu (とても美味しいです)
Счёт, пожалуйста — O-kaikei onegaishimasu (お会計お願いします)
Можно меню? — Menyu o kudasai (メニューをください)`
  },
  {
    id: 'm-state',
    icon: '🗾',
    title: 'О Японии',
    content: `Столица: Токио
Население: ~125 млн
Валюта: японская иена (¥, JPY)
Часовой пояс: UTC+9 (на 3 часа впереди Алматы)
Розетки: тип A/B (как в США), 100 В, 50/60 Гц — нужен переходник
Государственный язык: японский

Император: Нарухито (徳仁) — взошёл на престол 1 мая 2019 года, эра Рэйва (令和).
Премьер-министр: меняется — проверь перед поездкой.`
  },
  {
    id: 'm-etiquette',
    icon: '🙇',
    title: 'Этикет',
    content: `Поклон при встрече — лёгкий кивок достаточен для туристов
Снимай обувь при входе в дом, рёкан, некоторые рестораны и храмы
Не давай чаевые — это считается оскорблением
Не говори громко в транспорте, не звони по телефону в поезде
Не втыкай палочки вертикально в рис — это похоронный обряд
Не передавай еду палочками из палочек в палочки — тоже похоронное
Сморкаться публично — невежливо, отойди в туалет
Мусорки на улицах редкие — носи мусор с собой`
  },
  {
    id: 'm-money',
    icon: '💴',
    title: 'Деньги и оплата',
    content: `Япония до сих пор любит наличные — особенно в маленьких заведениях, храмах, рынках
Карты Visa/Mastercard принимают в крупных магазинах и сетях, но не везде
Снимай иены в банкоматах 7-Eleven (7Bank) или Japan Post — они работают с международными картами
Suica / Pasmo — пополняемая карта для метро, автобусов, конбини. Удобно. Можно добавить в Apple Wallet
Налог 10% часто уже включён в цену, но не всегда — проверяй ценник`
  },
  {
    id: 'm-emergency',
    icon: '🚨',
    title: 'Экстренные номера',
    content: `Полиция: 110
Скорая / Пожарная: 119
Туристическая горячая линия (англ.): 050-3816-2787
Посольство Казахстана в Японии: +81-3-3791-5273
Адрес посольства: Токио, Минато-ку, Хиро 1-9-26`
  }
];

const DEFAULT_DOCS = [];

const DEFAULT_SETTINGS = {
  tripDays: 11,
  tripStartDate: '2026-06-07',
  jpyRate: 3.5,
  totalBudget: 550000,
  categoryBudgets: {
    food: 220000,
    shopping: 165000,
    attractions: 110000,
    transport: 55000
  },
  version: 3
};

// ============ State ============
function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE.settings);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    const merged = { ...DEFAULT_SETTINGS, ...parsed, categoryBudgets: { ...DEFAULT_SETTINGS.categoryBudgets, ...(parsed.categoryBudgets || {}) } };
    delete merged.dailyBudget; // больше не хранится — вычисляется
    return merged;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}
function saveSettingsRaw(s) {
  localStorage.setItem(STORAGE.settings, JSON.stringify(s));
}
function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE.expenses);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function saveExpensesRaw(arr) {
  localStorage.setItem(STORAGE.expenses, JSON.stringify(arr));
}
function loadMemo() {
  try {
    const raw = localStorage.getItem(STORAGE.memo);
    if (!raw) return DEFAULT_MEMO.map(m => ({ ...m }));
    return JSON.parse(raw);
  } catch {
    return DEFAULT_MEMO.map(m => ({ ...m }));
  }
}
function saveMemoRaw(arr) {
  localStorage.setItem(STORAGE.memo, JSON.stringify(arr));
}
function loadDocs() {
  try {
    const raw = localStorage.getItem(STORAGE.docs);
    return raw ? JSON.parse(raw) : [...DEFAULT_DOCS];
  } catch {
    return [...DEFAULT_DOCS];
  }
}
function saveDocsRaw(arr) {
  localStorage.setItem(STORAGE.docs, JSON.stringify(arr));
}

let state = {
  settings: loadSettings(),
  expenses: loadExpenses(),
  memo: loadMemo(),
  docs: loadDocs()
};

// ============ Helpers ============
function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

function parseLocalDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function computeDayIndex(dateStr, startStr) {
  const d = parseLocalDate(dateStr);
  const s = parseLocalDate(startStr);
  const diff = Math.round((d - s) / 86400000);
  return diff + 1;
}

function getTodayDayIndex() {
  return computeDayIndex(todayISO(), state.settings.tripStartDate);
}

function convertToKzt(amount, currency) {
  if (currency === 'KZT') return Math.round(amount);
  if (currency === 'JPY') return Math.round(amount * state.settings.jpyRate);
  return Math.round(amount);
}

function formatKzt(n) {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(Math.round(n));
  return sign + abs.toLocaleString('ru-RU') + ' ₸';
}
function formatJpy(n) {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(Math.round(n));
  return sign + abs.toLocaleString('ru-RU') + ' ¥';
}
function kztToJpy(kzt) {
  const r = state.settings.jpyRate;
  if (!r || r <= 0) return 0;
  return kzt / r;
}
function formatBoth(kzt) {
  return `${formatKzt(kzt)} · ${formatJpy(kztToJpy(kzt))}`;
}

function uid() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
}

// ============ Aggregations ============
function getSpentByCategory(catId) {
  return state.expenses
    .filter(e => e.category === catId)
    .reduce((s, e) => s + e.amountKzt, 0);
}
function getRemainingByCategory(catId) {
  return (state.settings.categoryBudgets[catId] || 0) - getSpentByCategory(catId);
}
function getSpentByDay(dayIdx) {
  return state.expenses
    .filter(e => e.dayIndex === dayIdx)
    .reduce((s, e) => s + e.amountKzt, 0);
}
function getFoodSpentByDay(dayIdx) {
  return state.expenses
    .filter(e => e.dayIndex === dayIdx && e.category === 'food')
    .reduce((s, e) => s + e.amountKzt, 0);
}
function getSpentToday() {
  const idx = getTodayDayIndex();
  if (idx < 1 || idx > state.settings.tripDays) return 0;
  return getFoodSpentByDay(idx);
}
function getDailyBudget() {
  const days = state.settings.tripDays;
  if (days <= 0) return 0;
  return (state.settings.categoryBudgets.food || 0) / days;
}
function getRemainingToday() {
  return getDailyBudget() - getSpentToday();
}
function getSpentTotal() {
  return state.expenses.reduce((s, e) => s + e.amountKzt, 0);
}
function getTotalBudget() {
  return Number(state.settings.totalBudget) || 0;
}
function getCategoriesSum() {
  const cb = state.settings.categoryBudgets || {};
  return CATEGORIES.reduce((s, c) => s + (Number(cb[c.id]) || 0), 0);
}
function getRemainingTotal() {
  return getTotalBudget() - getSpentTotal();
}

function dateForDayIndex(dayIdx) {
  const start = parseLocalDate(state.settings.tripStartDate);
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + dayIdx - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
function formatDateShort(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y.slice(2)}`;
}
const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
function weekdayShort(iso) {
  return WEEKDAYS[parseLocalDate(iso).getDay()];
}

// ============ Mutations ============
function saveSettings(patch) {
  const oldStart = state.settings.tripStartDate;
  state.settings = { ...state.settings, ...patch, categoryBudgets: { ...state.settings.categoryBudgets, ...(patch.categoryBudgets || {}) } };
  saveSettingsRaw(state.settings);

  if (patch.tripStartDate && patch.tripStartDate !== oldStart) {
    state.expenses = state.expenses.map(e => ({
      ...e,
      dayIndex: computeDayIndex(e.date, state.settings.tripStartDate)
    }));
    saveExpensesRaw(state.expenses);
  }
  renderAll();
}

function addExpense({ name, amount, currency, category, date }) {
  const amt = Number(amount);
  if (!name || !name.trim()) throw new Error('Введите название');
  if (!Number.isFinite(amt) || amt <= 0) throw new Error('Сумма должна быть > 0');
  if (!CAT_BY_ID[category]) throw new Error('Выберите категорию');
  if (!date) throw new Error('Выберите дату');

  const expense = {
    id: uid(),
    name: name.trim(),
    amountKzt: convertToKzt(amt, currency),
    originalAmount: amt,
    originalCurrency: currency,
    category,
    date,
    dayIndex: computeDayIndex(date, state.settings.tripStartDate),
    createdAt: new Date().toISOString()
  };
  state.expenses.push(expense);
  saveExpensesRaw(state.expenses);
  renderAll();
}

function showConfirm({ title, text, okText = 'Удалить', icon = '⚠️' }) {
  return new Promise((resolve) => {
    const modal = document.getElementById('confirm-modal');
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-text').textContent = text;
    document.getElementById('confirm-icon').textContent = icon;
    document.getElementById('confirm-ok').textContent = okText;

    const okBtn = document.getElementById('confirm-ok');
    const cancelBtn = document.getElementById('confirm-cancel');
    const backdrop = modal.querySelector('[data-confirm-close]');

    const close = (result) => {
      modal.classList.remove('open');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      backdrop.removeEventListener('click', onCancel);
      document.removeEventListener('keydown', onKey);
      resolve(result);
    };
    const onOk = () => close(true);
    const onCancel = () => close(false);
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel();
      if (e.key === 'Enter') onOk();
    };

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    backdrop.addEventListener('click', onCancel);
    document.addEventListener('keydown', onKey);

    modal.classList.add('open');
  });
}

async function deleteExpense(id) {
  const exp = state.expenses.find(e => e.id === id);
  if (!exp) return;
  const ok = await showConfirm({
    title: 'Удалить расход?',
    text: `«${exp.name}» — ${formatKzt(exp.amountKzt)}`,
    okText: 'Удалить',
    icon: '🗑'
  });
  if (!ok) return;
  state.expenses = state.expenses.filter(e => e.id !== id);
  saveExpensesRaw(state.expenses);
  renderAll();
}

async function resetAllData() {
  const ok1 = await showConfirm({
    title: 'Сбросить все данные?',
    text: 'Удалятся все расходы и настройки вернутся к значениям по умолчанию.',
    okText: 'Продолжить',
    icon: '⚠️'
  });
  if (!ok1) return;
  const ok2 = await showConfirm({
    title: 'Точно сбросить?',
    text: 'Это действие нельзя отменить. Все записи о расходах будут потеряны навсегда.',
    okText: 'Да, сбросить',
    icon: '🗑'
  });
  if (!ok2) return;
  localStorage.removeItem(STORAGE.settings);
  localStorage.removeItem(STORAGE.expenses);
  localStorage.removeItem(STORAGE.memo);
  localStorage.removeItem(STORAGE.docs);
  state.settings = loadSettings();
  state.expenses = [];
  state.memo = loadMemo();
  state.docs = loadDocs();
  renderAll();
}

// ============ Экспорт / Импорт ============
function exportToFile() {
  const data = {
    app: 'trip-japan-budget',
    version: 2,
    exportedAt: new Date().toISOString(),
    settings: state.settings,
    expenses: state.expenses,
    memo: state.memo,
    docs: state.docs
  };
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = todayISO();
  a.href = url;
  a.download = `trip-japan-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function importFromFile(file) {
  let parsed;
  try {
    const text = await file.text();
    parsed = JSON.parse(text);
  } catch {
    await showConfirm({ title: 'Ошибка', text: 'Не удалось прочитать файл — это не JSON.', okText: 'OK', icon: '❌' });
    return;
  }
  if (!parsed || parsed.app !== 'trip-japan-budget' || !parsed.settings || !Array.isArray(parsed.expenses)) {
    await showConfirm({ title: 'Неверный файл', text: 'Это не резервная копия Бюджет Япония.', okText: 'OK', icon: '❌' });
    return;
  }
  const ok = await showConfirm({
    title: 'Импортировать данные?',
    text: `Текущие расходы (${state.expenses.length}) и настройки будут заменены данными из файла (${parsed.expenses.length} расходов).`,
    okText: 'Импортировать',
    icon: '⬆'
  });
  if (!ok) return;
  state.settings = { ...DEFAULT_SETTINGS, ...parsed.settings, categoryBudgets: { ...DEFAULT_SETTINGS.categoryBudgets, ...(parsed.settings.categoryBudgets || {}) } };
  delete state.settings.dailyBudget;
  state.expenses = parsed.expenses;
  if (Array.isArray(parsed.memo)) state.memo = parsed.memo;
  if (Array.isArray(parsed.docs)) state.docs = parsed.docs;
  saveSettingsRaw(state.settings);
  saveExpensesRaw(state.expenses);
  saveMemoRaw(state.memo);
  saveDocsRaw(state.docs);
  renderAll();
  await showConfirm({ title: 'Готово', text: `Импортировано: ${state.expenses.length} расходов.`, okText: 'OK', icon: '✅' });
}

// ============ Памятка ============
function renderMemo() {
  const root = document.getElementById('memo-list');
  if (!root) return;
  root.innerHTML = '';
  if (state.memo.length === 0) {
    root.innerHTML = '<div class="empty-state">Пока нет разделов. Нажми «+ Новый раздел».</div>';
    return;
  }
  for (const item of state.memo) {
    const card = document.createElement('div');
    card.className = 'memo-card';
    const paragraphs = String(item.content || '').split(/\n\s*\n/).map(p => `<p>${escapeHtml(p)}</p>`).join('');
    card.innerHTML = `
      <div class="memo-card-actions">
        <button type="button" class="memo-icon-btn" data-edit="${item.id}" title="Редактировать">✎</button>
        <button type="button" class="memo-icon-btn" data-delete="${item.id}" title="Удалить">×</button>
      </div>
      <div class="memo-card-head">
        <span class="memo-card-icon">${escapeHtml(item.icon || '📌')}</span>
        <span class="memo-card-title">${escapeHtml(item.title)}</span>
      </div>
      <div class="memo-card-content">${paragraphs}</div>
    `;
    card.querySelector(`[data-edit="${item.id}"]`).addEventListener('click', () => openMemoModal(item));
    card.querySelector(`[data-delete="${item.id}"]`).addEventListener('click', () => deleteMemo(item.id));
    root.appendChild(card);
  }
}

let editingMemoId = null;
function openMemoModal(item = null) {
  editingMemoId = item ? item.id : null;
  document.getElementById('memo-modal-title').textContent = item ? 'Редактировать раздел' : 'Новый раздел';
  document.getElementById('memo-icon').value = item ? item.icon || '' : '';
  document.getElementById('memo-title').value = item ? item.title : '';
  document.getElementById('memo-content').value = item ? item.content : '';
  document.getElementById('memo-modal').classList.add('open');
  setTimeout(() => document.getElementById('memo-title').focus(), 50);
}
function closeMemoModal() {
  document.getElementById('memo-modal').classList.remove('open');
  editingMemoId = null;
}

function saveMemoFromForm(e) {
  e.preventDefault();
  const icon = document.getElementById('memo-icon').value.trim() || '📌';
  const title = document.getElementById('memo-title').value.trim();
  const content = document.getElementById('memo-content').value;
  if (!title) return;
  if (editingMemoId) {
    const idx = state.memo.findIndex(m => m.id === editingMemoId);
    if (idx >= 0) state.memo[idx] = { ...state.memo[idx], icon, title, content };
  } else {
    state.memo.push({ id: 'm-' + uid(), icon, title, content });
  }
  saveMemoRaw(state.memo);
  closeMemoModal();
  renderMemo();
}

async function deleteMemo(id) {
  const item = state.memo.find(m => m.id === id);
  if (!item) return;
  const ok = await showConfirm({
    title: 'Удалить раздел?',
    text: `«${item.title}» будет удалён.`,
    okText: 'Удалить',
    icon: '🗑'
  });
  if (!ok) return;
  state.memo = state.memo.filter(m => m.id !== id);
  saveMemoRaw(state.memo);
  renderMemo();
}

// ============ Документы ============
function renderDocs() {
  const root = document.getElementById('docs-list');
  if (!root) return;
  root.innerHTML = '';
  if (state.docs.length === 0) {
    root.innerHTML = '<div class="empty-state">Пока нет документов. Нажми «+ Добавить документ».</div>';
    return;
  }
  for (const doc of state.docs) {
    const card = document.createElement('div');
    card.className = 'doc-card';
    card.innerHTML = `
      <div class="doc-card-icon">${escapeHtml(doc.icon || '📄')}</div>
      <div class="doc-card-info">
        <div class="doc-card-title">${escapeHtml(doc.name)}</div>
        ${doc.note ? `<div class="doc-card-note">${escapeHtml(doc.note)}</div>` : ''}
        <a class="doc-card-link" href="${escapeAttr(doc.url)}" target="_blank" rel="noopener">↗ Открыть</a>
      </div>
      <div class="doc-card-actions">
        <button type="button" class="memo-icon-btn" data-edit="${doc.id}" title="Редактировать">✎</button>
        <button type="button" class="memo-icon-btn" data-delete="${doc.id}" title="Удалить">×</button>
      </div>
    `;
    card.querySelector(`[data-edit="${doc.id}"]`).addEventListener('click', () => openDocModal(doc));
    card.querySelector(`[data-delete="${doc.id}"]`).addEventListener('click', () => deleteDoc(doc.id));
    root.appendChild(card);
  }
}

function escapeAttr(s) {
  return String(s).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

let editingDocId = null;
function openDocModal(doc = null) {
  editingDocId = doc ? doc.id : null;
  document.getElementById('doc-modal-title').textContent = doc ? 'Редактировать документ' : 'Новый документ';
  document.getElementById('doc-icon').value = doc ? doc.icon || '' : '';
  document.getElementById('doc-name').value = doc ? doc.name : '';
  document.getElementById('doc-url').value = doc ? doc.url : '';
  document.getElementById('doc-note').value = doc ? doc.note || '' : '';
  document.getElementById('doc-modal').classList.add('open');
  setTimeout(() => document.getElementById('doc-name').focus(), 50);
}
function closeDocModal() {
  document.getElementById('doc-modal').classList.remove('open');
  editingDocId = null;
}

function saveDocFromForm(e) {
  e.preventDefault();
  const icon = document.getElementById('doc-icon').value.trim() || '📄';
  const name = document.getElementById('doc-name').value.trim();
  const url = document.getElementById('doc-url').value.trim();
  const note = document.getElementById('doc-note').value.trim();
  if (!name || !url) return;
  if (editingDocId) {
    const idx = state.docs.findIndex(d => d.id === editingDocId);
    if (idx >= 0) state.docs[idx] = { ...state.docs[idx], icon, name, url, note };
  } else {
    state.docs.push({ id: 'd-' + uid(), icon, name, url, note });
  }
  saveDocsRaw(state.docs);
  closeDocModal();
  renderDocs();
}

async function deleteDoc(id) {
  const doc = state.docs.find(d => d.id === id);
  if (!doc) return;
  const ok = await showConfirm({
    title: 'Удалить документ?',
    text: `«${doc.name}» будет удалён из списка. Файл в Google Drive не затронется.`,
    okText: 'Удалить',
    icon: '🗑'
  });
  if (!ok) return;
  state.docs = state.docs.filter(d => d.id !== id);
  saveDocsRaw(state.docs);
  renderDocs();
}

function switchGuidePane(name) {
  document.querySelectorAll('.guide-pane').forEach(p => p.classList.toggle('guide-pane-active', p.id === `guide-${name}`));
  document.querySelectorAll('.guide-tab').forEach(t => t.classList.toggle('guide-tab-active', t.dataset.guide === name));
}

// ============ Render ============
function pickColor(spent, budget) {
  if (budget <= 0) return 'green';
  const pct = spent / budget;
  if (pct >= 0.9) return 'red';
  if (pct >= 0.6) return 'yellow';
  return 'green';
}

function renderDashboard() {
  const todayIdx = getTodayDayIndex();
  const { tripDays } = state.settings;
  const dailyBudget = getDailyBudget();
  const hero = document.getElementById('hero');
  const heroAmount = document.getElementById('hero-amount');
  const heroAmountAlt = document.getElementById('hero-amount-alt');
  const heroLabel = document.getElementById('hero-label');
  const heroSub = document.getElementById('hero-subtitle');

  if (todayIdx < 1) {
    hero.style.display = 'none';
  } else if (todayIdx > tripDays) {
    hero.style.display = '';
    heroLabel.textContent = 'Поездка завершилась';
    heroAmount.textContent = formatKzt(getRemainingTotal());
    heroAmountAlt.textContent = formatJpy(kztToJpy(getRemainingTotal()));
    heroAmount.className = 'hero-amount';
    heroSub.textContent = `Длилась ${tripDays} дн.`;
  } else {
    hero.style.display = '';
    const remaining = getRemainingToday();
    const spent = getSpentToday();
    heroLabel.textContent = 'Остаток на еду сегодня 🍜';
    heroAmount.textContent = formatKzt(remaining);
    heroAmountAlt.textContent = formatJpy(kztToJpy(remaining));
    heroAmount.className = 'hero-amount ' + pickColor(spent, dailyBudget);
    heroSub.textContent = `День ${todayIdx} из ${tripDays} · потрачено ${formatKzt(spent)}`;
  }

  document.getElementById('total-remaining').textContent = formatBoth(getRemainingTotal());
  document.getElementById('total-spent').textContent = formatBoth(getSpentTotal());
  document.getElementById('total-budget').textContent = formatBoth(getTotalBudget());
  document.getElementById('total-daily').textContent = formatBoth(dailyBudget);

  // Категории
  const bars = document.getElementById('category-bars');
  bars.innerHTML = '';
  for (const cat of CATEGORIES) {
    const spent = getSpentByCategory(cat.id);
    const budget = state.settings.categoryBudgets[cat.id] || 0;
    const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
    const color = pickColor(spent, budget);
    const remaining = budget - spent;
    const div = document.createElement('div');
    div.className = 'cat-bar';
    div.innerHTML = `
      <div class="cat-bar-head">
        <span class="cat-bar-name">${cat.icon} ${cat.label}</span>
        <span class="cat-bar-meta">${formatKzt(spent)} / ${formatKzt(budget)}</span>
      </div>
      <div class="cat-bar-track">
        <div class="cat-bar-fill ${color}" style="width:${pct}%"></div>
      </div>
      <div class="cat-bar-meta" style="margin-top:4px">Остаток: ${formatKzt(remaining)} · ${formatJpy(kztToJpy(remaining))}</div>
    `;
    bars.appendChild(div);
  }

  // Последние 3 расхода
  const recent = document.getElementById('recent-list');
  const last3 = [...state.expenses].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  if (last3.length === 0) {
    recent.innerHTML = '<div class="empty-state">Пока ничего не добавлено</div>';
  } else {
    recent.innerHTML = '';
    for (const e of last3) recent.appendChild(buildExpenseEl(e, false));
  }
}

function buildExpenseEl(e, withDelete = true) {
  const cat = CAT_BY_ID[e.category] || { icon: '•', label: '—' };
  const div = document.createElement('div');
  div.className = 'expense-item';
  const original = e.originalCurrency === 'JPY'
    ? `<div class="expense-original">${formatJpy(e.originalAmount)}</div>`
    : '';
  div.innerHTML = `
    <div class="expense-icon">${cat.icon}</div>
    <div class="expense-info">
      <div class="expense-name">${escapeHtml(e.name)}</div>
      <div class="expense-meta">${cat.label} · ${e.date}</div>
    </div>
    <div class="expense-amount">
      ${formatKzt(e.amountKzt)}
      ${original}
    </div>
  `;
  if (withDelete) {
    const btn = document.createElement('button');
    btn.className = 'expense-delete';
    btn.setAttribute('aria-label', 'Удалить');
    btn.textContent = '×';
    btn.addEventListener('click', () => deleteExpense(e.id));
    div.appendChild(btn);
  }
  return div;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function renderExpenseList() {
  const root = document.getElementById('expense-list');
  if (state.expenses.length === 0) {
    root.innerHTML = '<div class="empty-state">Пока ничего не добавлено</div>';
    return;
  }
  const sorted = [...state.expenses].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const groups = new Map();
  for (const e of sorted) {
    const key = e.dayIndex;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }
  const sortedKeys = [...groups.keys()].sort((a, b) => b - a);
  root.innerHTML = '';
  for (const dayIdx of sortedKeys) {
    const items = groups.get(dayIdx);
    const grp = document.createElement('div');
    grp.className = 'day-group';
    let title;
    if (dayIdx < 1) title = `До поездки · ${items[0].date}`;
    else if (dayIdx > state.settings.tripDays) title = `После поездки · ${items[0].date}`;
    else title = `День ${dayIdx} · ${items[0].date}`;
    const sum = items.reduce((s, e) => s + e.amountKzt, 0);
    grp.innerHTML = `<div class="day-group-title">${title} — ${formatKzt(sum)}</div>`;
    for (const e of items) grp.appendChild(buildExpenseEl(e, true));
    root.appendChild(grp);
  }
}

function renderSettings() {
  const s = state.settings;
  document.getElementById('set-start').value = s.tripStartDate;
  document.getElementById('set-days').value = s.tripDays;
  document.getElementById('set-rate').value = s.jpyRate;
  document.getElementById('set-total').value = s.totalBudget;
  document.getElementById('set-food').value = s.categoryBudgets.food;
  document.getElementById('set-shopping').value = s.categoryBudgets.shopping;
  document.getElementById('set-attractions').value = s.categoryBudgets.attractions;
  document.getElementById('set-transport').value = s.categoryBudgets.transport;
  updateSettingsSum();
}

function updateSettingsSum() {
  const total = Number(document.getElementById('set-total').value) || 0;
  const cats = ['set-food', 'set-shopping', 'set-attractions', 'set-transport']
    .reduce((s, id) => s + (Number(document.getElementById(id).value) || 0), 0);
  const sumEl = document.getElementById('set-sum');
  const diffEl = document.getElementById('set-diff');
  if (sumEl) sumEl.textContent = `${formatKzt(cats)} · ${formatJpy(kztToJpy(cats))}`;
  if (diffEl) {
    const diff = total - cats;
    if (diff > 0) {
      diffEl.innerHTML = `<span style="color:var(--green)">Свободно от общего: <strong>${formatKzt(diff)}</strong></span>`;
    } else if (diff < 0) {
      diffEl.innerHTML = `<span style="color:var(--red)">Категории превышают общий на <strong>${formatKzt(-diff)}</strong></span>`;
    } else {
      diffEl.innerHTML = `<span style="color:var(--muted)">Сумма категорий равна общему бюджету</span>`;
    }
  }
}

function renderDays() {
  const root = document.getElementById('days-list');
  if (!root) return;
  const { tripDays } = state.settings;
  const dailyBudget = getDailyBudget();
  const todayIdx = getTodayDayIndex();
  root.innerHTML = '';

  for (let dayIdx = 1; dayIdx <= tripDays; dayIdx++) {
    const dateIso = dateForDayIndex(dayIdx);
    const dayExpenses = state.expenses
      .filter(e => e.dayIndex === dayIdx)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const spentTotal = dayExpenses.reduce((s, e) => s + e.amountKzt, 0);
    const foodSpent = getFoodSpentByDay(dayIdx);
    const remaining = dailyBudget - foodSpent;
    const color = pickColor(foodSpent, dailyBudget);
    const isToday = dayIdx === todayIdx;

    const block = document.createElement('div');
    block.className = 'day-block' + (isToday ? ' day-today' : '');
    block.innerHTML = `
      <div class="day-block-head">
        <div>
          <div class="day-block-title">День ${dayIdx} · ${formatDateShort(dateIso)} <span class="day-wd">${weekdayShort(dateIso)}</span>${isToday ? ' <span class="day-badge">сегодня</span>' : ''}</div>
          <div class="day-block-sub">Потрачено: ${formatKzt(spentTotal)} · 🍜 ${formatKzt(foodSpent)}</div>
        </div>
        <div class="day-block-remaining ${color}">
          <div>${formatKzt(remaining)}</div>
          <div class="day-block-jpy">${formatJpy(kztToJpy(remaining))}</div>
        </div>
      </div>
      <div class="day-block-body"></div>
    `;
    const body = block.querySelector('.day-block-body');
    if (dayExpenses.length === 0) {
      body.innerHTML = '<div class="empty-state-sm">Расходов нет</div>';
    } else {
      for (const e of dayExpenses) body.appendChild(buildExpenseEl(e, true));
    }
    root.appendChild(block);
  }
}

function renderAll() {
  renderDashboard();
  renderExpenseList();
  renderDays();
  renderMemo();
  renderDocs();
  renderSettings();
}

// ============ Modal & Add Form ============
let selectedCategory = 'food';

function buildCategoryGrid() {
  const grid = document.getElementById('cat-grid');
  grid.innerHTML = '';
  for (const cat of CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-btn' + (cat.id === selectedCategory ? ' active' : '');
    btn.dataset.cat = cat.id;
    btn.innerHTML = `<span class="cat-btn-icon">${cat.icon}</span><span>${cat.label}</span>`;
    btn.addEventListener('click', () => {
      selectedCategory = cat.id;
      grid.querySelectorAll('.cat-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === selectedCategory));
    });
    grid.appendChild(btn);
  }
}

function updateConvertHint() {
  const amount = Number(document.getElementById('add-amount').value || 0);
  const currency = document.querySelector('input[name=currency]:checked').value;
  const hint = document.getElementById('convert-hint');
  if (amount > 0) {
    if (currency === 'JPY') {
      hint.textContent = `≈ ${formatKzt(amount * state.settings.jpyRate)} (курс ${state.settings.jpyRate})`;
    } else {
      hint.textContent = `≈ ${formatJpy(amount / state.settings.jpyRate)}`;
    }
  } else {
    hint.textContent = '';
  }
}

function openAddModal() {
  document.getElementById('add-name').value = '';
  document.getElementById('add-amount').value = '';
  document.getElementById('add-date').value = todayISO();
  document.querySelector('input[name=currency][value=KZT]').checked = true;
  selectedCategory = 'food';
  buildCategoryGrid();
  updateConvertHint();
  document.getElementById('modal').classList.add('open');
  setTimeout(() => document.getElementById('add-name').focus(), 50);
}
function closeAddModal() {
  document.getElementById('modal').classList.remove('open');
}

// ============ Events ============
function switchView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('view-active', v.id === `view-${name}`));
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('tab-active', t.dataset.view === name));
  window.scrollTo({ top: 0, behavior: 'instant' });
}

let routePdfChecked = false;
async function checkRoutePdf() {
  if (routePdfChecked) return;
  routePdfChecked = true;
  try {
    const r = await fetch('./route.pdf', { method: 'HEAD' });
    if (!r.ok) throw new Error('not found');
  } catch {
    const pane = document.getElementById('route-pdf');
    pane.querySelector('.route-viewer').style.display = 'none';
    pane.querySelector('.route-toolbar').style.display = 'none';
    document.getElementById('route-fallback').style.display = '';
  }
}

function switchRoutePane(name) {
  document.querySelectorAll('.route-pane').forEach(p => p.classList.toggle('route-pane-active', p.id === `route-${name}`));
  document.querySelectorAll('.route-tab').forEach(t => t.classList.toggle('route-tab-active', t.dataset.route === name));
  if (name === 'pdf') checkRoutePdf();
}

function initEventListeners() {
  // Табы
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });

  // Подвкладки маршрута (Miro / PDF)
  document.querySelectorAll('.route-tab').forEach(t => {
    t.addEventListener('click', () => switchRoutePane(t.dataset.route));
  });

  // Подвкладки гида (Памятка / Документы)
  document.querySelectorAll('.guide-tab').forEach(t => {
    t.addEventListener('click', () => switchGuidePane(t.dataset.guide));
  });

  // Памятка
  document.getElementById('btn-memo-add').addEventListener('click', () => openMemoModal());
  document.getElementById('memo-form').addEventListener('submit', saveMemoFromForm);
  document.querySelectorAll('[data-memo-close]').forEach(el => el.addEventListener('click', closeMemoModal));

  // Документы
  document.getElementById('btn-doc-add').addEventListener('click', () => openDocModal());
  document.getElementById('doc-form').addEventListener('submit', saveDocFromForm);
  document.querySelectorAll('[data-doc-close]').forEach(el => el.addEventListener('click', closeDocModal));

  // FAB и кнопка в шапке
  document.getElementById('fab').addEventListener('click', openAddModal);
  document.getElementById('header-add').addEventListener('click', openAddModal);

  // Modal close
  document.querySelectorAll('[data-close]').forEach(el => {
    el.addEventListener('click', closeAddModal);
  });

  // Currency / amount → hint
  document.querySelectorAll('input[name=currency]').forEach(r => r.addEventListener('change', updateConvertHint));
  document.getElementById('add-amount').addEventListener('input', updateConvertHint);

  // Add form
  document.getElementById('add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      addExpense({
        name: document.getElementById('add-name').value,
        amount: document.getElementById('add-amount').value,
        currency: document.querySelector('input[name=currency]:checked').value,
        category: selectedCategory,
        date: document.getElementById('add-date').value
      });
      closeAddModal();
    } catch (err) {
      alert(err.message);
    }
  });

  // Settings form
  document.getElementById('settings-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const patch = {
      tripStartDate: document.getElementById('set-start').value,
      tripDays: Number(document.getElementById('set-days').value),
      jpyRate: Number(document.getElementById('set-rate').value),
      totalBudget: Number(document.getElementById('set-total').value),
      categoryBudgets: {
        food: Number(document.getElementById('set-food').value),
        shopping: Number(document.getElementById('set-shopping').value),
        attractions: Number(document.getElementById('set-attractions').value),
        transport: Number(document.getElementById('set-transport').value)
      }
    };
    if (!patch.tripStartDate || patch.tripDays < 1 || patch.jpyRate <= 0 || patch.totalBudget < 0) {
      alert('Проверьте значения настроек');
      return;
    }
    saveSettings(patch);
    alert('Сохранено');
    switchView('dashboard');
  });

  // Live-обновление "Сумма категорий" и сравнение с общим бюджетом
  ['set-food', 'set-shopping', 'set-attractions', 'set-transport', 'set-total'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateSettingsSum);
  });

  // Reset
  document.getElementById('btn-reset').addEventListener('click', resetAllData);

  // Экспорт / Импорт
  document.getElementById('btn-export').addEventListener('click', exportToFile);
  const importInput = document.getElementById('import-file');
  document.getElementById('btn-import').addEventListener('click', () => importInput.click());
  importInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) await importFromFile(file);
    e.target.value = '';
  });

  // Закрытие модалок на Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAddModal();
      closeMemoModal();
      closeDocModal();
    }
  });
}

// ============ SW ============
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(err => console.warn('SW registration failed', err));
    });
  }
}

// ============ Init ============
function init() {
  // Сохраняем дефолты при первом запуске, если их ещё нет
  if (!localStorage.getItem(STORAGE.settings)) {
    saveSettingsRaw(state.settings);
  }
  initEventListeners();
  renderAll();
  registerServiceWorker();
}

function initSplash() {
  const splash = document.getElementById('splash');
  if (!splash) return;
  // Если samurai.gif отсутствует — скрыть его, но сплеш всё равно покажется красиво
  const img = document.getElementById('splash-samurai');
  if (img) {
    img.addEventListener('error', () => { img.style.display = 'none'; });
  }
  // Полностью убрать из DOM после окончания fade-out
  setTimeout(() => splash.classList.add('hide'), 2400);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { initSplash(); init(); });
} else {
  initSplash();
  init();
}
