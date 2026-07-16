import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { Curso } from '../../../core/models/course.model';

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonModule, CardModule],
  template: `
    <p-card *ngIf="curso" styleClass="course-card">
      <ng-template pTemplate="header">
        <div class="card-header">
          <div class="card-image" [style.background]="gradient">
            <span class="card-icon">{{ curso.nombre.charAt(0) }}</span>
          </div>
        </div>
      </ng-template>
      <div class="card-body">
        <div class="card-title">{{ curso.nombre }}</div>
        <div class="card-teacher">{{ curso.docente }}</div>

        <div class="progress-section">
          <div class="progress-label">
            <span>Avance</span>
            <span>{{ curso.avance }}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="curso.avance" [style.background]="barColor"></div>
          </div>
        </div>

        <div class="status-row">
          <span class="status-badge" [class.active]="curso.estado === 'Activo'" [class.finished]="curso.estado === 'Finalizado'" [class.pending]="curso.estado === 'Pendiente'">
            {{ curso.estado }}
          </span>
          <span class="next-class">{{ curso.proximaClase }}</span>
        </div>

        <div class="meta-row">
          <div class="meta-item">
            <span class="meta-icon">\uD83D\uDCDD</span>
            <span>{{ curso.tareas }} tareas</span>
          </div>
          <div class="meta-item">
            <span class="meta-icon">\uD83D\uDCC2</span>
            <span>{{ curso.materiales }} materiales</span>
          </div>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <div class="card-footer">
          <button pButton label="Ver curso" class="p-button-sm" [routerLink]="['/courses', curso.id]"></button>
        </div>
      </ng-template>
    </p-card>
  `,
  styles: [`
    .course-card { border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08); transition: transform 0.2s, box-shadow 0.2s; }
    .course-card:hover { transform: translateY(-3px); box-shadow: 0 6px 24px rgba(0,0,0,0.12); }
    .card-header { margin: -1px; }
    .card-image {
      height: 100px; display: flex; align-items: center; justify-content: center;
      border-radius: 12px 12px 0 0; position: relative;
    }
    .card-icon {
      font-size: 2.2rem; font-weight: 700; color: rgba(255,255,255,0.85);
      text-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }
    .card-body { padding: 1rem; }
    .card-title { font-size: 1.05rem; font-weight: 600; color: var(--text-color, #222); margin-bottom: 0.2rem; line-height: 1.3; }
    .card-teacher { font-size: 0.82rem; color: var(--text-muted, #777); margin-bottom: 0.8rem; }
    .progress-section { margin-bottom: 0.7rem; }
    .progress-label { display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--text-muted, #666); margin-bottom: 0.3rem; }
    .progress-bar { height: 6px; background: var(--bg-secondary, #e9ecef); border-radius: 4px; overflow: hidden; }
    .progress-fill { height: 100%; border-radius: 4px; transition: width 0.6s ease; }
    .status-row { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.7rem; }
    .status-badge {
      font-size: 0.72rem; font-weight: 600; padding: 0.2rem 0.6rem; border-radius: 10px;
      text-transform: uppercase; letter-spacing: 0.3px;
    }
    .status-badge.active { background: #e8f5e9; color: #2e7d32; }
    .status-badge.finished { background: #e3f2fd; color: #1565c0; }
    .status-badge.pending { background: #fff3e0; color: #e65100; }
    .next-class { font-size: 0.78rem; color: var(--text-muted, #888); }
    .meta-row { display: flex; gap: 1.2rem; }
    .meta-item { display: flex; align-items: center; gap: 0.3rem; font-size: 0.82rem; color: var(--text-muted, #666); }
    .meta-icon { font-size: 0.9rem; }
    .card-footer { text-align: right; padding: 0 1rem 1rem; }
  `]
})
export class CourseCardComponent {
  @Input() curso!: Curso;

  private palettes = [
    ['#667eea', '#764ba2'],
    ['#f093fb', '#f5576c'],
    ['#4facfe', '#00f2fe'],
    ['#43e97b', '#38f9d7'],
    ['#fa709a', '#fee140'],
    ['#a18cd1', '#fbc2eb']
  ];

  get gradient(): string {
    const idx = (this.curso?.id ?? 1) % this.palettes.length;
    return `linear-gradient(135deg, ${this.palettes[idx][0]}, ${this.palettes[idx][1]})`;
  }

  get barColor(): string {
    const idx = (this.curso?.id ?? 1) % this.palettes.length;
    return this.palettes[idx][0];
  }
}
