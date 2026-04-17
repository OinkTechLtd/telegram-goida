# Telega.Goida — Полная документация по настройке

## Требования

- Node.js 18+ (опционально, нужен только для сервера)
- Современный браузер (Chrome 90+, Firefox 88+, Safari 14+)

## Получение Telegram API ключей

1. Открыть https://my.telegram.org
2. Войти через Telegram
3. Перейти в **API development tools**
4. Заполнить форму (название приложения — любое)
5. Получить `App api_id` и `App api_hash`

## Настройка MTProto прокси сервера

### Способ 1: Использовать наши серверы
По умолчанию используются серверы Telega.Goida — ничего настраивать не нужно.

### Способ 2: Поднять свой сервер
Используйте официальный Docker образ от Telegram:

```bash
docker run -d \
  -p 443:443 \
  --name mtproto-proxy \
  telegrammessenger/proxy:latest \
  -p 443 \
  -s YOUR_SECRET
```

Или через `mtg` (современная реализация):
```bash
go install github.com/9seconds/mtg/v2@latest
mtg generate-secret tls myproxy.com
mtg run SECRET
```

### Получение секрета для fake-TLS
```
dd if=/dev/urandom bs=16 count=1 | xxd -ps
# → генерирует 32-символьный hex
# Для fake-TLS добавить 'ee' в начало: ee + hex
```

## Деплой на VPS

### Ubuntu/Debian

```bash
# Установить Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Клонировать
git clone https://github.com/telega-goida/app.git /var/www/telega-goida
cd /var/www/telega-goida
npm install --production

# PM2 (process manager)
npm install -g pm2
pm2 start server.js --name telega-goida
pm2 startup
pm2 save
```

### Nginx конфиг

```nginx
server {
    listen 80;
    server_name telega-goida.ru www.telega-goida.ru;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name telega-goida.ru;

    ssl_certificate /etc/letsencrypt/live/telega-goida.ru/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/telega-goida.ru/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Переменные окружения

```env
PORT=3000
NODE_ENV=production
TELEGRAM_API_ID=12345
TELEGRAM_API_HASH=abcdef123456
PROXY_DEFAULT=nl1.proxy.goida.ru:443
```

## Структура MTProto прокси пула

Файл `proxy/proxy-manager.js` содержит список серверов.
Добавьте свои серверы в массив `this.servers`:

```js
{ host: 'your.server.com', port: 443, secret: 'ee...', ping: null, ok: false }
```
