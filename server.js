import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = process.env.PORT || 3000;

const NEWS_ITEMS = [
  {
    id: 1,
    title: 'Service Worker и предсказуемый оффлайн в веб-приложениях',
    category: 'PWA',
    summary: 'Разбираем жизненный цикл install, activate, fetch и безопасное версионирование Cache Storage.',
  },
  {
    id: 2,
    title: 'Web App Manifest: требования Chromium к установке PWA',
    category: 'Frontend',
    summary: 'Какие поля в manifest.webmanifest и размеры PNG-иконок нужны для события beforeinstallprompt.',
  },
  {
    id: 3,
    title: 'Network-First vs Stale-While-Revalidate для REST API',
    category: 'Архитектура',
    summary: 'Когда пользователю критична свежесть данных, а когда важнее мгновенный отклик интерфейса.',
  },
  {
    id: 4,
    title: 'Почему важно клонировать Response перед cache.put()',
    category: 'Browser API',
    summary: 'Поток тела ответа читается только один раз — используем response.clone() без ошибок runtime.',
  },
  {
    id: 5,
    title: 'Express 5: быстрая раздача статики и JSON-маршрутов',
    category: 'Backend',
    summary: 'Минимальный локальный сервер для тестирования PWA в защищённом контексте localhost.',
  },
  {
    id: 6,
    title: 'Навигационный fallback и страница offline.html',
    category: 'UX',
    summary: 'Как не показывать стандартного динозавра браузера при переходе на неизвестный маршрут без сети.',
  },
  {
    id: 7,
    title: 'Область видимости (Scope) Service Worker на практике',
    category: 'PWA',
    summary: 'Почему файл sw.js необходимо размещать в корне public/, а не внутри вложенных подпапок.',
  },
];

const TIPS_ITEMS = [
  {
    id: 101,
    title: 'Проверяйте response.ok перед записью в кэш',
    topic: 'Кэширование',
    text: 'Не сохраняйте ответы со статусами 404 или 500 — иначе сломанный ответ останется в Cache Storage.',
  },
  {
    id: 102,
    title: 'Фильтруйте не-GET и сторонние схемы в fetch',
    topic: 'Безопасность',
    text: 'Cache API работает только с GET-запросами HTTP/HTTPS; chrome-extension:// и POST необходимо пропускать.',
  },
  {
    id: 103,
    title: 'Используйте event.waitUntil() для фоновой ревалидации',
    topic: 'Stale-While-Revalidate',
    text: 'Браузер не усыпит Service Worker, пока не завершится фоновое обновление кэша.',
  },
  {
    id: 104,
    title: 'Атомарность cache.addAll() на этапе install',
    topic: 'App Shell',
    text: 'Если хотя бы один URL в массиве APP_SHELL вернёт 404, установка Service Worker полностью отменится.',
  },
  {
    id: 105,
    title: 'Очищайте устаревшие кэши в activate',
    topic: 'Версионирование',
    text: 'Сравнивайте caches.keys() со списком актуальных кэшей и удаляйте старые версии.',
  },
];

const app = express();

app.use(
  express.static(PUBLIC_DIR, {
    setHeaders(res, filePath) {
      if (filePath.endsWith('.webmanifest')) {
        res.type('application/manifest+json');
      }
    },
  })
);

app.get('/api/news', (_req, res) => {
  res.json({
    serverTime: new Date().toISOString(),
    items: NEWS_ITEMS,
  });
});

app.get('/api/tips', (_req, res) => {
  // Искусственная задержка 700 мс для наглядной демонстрации Stale-While-Revalidate
  setTimeout(() => {
    res.json({
      updatedAt: new Date().toISOString(),
      items: TIPS_ITEMS,
    });
  }, 700);
});

export function startServer(port = PORT) {
  return app.listen(port, () => {
    console.log(`DevPulse PWA server listening on http://localhost:${port}`);
  });
}

if (process.argv[1] === __filename) {
  startServer();
}

export { app };
