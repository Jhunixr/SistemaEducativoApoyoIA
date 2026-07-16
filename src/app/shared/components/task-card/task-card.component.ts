import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { BadgeModule } from 'primeng/badge';
import { DialogModule } from 'primeng/dialog';
import { Tarea } from '../../../core/models/task.model';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, ButtonModule, BadgeModule, DialogModule],
  template: `
    <div class="task-card" *ngIf="tarea">
      <div class="task-top">
        <div class="task-title">{{ tarea.titulo }}</div>
        <span class="task-status" [class]="statusClass">{{ tarea.estado }}</span>
      </div>
      <div class="task-course">{{ tarea.cursoNombre }}</div>
      <div class="task-desc">{{ tarea.descripcion }}</div>
      <div class="task-meta">
        <div class="meta-due">
          <span class="meta-label">Fecha l\u00edmite:</span>
          <span class="meta-value">{{ tarea.fechaLimite | date:'dd/MM/yyyy' }}</span>
        </div>
        <div class="meta-weight">
          <span class="meta-label">Peso:</span>
          <span class="meta-value">{{ tarea.peso }}%</span>
        </div>
      </div>
      <div class="task-actions">
        <button pButton type="button" label="Preparar con IA" icon="pi pi-star" class="p-button-sm p-button-outlined" (click)="onPreparar()"></button>
        <button pButton type="button" label="Simular entrega" icon="pi pi-send" class="p-button-sm p-button-outlined" (click)="onEntregar()"></button>
        <button pButton type="button" label="Ver r\u00fabrica" icon="pi pi-list" class="p-button-sm p-button-outlined" (click)="rubricaVisible = true"></button>
      </div>

      <p-dialog header="R\u00fabrica" [(visible)]="rubricaVisible" [modal]="true" [style]="{ width: '480px' }">
        <div class="rubrica-list">
          <div class="rubrica-item" *ngFor="let r of tarea.rubrica">
            <div class="rubrica-header">
              <span class="rubrica-criterio">{{ r.criterio }}</span>
              <span class="rubrica-peso">{{ r.peso }}%</span>
            </div>
            <div class="rubrica-desc">{{ r.descripcion }}</div>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <button pButton type="button" label="Cerrar" class="p-button-sm" (click)="rubricaVisible = false"></button>
        </ng-template>
      </p-dialog>
    </div>
  `,
  styles: [`
    .task-card {
      background: var(--bg-primary, #fff); border-radius: 12px; padding: 1.2rem;
      box-shadow: 0 2px 12px rgba(0,0,0,0.07); transition: transform 0.2s, box-shadow 0.2s;
      border: 1px solid var(--border-color, #eee);
    }
    .task-card:hover { transform: translateY(-2px); box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    .task-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.3rem; }
    .task-title { font-size: 1rem; font-weight: 600; color: var(--text-color, #222); line-height: 1.3; flex: 1; }
    .task-status {
      font-size: 0.7rem; font-weight: 600; padding: 0.15rem 0.55rem; border-radius: 10px;
      white-space: nowrap; text-transform: uppercase; letter-spacing: 0.3px;
    }
    .task-status.Pendiente { background: #fff3e0; color: #e65100; }
    .task-status.En\ progreso { background: #e3f2fd; color: #1565c0; }
    .task-status.Entregado { background: #e8f5e9; color: #2e7d32; }
    .task-status.Vencido { background: #ffebee; color: #c62828; }
    .task-course { font-size: 0.8rem; color: var(--text-muted, #777); margin-bottom: 0.5rem; }
    .task-desc {
      font-size: 0.84rem; color: var(--text-color, #444); line-height: 1.5;
      margin-bottom: 0.7rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .task-meta { display: flex; gap: 1.5rem; margin-bottom: 1rem; }
    .meta-label { font-size: 0.75rem; color: var(--text-muted, #999); display: block; }
    .meta-value { font-size: 0.85rem; font-weight: 500; color: var(--text-color, #333); }
    .task-actions { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .rubrica-list { display: flex; flex-direction: column; gap: 0.8rem; }
    .rubrica-item { padding: 0.6rem 0; border-bottom: 1px solid var(--border-color, #eee); }
    .rubrica-item:last-child { border-bottom: none; }
    .rubrica-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.2rem; }
    .rubrica-criterio { font-weight: 600; font-size: 0.9rem; color: var(--text-color, #333); }
    .rubrica-peso { font-size: 0.8rem; color: var(--text-muted, #888); background: var(--bg-secondary, #f5f5f5); padding: 0.15rem 0.5rem; border-radius: 8px; }
    .rubrica-desc { font-size: 0.82rem; color: var(--text-muted, #666); line-height: 1.4; }
  `]
})
export class TaskCardComponent {
  @Input() tarea!: Tarea;
  @Output() preparar = new EventEmitter<number>();
  @Output() entregar = new EventEmitter<number>();
  rubricaVisible = false;

  constructor(private notifService: NotificationService) {}

  get statusClass(): string {
    return this.tarea.estado.replace(/\s+/g, '.');
  }

  onPreparar(): void {
    this.preparar.emit(this.tarea.id);
  }

  onEntregar(): void {
    this.entregar.emit(this.tarea.id);
    this.notifService.add('Tarea entregada correctamente', 'success');
  }
}
