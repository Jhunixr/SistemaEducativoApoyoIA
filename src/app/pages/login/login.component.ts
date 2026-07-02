import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, PasswordModule, CardModule, MessageModule],
  template: `
    <div class="login-container">
      <div class="login-left">
        <div class="left-content">
          <div class="brand-section">
            <div class="brand-logo">
              <span class="logo-plus">+</span>
            </div>
            <h1 class="brand-title">TP+Class</h1>
            <p class="brand-subtitle">Tu plataforma académica inteligente</p>
          </div>
          <div class="feature-cards">
            <div class="feature-card" style="transform: translateX(-8px) rotate(-1deg);">
              <span class="feature-icon">📚</span>
              <span class="feature-label">Cursos virtuales</span>
            </div>
            <div class="feature-card" style="transform: translateX(10px) rotate(1.5deg);">
              <span class="feature-icon">🤖</span>
              <span class="feature-label">Asistente SIRA-IA</span>
            </div>
            <div class="feature-card" style="transform: translateX(-4px);">
              <span class="feature-icon">📊</span>
              <span class="feature-label">Dashboard interactivo</span>
            </div>
          </div>
          <div class="brand-footer">© 2026 UTP+Class. Todos los derechos reservados.</div>
        </div>
      </div>
      <div class="login-right">
        <p-card styleClass="login-card">
          <div class="card-header">
            <div class="avatar-circle">
              <i class="pi pi-lock"></i>
            </div>
            <h2 class="card-title">Iniciar Sesión</h2>
            <p class="card-subtitle">Ingresa tus credenciales para acceder</p>
          </div>
          <div class="form-body">
            <div class="field">
              <label for="codigo" class="field-label">Código</label>
              <span class="p-input-icon-left input-wrapper">
                <i class="pi pi-user"></i>
                <input id="codigo" type="text" pInputText [(ngModel)]="codigo" placeholder="Ingresa tu código" class="field-input" />
              </span>
            </div>
            <div class="field">
              <label for="password" class="field-label">Contraseña</label>
              <p-password
                id="password"
                [(ngModel)]="password"
                [feedback]="false"
                [toggleMask]="true"
                placeholder="Ingresa tu contraseña"
                styleClass="password-field"
                inputStyleClass="password-input"
              ></p-password>
            </div>
            <div class="field">
              <label for="rol" class="field-label">Rol</label>
              <select id="rol" [(ngModel)]="rol" class="field-select">
                <option value="Estudiante">Estudiante</option>
                <option value="Docente">Docente</option>
                <option value="Administrador">Administrador</option>
              </select>
            </div>
            <p-message *ngIf="error" severity="error" [text]="error" styleClass="error-msg"></p-message>
            <button pButton type="button" label="Iniciar Sesión" class="submit-btn" [loading]="loading" (click)="onLogin()"></button>
            <div class="demo-hint">
              <i class="pi pi-info-circle"></i>
              Demo: <strong>U22345678</strong> / <strong>123456</strong> (Estudiante)
            </div>
          </div>
        </p-card>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; }
    .login-container {
      display: flex; min-height: 100vh;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }
    .login-left {
      flex: 1;
      background: linear-gradient(135deg, #e53935 0%, #c62828 50%, #8e0000 100%);
      display: flex; align-items: center; justify-content: center;
      position: relative; overflow: hidden; padding: 3rem;
    }
    .login-left::before {
      content: ''; position: absolute;
      width: 600px; height: 600px; border-radius: 50%;
      background: rgba(255,255,255,0.04);
      top: -200px; right: -150px;
    }
    .login-left::after {
      content: ''; position: absolute;
      width: 400px; height: 400px; border-radius: 50%;
      background: rgba(255,255,255,0.04);
      bottom: -150px; left: -100px;
    }
    .left-content {
      position: relative; z-index: 2;
      text-align: center; color: #fff;
      max-width: 420px; width: 100%;
    }
    .brand-section { margin-bottom: 3rem; }
    .brand-logo {
      width: 84px; height: 84px; border-radius: 22px;
      background: rgba(255,255,255,0.12);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 1.5rem;
      box-shadow: 0 8px 32px rgba(0,0,0,0.12);
    }
    .logo-plus {
      font-size: 2.8rem; font-weight: 800; color: #fff;
      text-shadow: 0 2px 12px rgba(0,0,0,0.15);
    }
    .brand-title {
      font-size: 3rem; font-weight: 800; margin: 0 0 0.5rem;
      letter-spacing: -0.5px;
      text-shadow: 0 2px 16px rgba(0,0,0,0.15);
    }
    .brand-subtitle {
      font-size: 1.1rem; opacity: 0.9; margin: 0;
      font-weight: 300; letter-spacing: 0.3px;
    }
    .feature-cards {
      display: flex; flex-direction: column; gap: 1rem;
      margin-bottom: 3rem;
    }
    .feature-card {
      background: rgba(255,255,255,0.1);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 12px;
      padding: 1rem 1.25rem;
      display: flex; align-items: center; gap: 0.85rem;
      color: #fff; font-size: 1rem; font-weight: 500;
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .feature-card:hover {
      transform: translateY(-2px) !important;
      box-shadow: 0 8px 32px rgba(0,0,0,0.15);
    }
    .feature-icon { font-size: 1.4rem; }
    .feature-label { font-size: 0.95rem; opacity: 0.9; }
    .brand-footer {
      font-size: 0.75rem; opacity: 0.5;
    }
    .login-right {
      flex: 1;
      display: flex; align-items: center; justify-content: center;
      background: #f5f5f5; padding: 2rem;
    }
    .login-card {
      width: 100%; max-width: 420px;
      border-radius: 16px !important;
      box-shadow: 0 8px 40px rgba(0,0,0,0.08) !important;
    }
    :host ::ng-deep .login-card .p-card-body { padding: 2rem; }
    :host ::ng-deep .login-card .p-card-content { padding: 0; }
    .card-header {
      text-align: center; margin-bottom: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid #f0f0f0;
    }
    .avatar-circle {
      width: 56px; height: 56px; border-radius: 50%;
      background: linear-gradient(135deg, #e53935, #c62828);
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 1rem;
      box-shadow: 0 4px 16px rgba(229,57,53,0.25);
    }
    .avatar-circle .pi-lock {
      font-size: 1.3rem; color: #fff;
    }
    .card-title {
      font-size: 1.4rem; font-weight: 700;
      color: #222; margin: 0 0 0.3rem;
    }
    .card-subtitle {
      font-size: 0.85rem; color: #888; margin: 0;
    }
    .form-body { display: flex; flex-direction: column; gap: 1rem; }
    .field { display: flex; flex-direction: column; gap: 0.35rem; }
    .field-label {
      font-size: 0.85rem; font-weight: 600; color: #444;
    }
    .input-wrapper { width: 100%; }
    .field-input { width: 100% !important; }
    .password-field { width: 100%; }
    .password-input { width: 100% !important; }
    .field-select {
      width: 100%; padding: 0.65rem 0.9rem; border-radius: 8px;
      border: 1px solid #d1d5db; background: #fff; font-size: 0.9rem;
      color: #333; outline: none; transition: border-color 0.2s;
      cursor: pointer; appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23666' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
      background-repeat: no-repeat; background-position: right 0.75rem center;
    }
    .field-select:focus { border-color: #e53935; box-shadow: 0 0 0 3px rgba(229,57,53,0.1); }
    .error-msg { width: 100%; }
    .submit-btn { width: 100%; }
    .demo-hint {
      display: flex; align-items: center; justify-content: center; gap: 0.4rem;
      font-size: 0.78rem; color: #999; margin-top: 0.25rem;
    }
    .demo-hint .pi { font-size: 0.75rem; }
    @media (max-width: 820px) {
      .login-container { flex-direction: column; }
      .login-left { padding: 2rem; min-height: auto; }
      .brand-title { font-size: 2.2rem; }
      .brand-section { margin-bottom: 0; }
      .feature-cards { display: none; }
      .brand-footer { display: none; }
      .login-right { padding: 1.5rem; }
    }
    @media (max-width: 480px) {
      .login-left { padding: 1.5rem; }
      .brand-logo { width: 60px; height: 60px; }
      .logo-plus { font-size: 2rem; }
      .brand-title { font-size: 1.8rem; }
      .brand-subtitle { font-size: 0.95rem; }
    }
  `]
})
export class LoginComponent {
  codigo = 'U22345678';
  password = '123456';
  rol = 'Estudiante';
  loading = false;
  error = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(): void {
    this.error = '';
    this.loading = true;

    setTimeout(() => {
      const success = this.authService.login(this.codigo, this.password, this.rol);
      this.loading = false;
      if (success) {
        this.router.navigate(['/dashboard']);
      } else {
        this.error = 'Credenciales incorrectas. Verifica tu código, contraseña y rol.';
      }
    }, 1200);
  }
}
