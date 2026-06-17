require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

const PWA_DIR = path.join(__dirname, '../../web/dist/web/browser');

app.use(cors());
app.use(express.json());

const authMiddleware = require('./middleware/auth');

app.use('/api/auth',   require('./routes/auth'));           // público
app.use('/api/data',   authMiddleware, require('./routes/data'));   // protegido
app.use('/api/alerts', authMiddleware, require('./routes/alerts')); // protegido
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Sirve la PWA de Angular
const fs = require('fs');
if (fs.existsSync(PWA_DIR)) {
  app.use(express.static(PWA_DIR));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api'))
      res.sendFile(path.join(PWA_DIR, 'index.html'));
  });
}

// Escucha en 0.0.0.0 para ser accesible desde ESP32 y celular en la misma red
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend corriendo en http://0.0.0.0:${PORT}`);
  console.log('Endpoints:');
  console.log(`  POST /api/data          <- ESP32 envía aquí`);
  console.log(`  GET  /api/data/latest   <- última lectura`);
  console.log(`  GET  /api/data/history  <- historial`);
  console.log(`  GET  /api/alerts        <- alertas`);
});
