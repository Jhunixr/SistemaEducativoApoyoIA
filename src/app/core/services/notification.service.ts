import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notificacion {
  id: number;
  mensaje: string;
  tipo: 'success' | 'info' | 'warning' | 'error';
  fecha: Date;
  leida: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private notifications = new BehaviorSubject<Notificacion[]>([]);
  private counter = 0;

  get notifications$(): Observable<Notificacion[]> {
    return this.notifications.asObservable();
  }

  getCurrent(): Notificacion[] {
    return this.notifications.value;
  }

  add(mensaje: string, tipo: Notificacion['tipo'] = 'info'): void {
    this.counter++;
    const current = this.notifications.value;
    const notif: Notificacion = { id: this.counter, mensaje, tipo, fecha: new Date(), leida: false };
    this.notifications.next([notif, ...current]);
    setTimeout(() => this.remove(notif.id), 5000);
  }

  remove(id: number): void {
    this.notifications.next(this.notifications.value.filter(n => n.id !== id));
  }

  markAllRead(): void {
    this.notifications.next(this.notifications.value.map(n => ({ ...n, leida: true })));
  }
}
