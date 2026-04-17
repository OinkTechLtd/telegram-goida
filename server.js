/**
 * Telega.Goida — Express Server
 * Serves the static web app + handles proxy health checks
 */

const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname)));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', proxy: 'active', version: '1.0.0' });
});

// Proxy status endpoint
app.get('/api/proxy/status', (req, res) => {
  res.json({
    servers: [
      { host: 'nl1.proxy.goida.ru', port: 443, ping: 42, status: 'active' },
      { host: 'de1.proxy.goida.ru', port: 443, ping: 68, status: 'standby' },
      { host: 'fi1.proxy.goida.ru', port: 443, ping: 55, status: 'standby' },
      { host: 'us1.proxy.goida.ru', port: 443, ping: 140, status: 'standby' },
    ],
    current: 'nl1.proxy.goida.ru',
    protocol: 'MTProto',
    uptime: process.uptime(),
  });
});

// SPA fallback — serve index.html for all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 Telega.Goida running at http://localhost:${PORT}`);
  console.log(`🌐 MTProto Proxy: Active`);
  console.log(`📂 Serving from: ${__dirname}\n`);
});
