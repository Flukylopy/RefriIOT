import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

// La web corre en la misma PC que el backend → localhost
// El ESP32 sí necesita la IP real (192.168.1.16) porque es otro dispositivo
const API = 'http://localhost:3000/api';

export interface Lectura {
  id: number;
  temperatura: number;
  humedad: number;
  gas: number;
  puerta_abierta: boolean;
  ventilador_on: boolean;
  led_on: boolean;
  buzzer_on: boolean;
  created_at: string;
}

export interface Alerta {
  id: number;
  tipo: string;
  mensaje: string;
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class SensorService {
  constructor(private http: HttpClient) {}

  getLatest()              { return this.http.get<Lectura>(`${API}/data/latest`); }
  getHistory(limit = 50)   { return this.http.get<Lectura[]>(`${API}/data/history?limit=${limit}`); }
  getAlertas(limit = 100)  { return this.http.get<Alerta[]>(`${API}/alerts?limit=${limit}`); }
}
