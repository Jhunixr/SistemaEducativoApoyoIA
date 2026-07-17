import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar" [class.open]="open">
      <nav class="sidebar-nav">
        <button class="hamburger" (click)="close.emit()">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 12h18M3 6h18M3 18h18"/>
          </svg>
        </button>
        <a *ngFor="let item of menuItems"
           [routerLink]="item.route"
           routerLinkActive="active"
           [routerLinkActiveOptions]="{exact: item.route === '/dashboard'}"
           (click)="close.emit()"
           class="nav-item">
          <i [class]="'pi pi-' + item.icon"></i>
          <span class="nav-label">{{ item.label }}</span>
        </a>
        <div class="nav-spacer"></div>
        <div class="play-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </div>
      </nav>
      <div class="sidebar-footer">
        <a class="footer-item" href="#">
          <i class="pi pi-envelope"></i>
          <span>Correo UTP</span>
        </a>
        <a class="footer-item" href="#">
          <i class="pi pi-book"></i>
          <span>UTP+biblio</span>
        </a>
      </div>
    </aside>
    <div class="sidebar-overlay" [class.show]="open" (click)="close.emit()"></div>
  `,
  styles: [`
    .sidebar {
      width: var(--sidebar-width);
      height: 100vh;
      background: var(--color-primary);
      color: #fff;
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 0;
      left: 0;
      z-index: 1000;
      transition: transform 0.3s ease;
    }
    .sidebar-nav {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 12px 0;
      gap: 2px;
      overflow-y: auto;
    }
    .hamburger {
      background: none; border: none; color: rgba(255,255,255,0.6);
      padding: 12px; cursor: pointer; border-radius: 8px;
      transition: background 0.2s; margin-bottom: 4px;
    }
    .hamburger:hover { background: rgba(255,255,255,0.08); }
    .nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 10px 8px;
      width: 80px;
      border-radius: 8px;
      color: rgba(255,255,255,0.5);
      text-decoration: none;
      font-size: 0.6rem;
      font-weight: 500;
      transition: all 0.2s;
      position: relative;
      border-left: 3px solid transparent;
    }
    .nav-item:hover {
      color: rgba(255,255,255,0.8);
      background: rgba(255,255,255,0.06);
    }
    .nav-item.active {
      color: #fff;
      background: rgba(255,255,255,0.08);
      border-left-color: var(--color-accent);
    }
    .nav-item i { font-size: 1.25rem; }
    .nav-label { text-align: center; line-height: 1.2; }
    .nav-spacer { flex: 1; }
    .play-btn {
      width: 44px; height: 44px; border-radius: 50%;
      background: rgba(255,255,255,0.1);
      display: flex; align-items: center; justify-content: center;
      color: rgba(255,255,255,0.5); cursor: pointer;
      transition: all 0.2s;
    }
    .play-btn:hover { background: rgba(255,255,255,0.18); color: #fff; }
    .sidebar-footer {
      padding: 8px 0 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      border-top: 1px solid rgba(255,255,255,0.08);
    }
    .footer-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      padding: 8px;
      width: 72px;
      border-radius: 8px;
      color: rgba(255,255,255,0.4);
      text-decoration: none;
      font-size: 0.55rem;
      transition: all 0.2s;
    }
    .footer-item:hover { color: rgba(255,255,255,0.7); background: rgba(255,255,255,0.06); }
    .footer-item i { font-size: 1.1rem; }
    .sidebar-overlay { display: none; }
    @media (max-width: 768px) {
      .sidebar { transform: translateX(-100%); }
      .sidebar.open { transform: translateX(0); }
      .sidebar-overlay.show {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.5);
        z-index: 999;
      }
    }
  `]
})
export class SidebarComponent {
  @Input() open = false;
  @Output() close = new EventEmitter<void>();

  constructor(private auth: AuthService) {}

  get menuItems(): MenuItem[] {
    const role = this.auth.user?.rol;
    const center: MenuItem = { label: role === 'Administrador' ? 'Gestión SIRA' : role === 'Docente' ? 'Seguimiento' : 'Mi riesgo', icon: 'chart-line', route: '/sira' };
    if (role === 'Administrador') return [{ label: 'Inicio', icon: 'home', route: '/dashboard' }, center, { label: 'Cursos', icon: 'book', route: '/courses' }, { label: 'Ajustes', icon: 'cog', route: '/settings' }];
    if (role === 'Docente') return [{ label: 'Inicio', icon: 'home', route: '/dashboard' }, center, { label: 'Mis cursos', icon: 'book', route: '/courses' }, { label: 'Calendario', icon: 'calendar', route: '/calendar' }, { label: 'Chat', icon: 'comments', route: '/mail' }, { label: 'Ajustes', icon: 'cog', route: '/settings' }];
    return [{ label: 'Inicio', icon: 'home', route: '/dashboard' }, center, { label: 'Mis cursos', icon: 'book', route: '/courses' }, { label: 'Tareas', icon: 'check-square', route: '/tasks' }, { label: 'Calendario', icon: 'calendar', route: '/calendar' }, { label: 'Biblioteca', icon: 'bookmark', route: '/library' }, { label: 'Chat', icon: 'comments', route: '/mail' }, { label: 'Ajustes', icon: 'cog', route: '/settings' }];
  }
}
