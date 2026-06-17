#define RELE_PIN 32

void setup() {
  Serial.begin(115200);
  pinMode(RELE_PIN, OUTPUT);
  Serial.println("Probando pin 32 — escucha 5 clics del relé");
  for (int i = 0; i < 5; i++) {
    Serial.print("Clic "); Serial.println(i + 1);
    digitalWrite(RELE_PIN, HIGH);
    delay(500);
    digitalWrite(RELE_PIN, LOW);
    delay(500);
  }
  Serial.println("Prueba terminada");
}

void loop() {}
