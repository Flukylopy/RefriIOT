import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SensorService, Alerta } from '../../services/sensor.service';

const TIPO: Record<string, { icon: string; cls: string }> = {
  TEMP_ALTA:     { icon: '🌡️', cls: 'a-danger'  },
  GAS_ELEVADO:   { icon: '☁️', cls: 'a-warning' },
  PUERTA_ABIERTA:{ icon: '🚪', cls: 'a-info'    },
};

@Component({
  selector: 'app-alertas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alertas.component.html',
  styleUrls: ['./alertas.component.css']
})
export class AlertasComponent implements OnInit {
  alertas: Alerta[] = [];

  constructor(private svc: SensorService) {}

  ngOnInit() { this.svc.getAlertas(100).subscribe(a => this.alertas = a); }

  cfg(tipo: string) { return TIPO[tipo] ?? { icon: '⚠️', cls: 'a-default' }; }
}
