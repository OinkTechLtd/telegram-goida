// ========================================
// TELEGA.GOIDA - App Logic
// Simulates Telegram Web + MTProto Proxy
// ========================================

// ===== APP STATE =====
const STATE = {
  loggedIn: false,
  phone: '',
  user: null,
  currentChatId: null,
  messages: {},
  proxyActive: true,
  proxyServer: 'nl.proxy.telega.goida:443',
  muted: false,
  speakerOn: false,
  callTimer: null,
  callSeconds: 0,
  folder: 'all',
};

// ===== MOCK DATA =====
const USERS = {
  '+79991234567': { name: 'Алексей', phone: '+7 999 123 45 67', avatar: 'А', color: '#29A9EB' }
};

const CHATS = [
  { id: 1, name: 'Мама', type: 'personal', avatar: 'М', color: '#FF6B6B', lastMsg: 'Как дела? 🌸', time: '09:14', unread: 2, online: true },
  { id: 2, name: 'Работа 🛠', type: 'group', avatar: 'Р', color: '#4ECDC4', lastMsg: 'Андрей: Готово, тестируем', time: 'вчера', unread: 5, online: false },
  { id: 3, name: 'Tech News 🤖', type: 'channel', avatar: 'TN', color: '#45B7D1', lastMsg: 'GPT-6 выпущен: что нового?', time: '10:30', unread: 18, online: false },
  { id: 4, name: 'Вася Пупкин', type: 'personal', avatar: 'В', color: '#96CEB4', lastMsg: 'Ок, до встречи!', time: 'пн', unread: 0, online: false },
  { id: 5, name: 'Telega.Goida 🚀', type: 'channel', avatar: 'TG', color: '#29A9EB', lastMsg: 'Новое обновление v2.1.0!', time: '11:00', unread: 3, online: false },
  { id: 6, name: 'Друзья ❤️', type: 'group', avatar: 'Д', color: '#FFEAA7', lastMsg: 'Катя: Ребята, пятница!', time: 'вт', unread: 0, online: false },
  { id: 7, name: 'Иван Петров', type: 'personal', avatar: 'И', color: '#DDA0DD', lastMsg: 'Спасибо!', time: 'пн', unread: 0, online: true },
  { id: 8, name: 'Игровой чат 🎮', type: 'group', avatar: 'ИГ', color: '#98D8C8', lastMsg: 'Кто сегодня?', time: 'вс', unread: 0, online: false },
];

const MOCK_MESSAGES = {
  1: [
    { id: 1, text: 'Привет, сынок!', out: false, time: '09:10', sender: 'Мама' },
    { id: 2, text: 'Привет мам! 😊', out: true, time: '09:12', sender: 'Я' },
    { id: 3, text: 'Как дела? Как на работе?', out: false, time: '09:13', sender: 'Мама' },
    { id: 4, text: 'Всё хорошо! Работаю над новым проектом 🚀', out: true, time: '09:13', sender: 'Я' },
    { id: 5, text: 'Как дела? 🌸', out: false, time: '09:14', sender: 'Мама' },
  ],
  2: [
    { id: 1, text: 'Всем доброе утро!', out: false, time: '09:00', sender: 'Андрей' },
    { id: 2, text: 'Задача по бэкенду готова?', out: false, time: '09:15', sender: 'Ольга' },
    { id: 3, text: 'Да, в ревью', out: true, time: '09:20', sender: 'Я' },
    { id: 4, text: 'Отлично!', out: false, time: '09:21', sender: 'Ольга' },
    { id: 5, text: 'Готово, тестируем', out: false, time: '10:45', sender: 'Андрей' },
  ],
  3: [
    { id: 1, text: '🔥 OpenAI анонсировала следующую модель', out: false, time: '08:00', sender: 'Tech News' },
    { id: 2, text: '💡 10 лучших AI-инструментов 2025 года', out: false, time: '09:00', sender: 'Tech News' },
    { id: 3, text: 'GPT-6 выпущен: что нового?', out: false, time: '10:30', sender: 'Tech News' },
  ],
  5: [
    { id: 1, text: '🎉 Telega.Goida запущена! Теперь Telegram без ограничений', out: false, time: '09:00', sender: 'Telega.Goida' },
    { id: 2, text: '🔧 Исправлены проблемы с прокси на мобильных устройствах', out: false, time: '10:00', sender: 'Telega.Goida' },
    { id: 3, text: '🚀 Новое обновление v2.1.0! Улучшена скорость соединения', out: false, time: '11:00', sender: 'Telega.Goida' },
  ],
};

