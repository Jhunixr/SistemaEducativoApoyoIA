import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="topbar">
      <button class="menu-btn" (click)="toggleMenu.emit()">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 12h18M3 6h18M3 18h18"/>
        </svg>
      </button>
      <div class="logo-area">
        <div class="logo-block">
          <span class="logo-u">U</span>
          <span class="logo-t">T</span>
          <span class="logo-p">P</span>
          <span class="logo-plus">+</span>
          <span class="logo-class">class</span>
        </div>
      </div>
      <div class="topbar-right">
        <div class="notif-wrapper" (click)="toggleNotif = !toggleNotif">
          <i class="pi pi-bell notif-icon"></i>
          <span class="badge" *ngIf="unreadCount > 0">{{ unreadCount }}</span>
          <div class="notif-dropdown" *ngIf="toggleNotif" (mouseleave)="toggleNotif = false">
            <div class="notif-header">Notificaciones</div>
            <div class="notif-list">
              <div class="notif-item" *ngFor="let n of notifService.getCurrent()">
                <div class="notif-msg">{{ n.mensaje }}</div>
                <div class="notif-time">{{ n.fecha | date:'short' }}</div>
              </div>
              <div class="notif-empty" *ngIf="notifService.getCurrent().length === 0">
                No hay notificaciones
              </div>
            </div>
          </div>
        </div>
        <div class="separator"></div>
        <div class="profile-wrapper" (click)="toggleProfile = !toggleProfile">
          <span class="profile-greeting">Hola,</span>
          <span class="profile-name">{{ user?.nombre || 'Usuario' }}</span>
          <div class="avatar" [style.background]="'#ff425a'">
            {{ user?.nombre?.charAt(0) || 'U' }}
          </div>
          <i class="pi pi-chevron-down profile-chevron"></i>
          <div class="profile-dropdown" *ngIf="toggleProfile" (mouseleave)="toggleProfile = false">
            <div class="dropdown-info">
              <strong>{{ user?.nombre }}</strong>
              <span>{{ user?.codigo }}</span>
              <span>{{ user?.carrera }}</span>
            </div>
            <hr />
            <button class="dropdown-item" (click)="goToSettings()">Configuración</button>
            <button class="dropdown-item logout" (click)="logout()">Cerrar sesión</button>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .topbar {
      height: var(--topbar-height);
      background: #fff;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      padding: 0 24px;
      gap: 16px;
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .menu-btn { display: none; background: none; border: none; color: var(--text-secondary); padding: 6px; border-radius: 6px; cursor: pointer; }
    .menu-btn:hover { background: var(--bg-page); }
    .logo-area { display: flex; align-items: center; }
    .logo-block {
      display: flex;
      align-items: center;
      gap: 2px;
      font-size: 1.3rem;
      font-weight: 800;
    }
    .logo-u, .logo-t, .logo-p {
      width: 32px; height: 32px;
      background: var(--color-primary);
      color: #fff;
      display: flex; align-items: center; justify-content: center;
      border-radius: 4px;
      font-size: 0.85rem;
      font-weight: 700;
    }
    .logo-plus { color: var(--color-accent); font-size: 1.2rem; margin: 0 1px; }
    .logo-class { color: var(--color-primary); font-size: 1rem; font-weight: 600; margin-left: 2px; text-transform: lowercase; }
    .topbar-right { display: flex; align-items: center; gap: 12px; margin-left: auto; }
    .notif-wrapper { position: relative; cursor: pointer; padding: 6px; border-radius: 6px; transition: background 0.2s; }
    .notif-wrapper:hover { background: var(--bg-page); }
    .notif-icon { font-size: 1.3rem; color: var(--text-secondary); }
    .notif-dropdown {
      position: absolute; top: 100%; right: 0; width: 320px;
      background: #fff; border: 1px solid var(--border-color);
      border-radius: var(--radius); box-shadow: var(--shadow-md);
      z-index: 200; max-height: 360px; overflow-y: auto; margin-top: 8px;
    }
    .notif-header { padding: 12px 16px; font-weight: 600; border-bottom: 1px solid var(--border-color); font-size: 0.85rem; }
    .notif-item { padding: 10px 16px; border-bottom: 1px solid var(--border-color); }
    .notif-msg { font-size: 0.82rem; margin-bottom: 3px; }
    .notif-time { font-size: 0.7rem; color: var(--text-muted); }
    .notif-empty { padding: 24px; text-align: center; color: var(--text-muted); font-size: 0.85rem; }
    .separator { width: 1px; height: 32px; background: var(--border-color); }
    .profile-wrapper { display: flex; align-items: center; gap: 8px; cursor: pointer; padding: 4px 8px; border-radius: var(--radius-sm); transition: background 0.2s; position: relative; }
    .profile-wrapper:hover { background: var(--bg-page); }
    .profile-greeting { font-size: 0.75rem; color: var(--text-muted); }
    .profile-name { font-size: 0.85rem; font-weight: 600; color: var(--text-primary); }
    .profile-chevron { font-size: 0.7rem; color: var(--text-muted); }
    .profile-dropdown {
      position: absolute; top: 100%; right: 0; width: 220px;
      background: #fff; border: 1px solid var(--border-color);
      border-radius: var(--radius); box-shadow: var(--shadow-md);
      z-index: 200; padding: 8px; margin-top: 8px;
    }
    .dropdown-info { padding: 8px; display: flex; flex-direction: column; gap: 4px; }
    .dropdown-info strong { font-size: 0.85rem; }
    .dropdown-info span { font-size: 0.75rem; color: var(--text-muted); }
    .dropdown-item {
      width: 100%; text-align: left; padding: 8px; background: none;
      border: none; cursor: pointer; border-radius: 6px; font-size: 0.82rem; color: var(--text-primary);
    }
    .dropdown-item:hover { background: var(--bg-page); }
    .dropdown-item.logout:hover { background: #fef2f2; color: var(--color-accent); }
    hr { border: none; border-top: 1px solid var(--border-color); margin: 4px 0; }
    @media (max-width: 768px) {
      .menu-btn { display: block; }
      .profile-greeting, .profile-chevron { display: none; }
      .topbar { padding: 0 12px; }
    }
  `]
})
export class TopbarComponent {
  @Output() toggleMenu = new EventEmitter<void>();
  toggleNotif = false;
  toggleProfile = false;

  constructor(
    public authService: AuthService,
    public notifService: NotificationService,
    private router: Router
  ) {}

  get user() { return this.authService.user; }
  get unreadCount() { return this.notifService.getCurrent().filter(n => !n.leida).length; }

  goToSettings() { this.router.navigate(['/settings']); this.toggleProfile = false; }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
