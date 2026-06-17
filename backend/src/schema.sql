CREATE TABLE IF NOT EXISTS usuarios (
  id            SERIAL PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  email         VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lecturas (
  id           SERIAL PRIMARY KEY,
  temperatura  DECIMAL(5,2),
  humedad      DECIMAL(5,2),
  gas          INTEGER,
  puerta_abierta BOOLEAN DEFAULT FALSE,
  ventilador_on  BOOLEAN DEFAULT FALSE,
  led_on         BOOLEAN DEFAULT FALSE,
  buzzer_on      BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alertas (
  id         SERIAL PRIMARY KEY,
  tipo       VARCHAR(50) NOT NULL,
  mensaje    TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lecturas_ts ON lecturas(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alertas_ts  ON alertas(created_at DESC);
