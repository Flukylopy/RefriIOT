const jwt = require('jsonwebtoken');

const JWT_SECRET  = process.env.JWT_SECRET  || 'refri_iot_secret_dev';
const ESP32_KEY   = process.env.ESP32_API_KEY || 'refri-iot-esp32-key-2024';

module.exports = (req, res, next) => {
  // ESP32 se autentica con API key estática en header
  if (req.headers['x-api-key'] === ESP32_KEY) return next();

  // Web y mobile usan JWT Bearer
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ error: 'No autorizado' });

  try {
    req.user = jwt.verify(auth.slice(7), JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
};