// Init messages for all chats
CHATS.forEach(c => { if (!MOCK_MESSAGES[c.id]) MOCK_MESSAGES[c.id] = []; });

// ===== PROXY MANAGER =====
const PROXY_SERVERS = [
  { host: 'nl1.proxy.goida.ru', port: 443, ping: 42, active: true },
  { host: 'de1.proxy.goida.ru', port: 443, ping: 68, active: false },
  { host: 'fi1.proxy.goida.ru', port: 443, ping: 55, active: false },
  { host: 'us1.proxy.goida.ru', port: 443, ping: 140, active: false },
  { host: 'uk1.proxy.goida.ru', port: 443, ping: 75, active: false },
];

function rotateProxy() {
  // Simulate proxy rotation
  const labels = ['Прокси активен (NL)', 'Прокси: DE-1', 'Прокси: FI-1', 'Прокси активен (NL)'];
  let i = 0;
  const label = document.getElementById('proxyLabel');
  const interval = setInterval(() => {
    if (label) label.textContent = labels[i++ % labels.length];
    if (i >= labels.length) clearInterval(interval);
  }, 600);
}

// ===== LOGIN FLOW =====
function showCodeStep() {
  const phone = document.getElementById('phoneInput').value.trim();
  if (!phone || phone.length < 7) {
    shakeEl(document.querySelector('.phone-input-wrap'));
    return;
  }
  STATE.phone = '+7 ' + phone;
  document.getElementById('phoneShow').textContent = STATE.phone;
  document.getElementById('loginStep1').style.display = 'none';
  document.getElementById('loginStep2').style.display = '';
  setTimeout(() => document.querySelector('.code-digit')?.focus(), 100);
}

function backToPhone() {
  document.getElementById('loginStep1').style.display = '';
  document.getElementById('loginStep2').style.display = 'none';
}

function digitInput(el, idx) {
  const val = el.value.toString().slice(-1);
  el.value = val;
  if (val && idx < 4) {
    document.querySelectorAll('.code-digit')[idx + 1]?.focus();
  }
}

function enterApp() {
  const digits = [...document.querySelectorAll('.code-digit')].map(i => i.value);
  if (digits.some(d => !d)) {
    shakeEl(document.getElementById('codeInputs'));
    return;
  }
  STATE.loggedIn = true;
  STATE.user = { name: 'Пользователь', phone: STATE.phone, avatar: '👤' };
  document.getElementById('loginScreen').style.opacity = '0';
  document.getElementById('loginScreen').style.transition = 'opacity 0.4s';
  setTimeout(() => {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('mainApp').style.display = 'flex';
    initApp();
  }, 400);
}

function logout() {
  toggleSideMenu();
  setTimeout(() => {
    STATE.loggedIn = false;
    STATE.currentChatId = null;
    document.getElementById('mainApp').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('loginScreen').style.opacity = '1';
    document.getElementById('loginStep1').style.display = '';
    document.getElementById('loginStep2').style.display = 'none';
    document.getElementById('phoneInput').value = '';
    document.querySelectorAll('.code-digit').forEach(el => el.value = '');
  }, 300);
}

// ===== APP INIT =====
function initApp() {
  document.getElementById('menuName').textContent = 'Пользователь';
  document.getElementById('menuPhone').textContent = STATE.phone || '+7 999 000 00 00';
  document.getElementById('menuAvatar').textContent = 'П';
  renderChatList(CHATS);
  rotateProxy();
}

