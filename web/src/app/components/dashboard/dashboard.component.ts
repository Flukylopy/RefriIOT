import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { interval, Subscription, switchMap, catchError, of } from 'rxjs';
import { SensorService, Lectura } from '../../services/sensor.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  data: Lectura | null = null;
  ultimaActualizacion: Date | null = null;
  sinConexion = false;
  private poller?: Subscription;

  constructor(private svc: SensorService) {}

  ngOnInit() {
    this.fetch();
    this.poller = interval(3000)
      .pipe(switchMap(() => this.svc.getLatest().pipe(catchError(() => of(undefined)))))
      .subscribe(d => this.handle(d));
  }

  fetch() {
    this.svc.getLatest().pipe(catchError(() => of(undefined))).subscribe(d => this.handle(d));
  }

  private handle(d: Lectura | null | undefined) {
    if (d === undefined) { this.sinConexion = true; return; }
    this.sinConexion = false;
    if (d) { this.data = d; this.ultimaActualizacion = new Date(); }
  }

  ngOnDestroy() { this.poller?.unsubscribe(); }

  get tempClass()   { return this.data?.temperatura != null && this.data.temperatura > 40 ? 'card-danger'  : 'card-ok'; }
  get gasClass()    { return this.data?.gas          != null && this.data.gas > 2000       ? 'card-danger'  : 'card-ok'; }
  get puertaClass() { return this.data?.puerta_abierta ? 'card-warning' : 'card-ok'; }
}
