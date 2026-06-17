import { Component, OnInit, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { SensorService, Lectura } from '../../services/sensor.service';

Chart.register(...registerables);

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './historial.component.html',
  styleUrls: ['./historial.component.css']
})
export class HistorialComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('tempCanvas') tempRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('humCanvas')  humRef!:  ElementRef<HTMLCanvasElement>;

  lecturas: Lectura[] = [];
  private tempChart?: Chart;
  private humChart?: Chart;
  private pendingData?: Lectura[];

  constructor(private svc: SensorService) {}

  ngOnInit() {
    this.svc.getHistory(60).subscribe(data => {
      this.lecturas = [...data].reverse(); // tabla: reciente primero
      this.pendingData = data;
      this.buildCharts(data);
    });
  }

  ngAfterViewInit() {
    if (this.pendingData) this.buildCharts(this.pendingData);
  }

  buildCharts(data: Lectura[]) {
    if (!this.tempRef || !this.humRef) return;

    const labels = data.map(d => {
      const t = new Date(d.created_at);
      return `${t.getHours()}:${String(t.getMinutes()).padStart(2,'0')}`;
    });

    const makeChart = (canvas: HTMLCanvasElement, label: string, datos: number[], color: string): Chart => {
      return new Chart(canvas, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label,
            data: datos,
            borderColor: color,
            backgroundColor: color + '22',
            borderWidth: 2,
            tension: 0.4,
            fill: true,
            pointRadius: 3,
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { position: 'top' } },
          scales: { x: { ticks: { maxTicksLimit: 10 } } }
        }
      });
    };

    this.tempChart?.destroy();
    this.humChart?.destroy();

    this.tempChart = makeChart(this.tempRef.nativeElement, 'Temperatura (°C)', data.map(d => d.temperatura), '#e53935');
    this.humChart  = makeChart(this.humRef.nativeElement,  'Humedad (%)',       data.map(d => d.humedad),    '#1e88e5');
  }

  ngOnDestroy() {
    this.tempChart?.destroy();
    this.humChart?.destroy();
  }
}
