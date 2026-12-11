const netStatusEl = document.getElementById('net-status');
const swStatusEl = document.getElementById('sw-status');
const refreshBtnEl = document.getElementById('refresh-btn');
const installBtnEl = document.getElementById('install-btn');

const newsTimeEl = document.getElementById('news-time');
const newsLatencyEl = document.getElementById('news-latency');
const newsListEl = document.getElementById('news-list');

const tipsTimeEl = document.getElementById('tips-time');
const tipsLatencyEl = document.getElementById('tips-latency');
const tipsListEl = document.getElementById('tips-list');

let deferredPrompt = null;

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = String(value);
  return div.innerHTML;
}

function formatServerTime(isoString) {
  if (!isoString) {
    return 'нет данных';
  }
  return new Date(isoString).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function updateNetworkIndicator() {
  const online = navigator.onLine;
  netStatusEl.textContent = online ? 'Онлайн' : 'Вы офлайн';
  netStatusEl.className = online ? 'badge badge-online' : 'badge badge-offline';
}

async function loadNews() {
  const startedAt = performance.now();
  try {
    const response = await fetch('/api/news');
    const elapsedMs = Math.round(performance.now() - startedAt);
    const data = await response.json();

    newsLatencyEl.textContent = `(${elapsedMs} мс)`;
    newsTimeEl.textContent = formatServerTime(data.serverTime);

    if (data.offline || !Array.isArray(data.items) || data.items.length === 0) {
      newsListEl.innerHTML =
        '<div class="empty-notice">Сеть недоступна, а новости ещё не сохранены в кэше.</div>';
      return;
    }

    newsListEl.innerHTML = data.items
      .map(
        (item) => `
          <article class="item-card">
            <span class="item-tag">${escapeHtml(item.category)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.summary)}</p>
          </article>
        `
      )
      .join('');
  } catch {
    newsListEl.innerHTML =
      '<div class="empty-notice">Ошибка загрузки новостей.</div>';
  }
}

async function loadTips() {
  const startedAt = performance.now();
  try {
    const response = await fetch('/api/tips');
    const elapsedMs = Math.round(performance.now() - startedAt);
    const data = await response.json();

    tipsLatencyEl.textContent = `(${elapsedMs} мс)`;
    tipsTimeEl.textContent = formatServerTime(data.updatedAt);

    if (data.offline || !Array.isArray(data.items) || data.items.length === 0) {
      tipsListEl.innerHTML =
        '<div class="empty-notice">Сеть недоступна, а шпаргалки ещё не сохранены в кэше.</div>';
      return;
    }

    tipsListEl.innerHTML = data.items
      .map(
        (item) => `
          <article class="item-card">
            <span class="item-tag">${escapeHtml(item.topic)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.text)}</p>
          </article>
        `
      )
      .join('');
  } catch {
    tipsListEl.innerHTML =
      '<div class="empty-notice">Ошибка загрузки шпаргалок.</div>';
  }
}

async function refreshAllData() {
  refreshBtnEl.disabled = true;
  try {
    await Promise.all([loadNews(), loadTips()]);
  } finally {
    refreshBtnEl.disabled = false;
  }
}

// Перехват события установки PWA
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event;
  installBtnEl.hidden = false;
});

installBtnEl.addEventListener('click', async () => {
  if (!deferredPrompt) {
    return;
  }
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtnEl.hidden = true;
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  installBtnEl.hidden = true;
  swStatusEl.textContent = 'PWA установлено';
});

window.addEventListener('online', () => {
  updateNetworkIndicator();
  refreshAllData();
});

window.addEventListener('offline', updateNetworkIndicator);
refreshBtnEl.addEventListener('click', refreshAllData);

// Регистрация Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      swStatusEl.textContent = `SW активен (scope: ${new URL(reg.scope).pathname})`;
      swStatusEl.className = 'badge badge-online';
    } catch (err) {
      swStatusEl.textContent = `SW ошибка: ${err.message}`;
      swStatusEl.className = 'badge badge-offline';
    }
  });
} else {
  swStatusEl.textContent = 'SW не поддерживается';
  swStatusEl.className = 'badge badge-offline';
}

updateNetworkIndicator();
refreshAllData();
