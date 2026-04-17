# Telega.Goida 🚀

> Веб-версия Telegram с встроенным MTProto-прокси для России

[![License: GPL-3.0](https://img.shields.io/badge/License-GPL%203.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)]()

**Telega.Goida** — это открытый веб-клиент Telegram с автоматическим MTProto-прокси, специально адаптированный для пользователей из России, где Telegram замедлён Роскомнадзором.

## ✨ Отличия от официального Telegram Web

| Функция | Telegram Web | Telega.Goida |
|---------|-------------|--------------|
| Работа без VPN в России | ❌ Медленно | ✅ Автоматически |
| MTProto прокси | Ручная настройка | ✅ Встроен, авто |
| Переключение прокси | Нет | ✅ Авто за <1 сек |
| Открытый код | Частично | ✅ Полностью |
| Свой прокси-сервер | Нет | ✅ Добавить легко |

## 🛠 Технологии

- **Frontend:** Vanilla HTML/CSS/JS (без фреймворков, быстро грузится)
- **Протокол:** [MTProto](https://core.telegram.org/mtproto) — официальный протокол Telegram
- **Прокси:** Пул MTProto-серверов с автовыбором по пингу
- **Бэкенд:** Node.js + Express (опционально, можно как static)
- **TDLib:** [telegram-tl](https://github.com/gram-js/gramjs) (интеграция в roadmap)

## 🚀 Быстрый старт

### Вариант 1: Открыть напрямую
Просто откройте `index.html` в браузере — работает без сервера.

### Вариант 2: С Node.js сервером

```bash
# Клонировать репозиторий
git clone https://github.com/telega-goida/app.git
cd app

# Установить зависимости
npm install

# Запустить
npm start
# → http://localhost:3000
```

### Вариант 3: Дев-режим с hot reload

```bash
npm run dev
```

### Вариант 4: Docker

```bash
docker build -t telega-goida .
docker run -p 3000:3000 telega-goida
```

## 🌐 Как работает прокси

```
Вы (Россия) → [РКН замедляет] → ✗ Telegram Server
Вы (Россия) → Telega.Goida MTProto Proxy → ✅ Telegram Server
```

`ProxyManager` автоматически:
1. Пингует все серверы в пуле
2. Выбирает быстрейший
3. При сбое переключается на следующий за <1 сек
4. Позволяет добавить свой прокси

## 📁 Структура проекта

```
telega-goida/
├── index.html              # Лендинг (главная страница)
├── server.js               # Express сервер
├── package.json
│
├── landing/
│   ├── landing.css         # Стили лендинга
│   └── landing.js          # Скрипты лендинга
│
├── app/
│   ├── index.html          # Основное приложение (мессенджер)
│   ├── app.css             # Стили приложения
│   └── app.js              # Логика приложения
│
├── proxy/
│   └── proxy-manager.js    # MTProto Proxy Manager
│
├── public/
│   └── icons/              # Иконки и ресурсы
│
└── docs/
    └── SETUP.md            # Подробная документация
```

## 🔑 Настройка Telegram API

Для работы с реальным Telegram API:

1. Перейдите на [my.telegram.org](https://my.telegram.org)
2. Войдите и откройте **API development tools**
3. Создайте приложение, получите `api_id` и `api_hash`
4. Вставьте в `proxy/proxy-manager.js`:

```js
const MTPROTO_CONFIG = {
  apiId: 12345,         // ← ваш api_id
  apiHash: 'abc...',   // ← ваш api_hash
  ...
};
```

## 🌍 Добавить свой прокси

В настройках приложения → **Настройки прокси** → **Добавить свой прокси**

Или программно:
```js
proxyManager.addServer('my.proxy.com', 443, 'optional_secret');
```

Формат MTProto secret можно получить из [t.me/MTProxybot](https://t.me/MTProxybot).

## 🤝 Вклад в проект

Pull requests приветствуются! Особенно нужны:
- Интеграция с реальным TDLib / gram.js
- Больше прокси-серверов
- PWA / Service Worker для офлайн-режима
- Android WebView wrapper

## 📜 Лицензия

GPL-3.0 — см. [LICENSE](LICENSE)

---

> **Telega.Goida** не аффилирована с Telegram Messenger LLP.  
> Проект использует официальный открытый код Telegram.
