#include <DHT.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// =====================
// CONFIGURACIÓN — EDITAR ANTES DE FLASHEAR
// =====================
const char* WIFI_SSID     = "IZZI-9B64";  // 2.4GHz — ESP32 no soporta 5GHz
const char* WIFI_PASSWORD = "F88B373A9B64";
const char* SERVER_URL    = "http://192.168.0.16:3000/api/data"; // IP de la PC con el backend

// Umbral de temperatura para activar ventilador
// Pruebas en temperatura ambiente → 28.0
// Uso real en refrigerador       → 8.0
#define TEMP_UMBRAL 40.0

// =====================
// PINES
// =====================
#define DHTPIN      13
#define DHTTYPE     DHT11
#define MQ135_PIN   34
#define REED_PIN    14
#define LED_PIN     25
#define BUZZER_PIN  26
#define RELE_PIN    32

DHT dht(DHTPIN, DHTTYPE);

// Genera tono sin usar tone() — evita conflicto con WiFi en ESP32
void beep(int freqHz, int durationMs) {
  long halfUs = 500000L / freqHz;
  unsigned long end = millis() + durationMs;
  while (millis() < end) {
    digitalWrite(BUZZER_PIN, HIGH);
    delayMicroseconds(halfUs);
    digitalWrite(BUZZER_PIN, LOW);
    delayMicroseconds(halfUs);
    yield(); // evita que el watchdog reinicie el ESP32
  }
}

// =====================
// SETUP
// =====================
void setup() {
  Serial.begin(115200);
  dht.begin();

  pinMode(REED_PIN,   INPUT_PULLUP);
  pinMode(LED_PIN,    OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(RELE_PIN,   OUTPUT);

  digitalWrite(RELE_PIN,   LOW);  // Relé activo LOW: LOW=energizado=NC abierto=fan OFF
  digitalWrite(LED_PIN,    LOW);
  digitalWrite(BUZZER_PIN, LOW);

  // Beep de prueba al arrancar — si no suena, revisar cableado del buzzer
  beep(2000, 200);
  delay(100);
  beep(2000, 200);

  Serial.println("=== Refrigerador Inteligente ===");
  Serial.print("Conectando WiFi");

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.print("WiFi conectado. IP del ESP32: ");
  Serial.println(WiFi.localIP());
  Serial.println("================================");
}

// =====================
// ENVÍO AL BACKEND
// =====================
void enviarDatos(float temp, float hum, int gas,
                 bool puerta, bool ventilador, bool led, bool buzzer) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[WiFi] Desconectado — saltando envío");
    return;
  }

  WiFiClient client;
  HTTPClient http;
  http.begin(client, SERVER_URL);
  http.setTimeout(10000);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-api-key", "refri-iot-esp32-key-2024");

  StaticJsonDocument<256> doc;
  doc["temperatura"]   = temp;
  doc["humedad"]       = hum;
  doc["gas"]           = gas;
  doc["puerta_abierta"] = puerta;
  doc["ventilador_on"] = ventilador;
  doc["led_on"]        = led;
  doc["buzzer_on"]     = buzzer;

  String body;
  serializeJson(doc, body);

  int code = http.POST(body);
  if (code == 201) {
    Serial.println("[HTTP] Datos enviados OK");
  } else {
    Serial.print("[HTTP] Error: ");
    Serial.println(code);
  }
  http.end();
}

// =====================
// LOOP
// =====================
void loop() {
  float temperatura = dht.readTemperature();
  float humedad     = dht.readHumidity();
  bool ventiladorOn = false;
  bool ledOn        = false;
  bool buzzerOn     = false;
  bool puertaAbierta = false;
  static bool puertaAnterior = false;

  // --- DHT11 ---
  if (isnan(temperatura) || isnan(humedad)) {
    Serial.println("Error leyendo DHT11");
  } else {
    Serial.print("Temperatura: ");
    Serial.print(temperatura);
    Serial.print(" °C | Humedad: ");
    Serial.print(humedad);
    Serial.println(" %");

    if (temperatura > TEMP_UMBRAL) {
      digitalWrite(RELE_PIN, LOW); // LOW activo: HIGH=desenergizado=NC cerrado=fan ON
      ventiladorOn = true;
      Serial.println("Ventilador: ENCENDIDO");
    } else {
      digitalWrite(RELE_PIN, LOW);  // LOW=energizado=NC abierto=fan OFF
      Serial.println("Ventilador: APAGADO");
  
    }
  }

  // --- MQ-135 ---
  int gas = analogRead(MQ135_PIN);
  Serial.print("MQ135: ");
  Serial.println(gas);

  if (gas > 900) {
    digitalWrite(LED_PIN, HIGH);
    beep(1500, 200); // beep de alerta de gas
    ledOn    = true;
    buzzerOn = true;
    Serial.println("ALERTA: Mala calidad del aire");
  } else {
    digitalWrite(LED_PIN, LOW);
  }

  // --- Reed Switch ---
  if (digitalRead(REED_PIN) == LOW) {
    Serial.println("Puerta: CERRADA");
  } else {
    puertaAbierta = true;
    Serial.println("Puerta: ABIERTA");
    if (!puertaAnterior) beep(2000, 300); // beep solo al abrir
  }

  puertaAnterior = puertaAbierta;

  // --- Enviar al backend ---
  if (!isnan(temperatura) && !isnan(humedad)) {
    enviarDatos(temperatura, humedad, gas,
                puertaAbierta, ventiladorOn, ledOn, buzzerOn);
  }

  Serial.println("-------------------------");
  delay(5000);
}
