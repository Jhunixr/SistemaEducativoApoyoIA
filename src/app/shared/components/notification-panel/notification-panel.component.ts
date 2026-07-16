import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { Subscription } from 'rxjs';
import { NotificationService, Notificacion } from '../../../core/services/notification.service';

@Component({
  selector: 'app-notification-panel',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="notif-panel">
      <div class="notif-panel-header">
        <span class="notif-panel-title">Notificaciones</span>
        <button
          pButton
          type="button"
          label="Marcar leídas"
          icon="pi pi-check-double"
          class="p-button-text p-button-sm"
          (click)="notifService.markAllRead()"
          *ngIf="notifications.length > 0"
        ></button>
      </div>
      <div class="notif-panel-body">
        <div
          class="notif-toast"
          *ngFor="let n of notifications.slice(0, 5); let i = index"
          [style.animation-delay]="i * 0.08 + 's'"
          [class.notif-leida]="n.leida"
        >
          <span class="notif-icon" [ngClass]="iconClass(n.tipo)"></span>
          <span class="notif-text">{{ n.mensaje }}</span>
          <button
            pButton
            type="button"
            icon="pi pi-times"
            class="p-button-rounded p-button-text p-button-xs notif-close"
            (click)="notifService.remove(n.id)"
          ></button>
        </div>
        <div class="notif-empty" *ngIf="notifications.length === 0">
          <span class="pi pi-inbox" style="font-size: 1.8rem; opacity: 0.3; display: block; margin-bottom: 0.4rem;"></span>
          Sin notificaciones
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notif-panel {
      position: fixed;
      top: 72px;
      right: 1rem;
      width: 380px;
      max-width: calc(100vw - 2rem);
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .notif-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.5rem 0.75rem;
      background: var(--bg-primary, #fff);
      border-radius: 10px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.1);
      border: 1px solid var(--border-color, #e5e7eb);
    }
    .notif-panel-title {
      font-weight: 600;
      font-size: 0.85rem;
      color: var(--text-color, #1f2937);
    }
    .notif-panel-body {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .notif-toast {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      padding: 0.7rem 0.85rem;
      background: var(--bg-primary, #fff);
      border-radius: 10px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.1);
      border: 1px solid var(--border-color, #e5e7eb);
      animation: notifSlideIn 0.3s ease-out both;
      position: relative;
      transition: opacity 0.3s, transform 0.3s;
    }
    .notif-toast.notif-leida {
      opacity: 0.65;
    }
    .notif-icon {
      font-size: 1rem;
      flex-shrink: 0;
      margin-top: 0.1rem;
    }
    .notif-icon.t-success { color: #22c55e; }
    .notif-icon.t-info { color: #3b82f6; }
    .notif-icon.t-warning { color: #f59e0b; }
    .notif-icon.t-error { color: #ef4444; }
    .notif-text {
      flex: 1;
      font-size: 0.83rem;
      line-height: 1.4;
      color: var(--text-color, #1f2937);
    }
    .notif-close {
      flex-shrink: 0;
      width: 24px !important;
      height: 24px !important;
      opacity: 0.4;
    }
    .notif-close:hover { opacity: 1; }
    .notif-empty {
      text-align: center;
      padding: 1.5rem 1rem;
      color: var(--text-muted, #9ca3af);
      font-size: 0.85rem;
      background: var(--bg-primary, #fff);
      border-radius: 10px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.1);
      border: 1px solid var(--border-color, #e5e7eb);
    }
    @keyframes notifSlideIn {
      from { opacity: 0; transform: translateX(30px); }
      to { opacity: 1; transform: translateX(0); }
    }
  `]
})
export class NotificationPanelComponent implements OnInit, OnDestroy {
  notifications: Notificacion[] = [];
  private sub?: Subscription;

  constructor(public notifService: NotificationService) {}

  ngOnInit(): void {
    this.sub = this.notifService.notifications$.subscribe(n => {
      this.notifications = n;
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  iconClass(tipo: Notificacion['tipo']): string {
    const map: Record<Notificacion['tipo'], string> = {
      success: 'pi pi-check t-success',
      info: 'pi pi-info-circle t-info',
      warning: 'pi pi-exclamation-triangle t-warning',
      error: 'pi pi-times-circle t-error'
    };
    return map[tipo];
  }
}
