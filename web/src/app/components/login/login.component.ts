import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  modo: 'login' | 'register' = 'login';
  nombre  = '';
  email   = '';
  password = '';
  error   = '';
  cargando = false;

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    this.error = '';
    this.cargando = true;

    const obs = this.modo === 'login'
      ? this.auth.login(this.email, this.password)
      : this.auth.register(this.nombre, this.email, this.password);

    obs.subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err => {
        this.error = err.error?.error || 'Error de conexión';
        this.cargando = false;
      }
    });
  }
}