// ===== CHAT LIST =====
function renderChatList(chats) {
  const list = document.getElementById('chatList');
  list.innerHTML = '';
  chats.forEach(chat => {
    const el = document.createElement('div');
    el.className = 'chat-item' + (STATE.currentChatId === chat.id ? ' active' : '');
    el.dataset.chatId = chat.id;
    el.innerHTML = `
      <div class="chat-item__avatar" style="background:${chat.color}">
        ${chat.avatar}${chat.online ? '<span style="position:absolute;bottom:1px;right:1px;width:10px;height:10px;border-radius:50%;background:#4CD964;border:2px solid #17212b"></span>' : ''}
      </div>
      <div class="chat-item__body">
        <div class="chat-item__top">
          <span class="chat-item__name">${chat.type === 'channel' ? '📣 ' : chat.type === 'group' ? '👥 ' : ''}${chat.name}</span>
          <span class="chat-item__time">${chat.time}</span>
        </div>
        <div class="chat-item__preview">
          <span class="preview-text">${chat.lastMsg}</span>
          ${chat.unread > 0 ? `<span class="badge">${chat.unread}</span>` : ''}
        </div>
      </div>
    `;
    el.style.position = 'relative';
    el.addEventListener('click', () => openChat(chat.id));
    list.appendChild(el);
  });
}

function filterChats(query) {
  const q = query.toLowerCase();
  const filtered = q
    ? CHATS.filter(c => c.name.toLowerCase().includes(q) || c.lastMsg.toLowerCase().includes(q))
    : CHATS;
  renderChatList(filtered);
}

