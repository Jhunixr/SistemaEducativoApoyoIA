import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, PasswordModule, MessageModule],
  template: `
    <main class="login-page">
      <section class="login-card" aria-label="Inicio de sesion">
        <aside class="brand-panel">
          <div class="brand-top">
            <div class="brand-mark">+</div>
            <div class="brand-name">
              <h1>UTP+Class</h1>
              <p>Plataforma académica inteligente</p>
            </div>
          </div>

          <div class="brand-copy">
            <span class="eyebrow">Aula virtual</span>
            <h2>Organiza tus cursos y tareas en un solo lugar.</h2>
            <p>Accede al dashboard, revisa actividades y consulta a SIRA-IA sin salir de tu espacio académico.</p>
          </div>

          <div class="metric-row">
            <div class="metric">
              <strong>6</strong>
              <span>Cursos</span>
            </div>
            <div class="metric">
              <strong>24/7</strong>
              <span>SIRA-IA</span>
            </div>
            <div class="metric">
              <strong>90%</strong>
              <span>Avance</span>
            </div>
          </div>
        </aside>

        <section class="form-panel">
          <div class="form-heading">
            <div class="heading-copy">
              <span class="eyebrow">Bienvenido</span>
              <h2>Iniciar sesión</h2>
              <p>Ingresa con tus credenciales institucionales.</p>
            </div>
            <div class="lock-badge">
              <i class="pi pi-lock"></i>
            </div>
          </div>

          <form class="login-form" (ngSubmit)="onLogin()">
            <div class="field">
              <label for="codigo">Código</label>
              <div class="control">
                <i class="pi pi-user"></i>
                <input id="codigo" name="codigo" type="text" pInputText [(ngModel)]="codigo" placeholder="U22345678" autocomplete="username" />
              </div>
            </div>

            <div class="field">
              <label for="password">Contraseña</label>
              <div class="control password-control">
                <i class="pi pi-key"></i>
                <p-password
                  id="password"
                  name="password"
                  [(ngModel)]="password"
                  [feedback]="false"
                  [toggleMask]="true"
                  placeholder="Ingresa tu contraseña"
                  styleClass="password-field"
                  inputStyleClass="password-input"
                  autocomplete="current-password"
                ></p-password>
              </div>
            </div>

            <div class="field">
              <label for="rol">Rol</label>
              <div class="control select-control">
                <i class="pi pi-id-card"></i>
                <select id="rol" name="rol" [(ngModel)]="rol">
                  <option value="Estudiante">Estudiante</option>
                  <option value="Docente">Docente</option>
                  <option value="Administrador">Administrador</option>
                </select>
              </div>
            </div>

            <p-message *ngIf="error" severity="error" [text]="error" styleClass="error-msg"></p-message>

            <button
              pButton
              type="submit"
              label="Iniciar sesión"
              icon="pi pi-arrow-right"
              iconPos="right"
              class="submit-btn"
              [loading]="loading"
            ></button>

            <div class="demo-hint">
              <i class="pi pi-info-circle"></i>
              <span>Demo: <strong>U22345678</strong> / <strong>123456</strong></span>
            </div>
          </form>
        </section>
      </section>
    </main>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background: var(--bg-page);
    }

    .login-page {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
    }

    .login-card {
      width: min(100%, 920px);
      min-height: 560px;
      display: grid;
      grid-template-columns: minmax(300px, 0.95fr) minmax(360px, 1fr);
      background: #fff;
      border: 1px solid var(--border-color);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 18px 45px rgba(15, 23, 42, 0.10);
    }

    .brand-panel {
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 28px;
      padding: 32px;
      background: linear-gradient(135deg, #0f1a3e, #1a2d6d);
      color: #fff;
    }

    .brand-top,
    .form-heading {
      min-width: 0;
      display: flex;
      align-items: flex-start;
      gap: 16px;
    }

    .brand-top {
      align-items: center;
    }

    .brand-mark {
      width: 52px;
      height: 52px;
      flex: 0 0 auto;
      display: grid;
      place-items: center;
      border-radius: 12px;
      background: rgba(255,255,255,0.12);
      border: 1px solid rgba(255,255,255,0.20);
      font-size: 2rem;
      font-weight: 800;
      line-height: 1;
    }

    .brand-name,
    .heading-copy {
      min-width: 0;
    }

    .brand-top h1,
    .brand-copy h2,
    .form-heading h2 {
      margin: 0;
      letter-spacing: 0;
    }

    .brand-top h1 {
      font-size: 1.35rem;
      font-weight: 800;
      line-height: 1.1;
    }

    .brand-top p {
      margin: 4px 0 0;
      color: rgba(255,255,255,0.72);
      font-size: 0.82rem;
      line-height: 1.35;
      overflow-wrap: anywhere;
    }

    .brand-copy {
      max-width: 340px;
      min-width: 0;
    }

    .eyebrow {
      display: block;
      color: var(--color-accent);
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0;
      text-transform: uppercase;
      margin-bottom: 6px;
    }

    .brand-panel .eyebrow {
      color: #ffb4c0;
    }

    .brand-copy h2 {
      max-width: 13ch;
      font-size: clamp(1.55rem, 3vw, 2.15rem);
      font-weight: 800;
      line-height: 1.1;
    }

    .brand-copy p {
      margin: 14px 0 0;
      color: rgba(255,255,255,0.74);
      font-size: 0.9rem;
      line-height: 1.55;
    }

    .metric-row {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }

    .metric {
      min-width: 0;
      padding: 12px 10px;
      border-radius: 10px;
      background: rgba(255,255,255,0.10);
      border: 1px solid rgba(255,255,255,0.14);
      text-align: center;
    }

    .metric strong,
    .metric span {
      display: block;
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .metric strong {
      font-size: 1rem;
      line-height: 1.1;
    }

    .metric span {
      margin-top: 4px;
      color: rgba(255,255,255,0.70);
      font-size: 0.68rem;
    }

    .form-panel {
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 36px;
    }

    .form-heading {
      justify-content: space-between;
      padding-bottom: 18px;
      border-bottom: 1px solid var(--border-color);
      margin-bottom: 20px;
    }

    .form-heading h2 {
      color: var(--text-primary);
      font-size: 1.35rem;
      font-weight: 800;
      line-height: 1.2;
    }

    .form-heading p {
      color: var(--text-secondary);
      font-size: 0.86rem;
      margin: 4px 0 0;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    .lock-badge {
      width: 42px;
      height: 42px;
      flex: 0 0 auto;
      display: grid;
      place-items: center;
      border-radius: 10px;
      background: #fff1f2;
      color: var(--color-accent);
    }

    .login-form {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .field {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .field label {
      color: var(--text-primary);
      font-size: 0.8rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .control {
      position: relative;
      width: 100%;
      min-width: 0;
    }

    .control > .pi {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      font-size: 0.9rem;
      z-index: 2;
      pointer-events: none;
    }

    .control input,
    .control select {
      width: 100%;
      min-width: 0;
      height: 42px;
      border-radius: 8px;
      border: 1px solid var(--border-color);
      background: #fff;
      color: var(--text-primary);
      font-size: 0.9rem;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }

    .control input {
      padding-left: 38px;
      padding-right: 12px;
    }

    .control select {
      appearance: none;
      cursor: pointer;
      padding-left: 38px;
      padding-right: 40px;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2364748b' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 14px center;
    }

    .control input:focus,
    .control select:focus {
      border-color: var(--color-accent);
      box-shadow: 0 0 0 3px rgba(255,66,90,0.12);
    }

    .password-field {
      width: 100%;
      display: block;
    }

    :host ::ng-deep .password-field .p-password,
    :host ::ng-deep .password-field .p-inputwrapper,
    :host ::ng-deep .password-field .p-inputtext {
      width: 100%;
      display: block;
    }

    :host ::ng-deep .password-field .p-inputtext {
      height: 42px;
      padding-left: 38px;
      padding-right: 42px;
      border-radius: 8px;
      font-size: 0.9rem;
    }

    :host ::ng-deep .password-field .p-password-toggle-mask-icon {
      right: 12px;
      color: var(--text-muted);
    }

    .error-msg {
      width: 100%;
      min-width: 0;
    }

    .submit-btn {
      width: 100%;
      height: 44px;
      margin-top: 2px;
      border-radius: 8px;
      background: var(--color-accent) !important;
      border-color: var(--color-accent) !important;
      font-weight: 800;
    }

    .demo-hint {
      min-width: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      color: var(--text-muted);
      font-size: 0.78rem;
      line-height: 1.3;
      text-align: center;
    }

    .demo-hint span {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    @media (max-width: 820px) {
      .login-page {
        align-items: start;
        padding: 18px;
      }

      .login-card {
        min-height: 0;
        grid-template-columns: 1fr;
      }

      .brand-panel {
        padding: 22px;
        gap: 18px;
      }

      .brand-copy h2 {
        max-width: 100%;
        font-size: 1.35rem;
      }

      .brand-copy p {
        margin-top: 8px;
      }

      .form-panel {
        padding: 24px 22px 26px;
      }
    }

    @media (max-width: 480px) {
      .login-page {
        padding: 12px;
      }

      .login-card {
        border-radius: 12px;
      }

      .brand-panel {
        padding: 18px;
      }

      .brand-top {
        gap: 12px;
      }

      .brand-mark {
        width: 44px;
        height: 44px;
        border-radius: 10px;
        font-size: 1.7rem;
      }

      .brand-top h1 {
        font-size: 1.15rem;
      }

      .brand-copy {
        display: none;
      }

      .metric-row {
        gap: 6px;
      }

      .metric {
        padding: 9px 6px;
      }

      .metric strong {
        font-size: 0.86rem;
      }

      .metric span {
        font-size: 0.62rem;
      }

      .form-panel {
        padding: 20px 16px 22px;
      }

      .form-heading {
        gap: 12px;
      }

      .form-heading h2 {
        font-size: 1.18rem;
      }

      .lock-badge {
        width: 38px;
        height: 38px;
      }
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
