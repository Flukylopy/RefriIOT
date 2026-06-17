import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { HistorialComponent } from './components/historial/historial.component';
import { AlertasComponent }   from './components/alertas/alertas.component';
import { LoginComponent }     from './components/login/login.component';
import { authGuard }          from './guards/auth.guard';

export const routes: Routes = [
  { path: '',          redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login',     component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'historial', component: HistorialComponent, canActivate: [authGuard] },
  { path: 'alertas',   component: AlertasComponent,   canActivate: [authGuard] },
];
