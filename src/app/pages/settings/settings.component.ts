import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { StorageService } from '../../core/services/storage.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings-page">
      <div class="settings-tabs">
        <button class="settings-tab" [class.active]="activeTab === 'perfil'" (click)="activeTab = 'perfil'">Perfil</button>
        <button class="settings-tab" [class.active]="activeTab === 'notificaciones'" (click)="activeTab = 'notificaciones'">Notificaciones</button>
      </div>

      <div *ngIf="activeTab === 'perfil'">
        <div class="settings-card">
          <h3>Información personal</h3>
          <div class="field-group">
            <label>Nombre</label>
            <input type="text" [(ngModel)]="profileName" />
          </div>
          <div class="field-group">
            <label>Carrera</label>
            <input type="text" [(ngModel)]="profileCareer" />
          </div>
          <button class="btn-primary" (click)="saveProfile()">Guardar cambios</button>
        </div>

        <div class="settings-card">
          <h3>Apariencia</h3>
          <div class="theme-row">
            <span>Modo {{ isDarkMode ? 'oscuro' : 'claro' }}</span>
            <div class="toggle-switch" [class.active]="isDarkMode" (click)="toggleTheme()">
              <div class="toggle-switch-dot"></div>
            </div>
          </div>
        </div>

        <div class="settings-card">
          <h3>Zona de peligro</h3>
          <div class="danger-actions">
            <button class="danger-btn" (click)="clearData()">Limpiar datos</button>
            <button class="danger-btn" (click)="logout()">Cerrar sesión</button>
          </div>
        </div>
      </div>

      <div *ngIf="activeTab === 'notificaciones'">
        <div class="settings-card">
          <h3>Preferencias de notificación</h3>
          <table class="notif-table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th class="toggle-cell">Web</th>
                <th class="toggle-cell">App</th>
                <th class="toggle-cell">Correo</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of notifTypes">
                <td>{{ item.label }}</td>
                <td class="toggle-cell">
                  <div class="toggle-btn" [class.active]="notifPrefs[item.key].web" [class.inactive]="!notifPrefs[item.key].web" (click)="toggleNotif(item.key, 'web')">
                    <div class="toggle-dot"></div>
                  </div>
                </td>
                <td class="toggle-cell">
                  <div class="toggle-btn" [class.active]="notifPrefs[item.key].app" [class.inactive]="!notifPrefs[item.key].app" (click)="toggleNotif(item.key, 'app')">
                    <div class="toggle-dot"></div>
                  </div>
                </td>
                <td class="toggle-cell">
                  <div class="toggle-btn" [class.active]="notifPrefs[item.key].email" [class.inactive]="!notifPrefs[item.key].email" (click)="toggleNotif(item.key, 'email')">
                    <div class="toggle-dot"></div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div style="margin-top: 16px;">
            <button class="btn-primary" (click)="saveNotifPrefs()">Guardar preferencias</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-page {
      max-width: 720px;
      margin: 0 auto;
      padding: 0;
    }
    .settings-tabs {
      display: flex;
      gap: 0;
      border-bottom: 2px solid var(--border-color);
      margin-bottom: 24px;
    }
    .settings-tab {
      padding: 10px 24px;
      background: none;
      border: none;
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--text-secondary);
      cursor: pointer;
      border-bottom: 2px solid transparent;
      margin-bottom: -2px;
    }
    .settings-tab.active {
      color: var(--color-blue);
      border-bottom-color: var(--color-blue);
    }
    .settings-card {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
      margin-bottom: 16px;
    }
    .settings-card h3 {
      font-size: 1rem;
      font-weight: 600;
      margin: 0 0 16px;
    }
    .field-group {
      margin-bottom: 14px;
    }
    .field-group label {
      display: block;
      font-size: 0.82rem;
      font-weight: 500;
      margin-bottom: 4px;
    }
    .field-group input {
      width: 100%;
      padding: 8px 12px;
      border-radius: 8px;
      border: 1px solid var(--border-color);
      font-size: 0.85rem;
      outline: none;
      box-sizing: border-box;
    }
    .theme-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.85rem;
    }
    .toggle-switch {
      width: 42px;
      height: 22px;
      border-radius: 11px;
      background: #cbd5e1;
      padding: 2px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .toggle-switch.active {
      background: var(--color-blue);
    }
    .toggle-switch-dot {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #fff;
      transition: transform 0.2s;
    }
    .toggle-switch.active .toggle-switch-dot {
      transform: translateX(20px);
    }
    .danger-actions {
      display: flex;
      gap: 10px;
    }
    .danger-btn {
      padding: 8px 16px;
      border-radius: 8px;
      border: 1px solid var(--color-accent);
      background: transparent;
      color: var(--color-accent);
      cursor: pointer;
      font-size: 0.82rem;
    }
    .btn-primary {
      padding: 8px 20px;
      border-radius: 8px;
      border: none;
      background: var(--color-blue);
      color: #fff;
      cursor: pointer;
      font-size: 0.85rem;
    }
    .notif-table {
      width: 100%;
      border-collapse: collapse;
    }
    .notif-table th {
      text-align: left;
      padding: 10px 12px;
      font-size: 0.78rem;
      color: var(--text-muted);
      font-weight: 600;
      border-bottom: 2px solid var(--border-color);
    }
    .notif-table td {
      padding: 10px 12px;
      font-size: 0.85rem;
      border-bottom: 1px solid var(--border-color);
    }
    .toggle-cell {
      text-align: center;
    }
    .toggle-btn {
      width: 36px;
      height: 20px;
      border-radius: 10px;
      border: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      padding: 2px;
      transition: all 0.2s;
    }
    .toggle-btn.active {
      background: var(--color-blue);
    }
    .toggle-btn.inactive {
      background: #cbd5e1;
    }
    .toggle-dot {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #fff;
      transition: transform 0.2s;
    }
    .toggle-btn.active .toggle-dot {
      transform: translateX(16px);
    }
  `]
})
export class SettingsComponent implements OnInit {
  activeTab: 'perfil' | 'notificaciones' = 'perfil';
  profileName = '';
  profileCareer = '';
  isDarkMode = false;

  notifTypes = [
    { key: 'tareas', label: 'Recordatorio de tareas' },
    { key: 'mensajes', label: 'Mensajes nuevos' },
    { key: 'cursos', label: 'Cambios en cursos' },
    { key: 'anuncios', label: 'Anuncios' },
    { key: 'calificaciones', label: 'Calificaciones' },
  ];

  notifPrefs: Record<string, { web: boolean; app: boolean; email: boolean }> = {
    tareas: { web: true, app: true, email: false },
    mensajes: { web: true, app: true, email: true },
    cursos: { web: false, app: true, email: false },
    anuncios: { web: true, app: false, email: true },
    calificaciones: { web: false, app: true, email: true },
  };

  constructor(
    private authService: AuthService,
    private storageService: StorageService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.user;
    if (user) {
      this.profileName = user.nombre;
      this.profileCareer = user.carrera;
    }
    this.isDarkMode = localStorage.getItem('utp_theme') === 'dark';
  }

  saveProfile(): void {
    this.authService.updateProfile({ nombre: this.profileName, carrera: this.profileCareer });
    this.notificationService.add('Perfil actualizado correctamente', 'success');
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    const theme = this.isDarkMode ? 'dark' : 'light';
    localStorage.setItem('utp_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }

  toggleNotif(category: string, channel: 'web' | 'app' | 'email'): void {
    this.notifPrefs[category][channel] = !this.notifPrefs[category][channel];
  }

  saveNotifPrefs(): void {
    this.notificationService.add('Preferencias de notificación guardadas', 'success');
  }

  clearData(): void {
    this.storageService.clear();
    this.notificationService.add('Preferencias locales limpiadas', 'success');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