function setFolder(folder, btn) {
  STATE.folder = folder;
  document.querySelectorAll('.folder-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const filtered = folder === 'all' ? CHATS : CHATS.filter(c => c.type === folder.replace('s',''));
  renderChatList(filtered);
}

// ===== OPEN CHAT =====
function openChat(chatId) {
  STATE.currentChatId = chatId;
  const chat = CHATS.find(c => c.id === chatId);
  if (!chat) return;
  chat.unread = 0;

  // Update active state in list
  document.querySelectorAll('.chat-item').forEach(el => {
    el.classList.toggle('active', parseInt(el.dataset.chatId) === chatId);
  });

  document.getElementById('chatPlaceholder').style.display = 'none';
  document.getElementById('chatView').style.display = 'flex';
  document.getElementById('settingsPanel').style.display = 'none';

  // Set topbar
  document.getElementById('chatAvatar').textContent = chat.avatar;
  document.getElementById('chatAvatar').style.background = chat.color;
  document.getElementById('chatName').textContent = chat.name;
  document.getElementById('chatStatus').textContent =
    chat.online ? '● онлайн' :
    chat.type === 'channel' ? `канал` :
    chat.type === 'group' ? `группа` : 'был(а) недавно';

  renderMessages(chatId);

  // Mobile: hide sidebar
  if (window.innerWidth <= 720) {
    document.getElementById('sidebar').classList.add('hidden');
  }
}

function closeChat() {
  document.getElementById('sidebar').classList.remove('hidden');
  document.getElementById('chatView').style.display = 'none';
  document.getElementById('chatPlaceholder').style.display = 'flex';
  STATE.currentChatId = null;
  document.querySelectorAll('.chat-item').forEach(el => el.classList.remove('active'));
}

// ===== MESSAGES =====
function renderMessages(chatId) {
  const container = document.getElementById('messagesContainer');
  const msgs = MOCK_MESSAGES[chatId] || [];
  container.innerHTML = '';

  // Date divider
  const divider = document.createElement('div');
  divider.className = 'date-divider';
  divider.innerHTML = '<span>Сегодня</span>';
  container.appendChild(divider);

  msgs.forEach(msg => {
    const el = document.createElement('div');
    el.className = 'msg-bubble ' + (msg.out ? 'msg-bubble--out' : 'msg-bubble--in');
    const chat = CHATS.find(c => c.id === chatId);
    const showSender = !msg.out && (chat?.type === 'group' || chat?.type === 'channel');
    el.innerHTML = `
      ${showSender ? `<div class="msg-sender">${msg.sender}</div>` : ''}
      <div class="msg-bubble__inner">${escapeHtml(msg.text)}</div>
      <div class="msg-bubble__meta">
        <span>${msg.time}</span>
        ${msg.out ? '<span class="msg-tick">✓✓</span>' : ''}
      </div>
    `;
    container.appendChild(el);
  });

  container.scrollTop = container.scrollHeight;
}

function sendMsg() {
  const input = document.getElementById('msgInput');
  const text = input.value.trim();
  if (!text || !STATE.currentChatId) return;

  const now = new Date();
  const time = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');

  const msg = { id: Date.now(), text, out: true, time, sender: 'Я' };
  if (!MOCK_MESSAGES[STATE.currentChatId]) MOCK_MESSAGES[STATE.currentChatId] = [];
  MOCK_MESSAGES[STATE.currentChatId].push(msg);

  // Update chat preview
  const chat = CHATS.find(c => c.id === STATE.currentChatId);
  if (chat) { chat.lastMsg = text; chat.time = time; }

  input.value = '';
  renderMessages(STATE.currentChatId);
  renderChatList(CHATS);

  // Re-mark active
  document.querySelectorAll('.chat-item').forEach(el => {
    el.classList.toggle('active', parseInt(el.dataset.chatId) === STATE.currentChatId);
  });

  // Simulate reply after 1-3s
  const chat2 = CHATS.find(c => c.id === STATE.currentChatId);
  if (chat2?.type === 'personal') {
    setTimeout(() => simulateReply(STATE.currentChatId, chat2), 1000 + Math.random() * 2000);
  }
}

const REPLIES = [
  'Понял, спасибо! 👍', 'Ок!', 'Отлично!', 'Хорошо, договорились 🤝',
  'Да, конечно!', 'Не проблема!', 'Скоро отвечу', '😊', 'Принято!', 'Ясно!'
];
function simulateReply(chatId, chat) {
  if (STATE.currentChatId !== chatId) return;
  const text = REPLIES[Math.floor(Math.random() * REPLIES.length)];
  const now = new Date();
  const time = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');
  MOCK_MESSAGES[chatId].push({ id: Date.now(), text, out: false, time, sender: chat.name });
  chat.lastMsg = text; chat.time = time;
  renderMessages(chatId);
  renderChatList(CHATS);
  document.querySelectorAll('.chat-item').forEach(el => {
    el.classList.toggle('active', parseInt(el.dataset.chatId) === chatId);
  });
}

// ===== SIDE MENU =====
function toggleSideMenu() {
  const menu = document.getElementById('sideMenu');
  const overlay = document.getElementById('sideMenuOverlay');
  menu.classList.toggle('open');
  overlay.classList.toggle('open');
}

// ===== SETTINGS =====
function showSection(section) {
  toggleSideMenu();
  document.getElementById('chatView').style.display = 'none';
  document.getElementById('chatPlaceholder').style.display = 'none';
  document.getElementById('settingsPanel').style.display = 'flex';
  if (window.innerWidth <= 720) document.getElementById('sidebar').classList.add('hidden');

  const titles = {
    settings: 'Настройки',
    'proxy-settings': 'Прокси',
    saved: 'Сохранённые',
    newGroup: 'Новая группа',
    night: 'Оформление',
  };
  document.getElementById('settingsTitle').textContent = titles[section] || 'Настройки';
  document.getElementById('settingsContent').innerHTML = renderSettings(section);
}

function closeSettings() {
  document.getElementById('settingsPanel').style.display = 'none';
  document.getElementById('chatPlaceholder').style.display = 'flex';
  if (window.innerWidth <= 720) document.getElementById('sidebar').classList.remove('hidden');
}

function renderSettings(section) {
  if (section === 'proxy-settings') {
    return `
      <div class="settings-section">
        <div class="settings-section__label">Статус прокси</div>
        <div class="settings-row">
          <div class="settings-row__left">
            <span class="settings-row__icon">🔄</span>
            <div><div class="settings-row__label">Автоматический прокси</div><div class="settings-row__sub">Лучший сервер выбирается сам</div></div>
          </div>
          <label class="toggle"><input type="checkbox" checked onchange="toggleProxy(this)"><span class="toggle-slider"></span></label>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-section__label">Серверы (${PROXY_SERVERS.length} доступно)</div>
        ${PROXY_SERVERS.map((s, i) => `
          <div class="proxy-server-item">
            <div class="dot${i === 0 ? '' : ' gray'}"></div>
            <div class="proxy-server-item__info">
              <div class="proxy-server-item__host">${s.host}:${s.port}</div>
              <div class="proxy-server-item__ping">${s.ping} мс • MTProto</div>
            </div>
            <button onclick="selectProxy(${i})">Выбрать</button>
          </div>
        `).join('')}
      </div>
      <div class="settings-section">
        <div class="settings-section__label">Добавить свой прокси</div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <input id="customProxyHost" placeholder="Хост (например: my.proxy.com)" style="background:#1e2a36;border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:12px 14px;color:#e8eaed;font-family:inherit;font-size:0.9rem;outline:none"/>
          <input id="customProxyPort" placeholder="Порт (например: 443)" type="number" style="background:#1e2a36;border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:12px 14px;color:#e8eaed;font-family:inherit;font-size:0.9rem;outline:none"/>
          <input id="customProxySecret" placeholder="Секрет (опционально)" style="background:#1e2a36;border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:12px 14px;color:#e8eaed;font-family:inherit;font-size:0.9rem;outline:none"/>
          <button onclick="addCustomProxy()" style="background:#29A9EB;color:#fff;border-radius:10px;padding:12px;font-weight:700;font-size:0.9rem;transition:background 0.2s" onmouseover="this.style.background='#1a8fcb'" onmouseout="this.style.background='#29A9EB'">Добавить прокси</button>
        </div>
      </div>
    `;
  }
  if (section === 'settings') {
    return `
      <div class="settings-section">
        <div class="settings-section__label">Профиль</div>
        <div class="settings-row">
          <div class="settings-row__left">
            <span class="settings-row__icon">👤</span>
            <div><div class="settings-row__label">Имя пользователя</div><div class="settings-row__sub">Пользователь</div></div>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="#8b9299" stroke-width="2" stroke-linecap="round"/></svg>
        </div>
        <div class="settings-row">
          <div class="settings-row__left">
            <span class="settings-row__icon">📱</span>
            <div><div class="settings-row__label">Номер телефона</div><div class="settings-row__sub">${STATE.phone || '+7 999 000 00 00'}</div></div>
          </div>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-section__label">Уведомления</div>
        <div class="settings-row">
          <div class="settings-row__left"><span class="settings-row__icon">🔔</span><div class="settings-row__label">Push-уведомления</div></div>
          <label class="toggle"><input type="checkbox" checked><span class="toggle-slider"></span></label>
        </div>
        <div class="settings-row">
          <div class="settings-row__left"><span class="settings-row__icon">🔊</span><div class="settings-row__label">Звук сообщений</div></div>
          <label class="toggle"><input type="checkbox" checked><span class="toggle-slider"></span></label>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-section__label">Конфиденциальность</div>
        <div class="settings-row">
          <div class="settings-row__left"><span class="settings-row__icon">👁️</span><div class="settings-row__label">Статус "был в сети"</div></div>
          <label class="toggle"><input type="checkbox" checked><span class="toggle-slider"></span></label>
        </div>
      </div>
    `;
  }
  if (section === 'night') {
    return `
      <div class="settings-section">
        <div class="settings-section__label">Тема оформления</div>
        <div class="settings-row">
          <div class="settings-row__left"><span class="settings-row__icon">🌙</span><div class="settings-row__label">Ночной режим</div></div>
          <label class="toggle"><input type="checkbox" checked><span class="toggle-slider"></span></label>
        </div>
        <div class="settings-row">
          <div class="settings-row__left"><span class="settings-row__icon">🔵</span><div class="settings-row__label">Цвет акцента</div></div>
          <input type="color" value="#29A9EB" style="width:36px;height:36px;border:none;border-radius:50%;cursor:pointer;background:none">
        </div>
      </div>
    `;
  }
  if (section === 'saved') {
    return `<p style="color:#8b9299;padding:20px 0;text-align:center">Сохранённые сообщения пусты</p>`;
  }
  if (section === 'newGroup') {
    return `
      <div class="settings-section">
        <div class="settings-section__label">Название группы</div>
        <input placeholder="Введите название..." style="width:100%;background:#1e2a36;border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:12px 14px;color:#e8eaed;font-family:inherit;font-size:0.9rem;outline:none"/>
      </div>
      <div class="settings-section">
        <div class="settings-section__label">Добавить участников</div>
        ${CHATS.filter(c => c.type === 'personal').map(c => `
          <div class="settings-row">
            <div class="settings-row__left">
              <span style="width:36px;height:36px;border-radius:50%;background:${c.color};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.9rem">${c.avatar}</span>
              <div class="settings-row__label">${c.name}</div>
            </div>
            <input type="checkbox" style="width:18px;height:18px;cursor:pointer;accent-color:#29A9EB">
          </div>
        `).join('')}
      </div>
      <button style="width:100%;background:#29A9EB;color:#fff;border-radius:12px;padding:14px;font-weight:800;font-size:1rem;margin-top:8px" onclick="alert('Группа создана!')">Создать группу</button>
    `;
  }
  return '';
}

function toggleProxy(el) {
  STATE.proxyActive = el.checked;
  const label = document.getElementById('proxyLabel');
  const dot = document.querySelector('.proxy-dot');
  if (label) label.textContent = STATE.proxyActive ? 'Прокси активен' : 'Прокси отключён';
  if (dot) dot.style.background = STATE.proxyActive ? '#4CD964' : '#ff453a';
}

function selectProxy(idx) {
  PROXY_SERVERS.forEach((s, i) => s.active = i === idx);
  document.getElementById('settingsContent').innerHTML = renderSettings('proxy-settings');
  const label = document.getElementById('proxyLabel');
  if (label) label.textContent = `Прокси: ${PROXY_SERVERS[idx].host.split('.')[0].toUpperCase()}`;
}

function addCustomProxy() {
  const host = document.getElementById('customProxyHost')?.value;
  const port = document.getElementById('customProxyPort')?.value;
  if (!host || !port) { alert('Введите хост и порт'); return; }
  PROXY_SERVERS.push({ host, port: parseInt(port), ping: '??', active: false });
  document.getElementById('settingsContent').innerHTML = renderSettings('proxy-settings');
  alert(`Прокси ${host}:${port} добавлен!`);
}

// ===== CALL =====
function startCall() {
  if (!STATE.currentChatId) return;
  const chat = CHATS.find(c => c.id === STATE.currentChatId);
  if (!chat || chat.type !== 'personal') return;
  document.getElementById('callAvatar').textContent = chat.avatar;
  document.getElementById('callAvatar').style.background = chat.color;
  document.getElementById('callName').textContent = chat.name;
  document.getElementById('callStatus').textContent = 'Соединение через прокси...';
  document.getElementById('callTimer').style.display = 'none';
  document.getElementById('callOverlay').style.display = 'flex';
  STATE.callSeconds = 0;
  setTimeout(() => {
    document.getElementById('callStatus').textContent = 'Идёт разговор';
    document.getElementById('callTimer').style.display = '';
    STATE.callTimer = setInterval(() => {
      STATE.callSeconds++;
      const m = Math.floor(STATE.callSeconds / 60).toString().padStart(2, '0');
      const s = (STATE.callSeconds % 60).toString().padStart(2, '0');
      document.getElementById('callTimer').textContent = `${m}:${s}`;
    }, 1000);
  }, 2000);
}

function endCall() {
  clearInterval(STATE.callTimer);
  document.getElementById('callOverlay').style.display = 'none';
}

function toggleMute() {
  STATE.muted = !STATE.muted;
  const btn = document.querySelector('.call-btn--mute');
  btn.style.background = STATE.muted ? 'rgba(255,69,58,0.3)' : 'rgba(255,255,255,0.1)';
}

function toggleSpeaker() {
  STATE.speakerOn = !STATE.speakerOn;
  const btn = document.querySelector('.call-btn--speaker');
  btn.style.background = STATE.speakerOn ? 'rgba(41,169,235,0.3)' : 'rgba(255,255,255,0.1)';
}

// ===== UTILS =====
function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return text.replace(/[&<>"']/g, m => map[m]);
}

function shakeEl(el) {
  el.style.animation = 'none';
  el.style.transition = 'transform 0.1s';
  let i = 0;
  const shake = () => {
    el.style.transform = `translateX(${i % 2 === 0 ? -6 : 6}px)`;
    if (++i < 8) setTimeout(shake, 60);
    else { el.style.transform = ''; }
  };
  shake();
}

// ===== KEYBOARD =====
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (document.getElementById('callOverlay').style.display !== 'none') endCall();
    else if (document.getElementById('sideMenu').classList.contains('open')) toggleSideMenu();
  }
});
