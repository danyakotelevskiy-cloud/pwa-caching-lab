# DevPulse — Практическая работа №4.6 (PWA, Web App Manifest, Service Worker)

Учебный PWA-проект с манифестом `manifest.webmanifest`, автономной страницей `offline.html` и ручной реализацией трёх стратегий кэширования в `public/sw.js`.

## Структура проекта

- `server.js` — Express-сервер (раздача статики `public/`, эндпоинты `GET /api/news` и `GET /api/tips` с искусственной задержкой 700 мс).
- `public/manifest.webmanifest` — Web App Manifest (`DevPulse`, `display: standalone`, иконки `192x192` и `512x512`).
- `public/sw.js` — Service Worker в корне `public/`:
  - `install`: прекэш App Shell в `static-v1` + `skipWaiting()`;
  - `activate`: удаление устаревших версий кэша + `clients.claim()`;
  - `fetch`:
    - навигация (`request.mode === 'navigate'`) → сеть / кэш / `offline.html`;
    - `/api/news` → **Network-First** (с фоллбэком 503 JSON при пустом кэше в офлайне);
    - `/api/tips` → **Stale-While-Revalidate** (`event.waitUntil` фонового обновления `runtime-v1`);
    - статика (`CSS`, `JS`, иконки, манифест) → **Cache-First** (`static-v1`).
- `public/offline.html` — автономная страница для незакэшированных маршрутов в офлайне.
- `public/app.js`, `public/index.html`, `public/styles.css` — клиентский интерфейс с индикатором сети, статусом SW, кнопкой «Обновить данные» и перехватом `beforeinstallprompt`.

## Запуск

```bash
npm install
npm start
```

Приложение запускается на `http://localhost:3000`.
Для режима разработки:

```bash
npm run dev
```

## Сценарии проверки в DevTools

1. **Manifest**: `Application → Manifest` — проверка имени, `standalone`, иконок `192x192` и `512x512`.
2. **Версионирование SW**: `Application → Cache Storage` (`static-v1`, `runtime-v1`). При смене `CACHE_VERSION` на `'v2'` и обновлении страницы старый кэш удаляется автоматически.
3. **Стратегии кэширования**: кнопка «Обновить данные» показывает мгновенный ответ `/api/tips` из кэша (SWR) и свежее время для `/api/news` (Network-First).
4. **Offline**: при включении `Offline` в `Network` главная страница открывается по `F5` с кэшированными новостями и советами, а переход на `/unknown-page` отдаёт `offline.html`.
