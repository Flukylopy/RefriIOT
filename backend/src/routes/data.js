const express = require('express');
const router = express.Router();
const pool = require('../db');

// ESP32 POST datos aquí cada 2 segundos
router.post('/', async (req, res) => {
  const { temperatura, humedad, gas, puerta_abierta, ventilador_on, led_on, buzzer_on } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO lecturas (temperatura, humedad, gas, puerta_abierta, ventilador_on, led_on, buzzer_on)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [temperatura, humedad, gas, puerta_abierta, ventilador_on, led_on, buzzer_on]
    );

    const alertas = [];
    if (temperatura > 40.0)  alertas.push(['TEMP_ALTA',     `Temperatura alta: ${temperatura}°C`]);
    if (gas > 2000)          alertas.push(['GAS_ELEVADO',   `Gas elevado: ${gas} unidades`]);
    if (puerta_abierta)      alertas.push(['PUERTA_ABIERTA','La puerta del refrigerador está abierta']);

    await Promise.all(
      alertas.map(([tipo, mensaje]) =>
        pool.query(`INSERT INTO alertas (tipo, mensaje) VALUES ($1, $2)`, [tipo, mensaje])
      )
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error guardando lectura:', err.message);
    res.status(500).json({ error: 'Error al guardar lectura' });
  }
});

// Última lectura (dashboard en tiempo real)
router.get('/latest', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM lecturas ORDER BY created_at DESC LIMIT 1`
    );
    res.json(result.rows[0] ?? null);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener lectura' });
  }
});

// Historial ordenado ascendente para graficar
router.get('/history', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 50, 500);
  try {
    const result = await pool.query(
      `SELECT * FROM (
        SELECT * FROM lecturas ORDER BY created_at DESC LIMIT $1
       ) sub ORDER BY created_at ASC`,
      [limit]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener historial' });
  }
});

module.exports = router;
