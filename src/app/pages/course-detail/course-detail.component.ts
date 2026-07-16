import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { Curso } from '../../core/models/course.model';
import { Tarea } from '../../core/models/task.model';
import { AcademicDataService } from '../../core/services/academic-data.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="detail-page" *ngIf="curso; else notFound">
      <button class="back-btn" (click)="goBack()">
        <i class="pi pi-arrow-left"></i> Volver a cursos
      </button>

      <div class="course-header">
        <div>
          <h1>{{ curso.nombre }}</h1>
        </div>
        <span class="mode-badge">Virtual</span>
      </div>

      <div class="tabs-row">
        <button
          *ngFor="let tab of tabs"
          class="tab-btn"
          [class.active]="activeTab === tab.key"
          (click)="activeTab = tab.key"
        >{{ tab.label }}</button>
      </div>

      <div class="tab-content" *ngIf="activeTab === 'sílabo'">
        <div class="pdf-viewer">
          <i class="pi pi-file-pdf" style="font-size: 3rem; color: #e53935;"></i>
          <h3>Vista previa del sílabo</h3>
          <p style="color: var(--text-secondary); margin-bottom: 20px;">Seleccione el botón de descarga para ver el documento completo</p>
          <button class="download-btn">
            <i class="pi pi-download"></i> Descargar sílabo
          </button>
        </div>
      </div>

      <div class="tab-content" *ngIf="activeTab === 'contenido'">
        <div *ngFor="let item of contenidoItems; let i = index" class="accordion-item">
          <div class="accordion-header" (click)="item.expanded = !item.expanded">
            <span>{{ item.titulo }}</span>
            <i class="pi" [ngClass]="item.expanded ? 'pi-chevron-up' : 'pi-chevron-down'"></i>
          </div>
          <div class="accordion-body" *ngIf="item.expanded">
            <p>{{ item.descripcion }}</p>
          </div>
        </div>
      </div>

      <div class="tab-content" *ngIf="activeTab === 'evaluaciones'">
        <div *ngFor="let ev of evaluaciones" class="evaluation-item">
          <div>
            <div class="item-title">{{ ev.nombre }}</div>
            <div class="item-meta">{{ ev.fecha }}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="tag tag-info">{{ ev.tipo }}</span>
            <span class="tag tag-weight">{{ ev.peso }}</span>
          </div>
        </div>
      </div>

      <div class="tab-content" *ngIf="activeTab === 'tareas'">
        <div *ngFor="let t of tareas" class="task-item">
          <div>
            <div class="item-title">{{ t.titulo }}</div>
            <div class="item-meta">Vence: {{ t.fechaLimite }}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="tag" [ngClass]="getTaskStatusClass(t.estado)">{{ t.estado }}</span>
            <button class="ai-btn">
              <i class="pi pi-robot"></i>
            </button>
          </div>
        </div>
      </div>

      <div class="tab-content" *ngIf="activeTab === 'foros'">
        <div *ngFor="let f of foros" class="forum-item">
          <div>
            <div class="item-title">{{ f.titulo }}</div>
            <div class="item-meta">{{ f.autor }} · {{ f.respuestas }} respuestas</div>
          </div>
          <div class="item-meta">{{ f.ultimaActividad }}</div>
        </div>
      </div>

      <div class="tab-content" *ngIf="activeTab === 'notas'">
        <table class="grades-table">
          <thead>
            <tr>
              <th>Evaluación</th>
              <th>Peso</th>
              <th>Nota</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let n of notas">
              <td>{{ n.evaluacion }}</td>
              <td>{{ n.peso }}</td>
              <td>{{ n.nota }}</td>
              <td>
                <span class="tag" [ngClass]="n.estado === 'Aprobado' ? 'tag-success' : 'tag-warn'">{{ n.estado }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="tab-content" *ngIf="activeTab === 'anuncios'">
        <div *ngFor="let a of anuncios" class="announcement-card">
          <div class="announcement-header">
            <strong>{{ a.titulo }}</strong>
            <span class="item-meta">{{ a.fecha }}</span>
          </div>
          <p>{{ a.contenido }}</p>
          <span class="item-meta">— {{ a.docente }}</span>
        </div>
      </div>

      <div class="tab-content" *ngIf="activeTab === 'zoom'">
        <div class="zoom-card">
          <i class="pi pi-video" style="font-size: 2.5rem; color: #2d8cff; margin-bottom: 12px;"></i>
          <h3>Clase: {{ curso.nombre }}</h3>
          <p class="item-meta">
            <i class="pi pi-calendar"></i> {{ curso.proximaClase }}
          </p>
          <p class="item-meta">
            <i class="pi pi-user"></i> {{ curso.docente }}
          </p>
          <button class="zoom-btn">
            <i class="pi pi-external-link"></i> Unirse a clase Zoom
          </button>
        </div>
      </div>
    </div>

    <ng-template #notFound>
      <div class="not-found">
        <i class="pi pi-exclamation-circle" style="font-size: 2.5rem; color: var(--text-secondary);"></i>
        <h2>Curso no encontrado</h2>
        <p>El curso que buscas no existe o ha sido eliminado</p>
        <button class="back-btn" routerLink="/courses">
          <i class="pi pi-arrow-left"></i> Volver a cursos
        </button>
      </div>
    </ng-template>
  `,
  styles: [`
    .detail-page { max-width: 1100px; margin: 0 auto; padding: 20px 16px; }
    .back-btn { display: inline-flex; align-items: center; gap: 6px; background: none; border: none; color: var(--text-secondary); font-size: 0.82rem; padding: 6px 12px; margin-bottom: 12px; cursor: pointer; border-radius: 6px; }
    .back-btn:hover { background: var(--bg-page); }
    .course-header { background: linear-gradient(135deg, #0f1a3e, #1a2d6d); border-radius: 16px; padding: 24px 32px; color: #fff; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .course-header h1 { font-size: 1.4rem; font-weight: 700; margin: 0; }
    .mode-badge { background: #2d8cff; color: #fff; font-size: 0.75rem; font-weight: 600; padding: 4px 14px; border-radius: 20px; white-space: nowrap; }
    .tabs-row { display: flex; gap: 4px; border-bottom: 2px solid var(--border-color); margin-bottom: 20px; overflow-x: auto; padding-bottom: 0; }
    .tab-btn { padding: 10px 18px; background: none; border: none; font-size: 0.85rem; font-weight: 500; color: var(--text-secondary); cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; white-space: nowrap; transition: all 0.2s; }
    .tab-btn:hover { color: var(--text-primary); }
    .tab-btn.active { color: var(--color-blue); border-bottom-color: var(--color-blue); }
    .tab-content { margin-bottom: 24px; }
    .pdf-viewer { background: #f8fafc; border-radius: 12px; padding: 60px 40px; text-align: center; border: 2px dashed var(--border-color); }
    .download-btn { display: inline-flex; align-items: center; gap: 6px; background: var(--color-blue); color: #fff; border: none; padding: 10px 24px; border-radius: 8px; font-size: 0.85rem; cursor: pointer; font-weight: 500; }
    .download-btn:hover { opacity: 0.9; }
    .accordion-item { border-bottom: 1px solid var(--border-color); }
    .accordion-header { display: flex; justify-content: space-between; padding: 14px 0; cursor: pointer; font-weight: 500; }
    .accordion-body { padding: 0 0 14px 0; color: var(--text-secondary); font-size: 0.88rem; line-height: 1.5; }
    .evaluation-item, .task-item, .forum-item { display: flex; justify-content: space-between; padding: 12px 16px; background: var(--bg-card); border-radius: 8px; border: 1px solid var(--border-color); margin-bottom: 8px; align-items: center; }
    .item-title { font-weight: 500; font-size: 0.9rem; margin-bottom: 4px; }
    .item-meta { font-size: 0.78rem; color: var(--text-secondary); }
    .tag { font-size: 0.72rem; font-weight: 600; padding: 3px 10px; border-radius: 12px; }
    .tag-info { background: #e3f2fd; color: #1565c0; }
    .tag-weight { background: #f3e5f5; color: #7b1fa2; }
    .tag-success { background: #e8f5e9; color: #2e7d32; }
    .tag-warn { background: #fff3e0; color: #e65100; }
    .ai-btn { width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-secondary); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
    .ai-btn:hover { background: #f0f4ff; color: var(--color-blue); border-color: var(--color-blue); }
    .grades-table { width: 100%; border-collapse: collapse; }
    .grades-table th { text-align: left; padding: 10px 12px; font-size: 0.78rem; color: var(--text-muted); font-weight: 600; border-bottom: 2px solid var(--border-color); }
    .grades-table td { padding: 10px 12px; font-size: 0.85rem; border-bottom: 1px solid var(--border-color); }
    .announcement-card { background: var(--bg-card); border-radius: 12px; padding: 20px; border: 1px solid var(--border-color); margin-bottom: 12px; }
    .announcement-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .announcement-card p { font-size: 0.88rem; line-height: 1.5; color: var(--text-primary); margin: 0 0 8px 0; }
    .zoom-card { background: var(--bg-card); border-radius: 12px; padding: 24px; border: 1px solid var(--border-color); text-align: center; }
    .zoom-card h3 { margin: 0 0 8px 0; font-size: 1.1rem; }
    .zoom-card .item-meta { margin: 4px 0; }
    .zoom-btn { display: inline-flex; align-items: center; gap: 6px; background: #2d8cff; color: #fff; border: none; padding: 10px 24px; border-radius: 8px; font-size: 0.85rem; cursor: pointer; font-weight: 500; margin-top: 16px; }
    .zoom-btn:hover { background: #1a7ae6; }
    .not-found { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 80px 20px; text-align: center; }
    .not-found h2 { margin: 0; font-weight: 600; }
    .not-found p { margin: 0; color: var(--text-secondary); }
  `]
})
export class CourseDetailComponent implements OnInit {
  curso: Curso | null = null;
  activeTab = 'sílabo';
  tareas: any[] = [];

  tabs = [
    { label: 'Sílabo', key: 'sílabo' },
    { label: 'Contenido', key: 'contenido' },
    { label: 'Evaluaciones', key: 'evaluaciones' },
    { label: 'Tareas', key: 'tareas' },
    { label: 'Foros', key: 'foros' },
    { label: 'Notas', key: 'notas' },
    { label: 'Anuncios', key: 'anuncios' },
    { label: 'Zoom', key: 'zoom' },
  ];

  contenidoItems = [
    { titulo: 'Introducción a Business Intelligence', descripcion: 'Fundamentos de BI, arquitectura de datos, y el rol del analista en la toma de decisiones estratégicas basadas en datos.', expanded: false },
    { titulo: 'Modelado Dimensional', descripcion: 'Esquemas estrella y copo de nieve, tablas de hechos y dimensiones, y diseño óptimo para Data Warehouses.', expanded: false },
    { titulo: 'Visualización de Datos', descripcion: 'Principios de visualización, selección de gráficos según el tipo de dato, y creación de dashboards interactivos.', expanded: false },
    { titulo: 'Power BI Avanzado', descripcion: 'DAX avanzado, segmentaciones dinámicas, drill-through, y publicación de reportes en el servicio Power BI.', expanded: false },
  ];

  evaluaciones = [
    { nombre: 'Examen Parcial', fecha: '15/08/2026', tipo: 'Examen', peso: '30%' },
    { nombre: 'Trabajo Práctico', fecha: '22/08/2026', tipo: 'Práctico', peso: '40%' },
    { nombre: 'Participación en clase', fecha: 'Permanente', tipo: 'Continua', peso: '30%' },
  ];

  foros = [
    { titulo: '¿Cómo aplicas BI en tu día a día?', autor: 'Mg. Carlos Mendoza', respuestas: 12, ultimaActividad: '10/07/2026' },
    { titulo: 'Dudas sobre modelado dimensional', autor: 'Estudiante A', respuestas: 8, ultimaActividad: '08/07/2026' },
    { titulo: 'Recursos adicionales: Power BI', autor: 'Mg. Carlos Mendoza', respuestas: 5, ultimaActividad: '05/07/2026' },
  ];

  notas = [
    { evaluacion: 'Examen Parcial', peso: '30%', nota: '16', estado: 'Aprobado' },
    { evaluacion: 'Trabajo Práctico 1', peso: '20%', nota: '18', estado: 'Aprobado' },
    { evaluacion: 'Trabajo Práctico 2', peso: '20%', nota: '—', estado: 'Pendiente' },
    { evaluacion: 'Participación', peso: '15%', nota: '15', estado: 'Aprobado' },
    { evaluacion: 'Examen Final', peso: '15%', nota: '—', estado: 'Pendiente' },
  ];

  anuncios = [
    { titulo: 'Bienvenida al ciclo 2026-II', fecha: '01/07/2026', contenido: 'Bienvenidos al curso de Inteligencia de Negocios. Este ciclo trabajaremos con herramientas modernas de BI y proyectos prácticos. Revisen el sílabo para más detalles.', docente: 'Mg. Carlos Mendoza' },
    { titulo: 'Cambio de horario para prácticas', fecha: '05/07/2026', contenido: 'Las sesiones de práctica se trasladan a los días viernes de 2:00 pm a 4:00 pm a partir de la tercera semana. Agende su horario.', docente: 'Coordinación Académica' },
  ];

  constructor(private route: ActivatedRoute, private router: Router, private academicData: AcademicDataService) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    forkJoin({ course: this.academicData.getCourse(id), tasks: this.academicData.getTasks() })
      .subscribe(({ course, tasks }) => {
        this.curso = course;
        this.tareas = tasks.filter(task => task.cursoId === id);
      });
  }

  goBack() { this.router.navigate(['/courses']); }

  getTaskStatusClass(status: string): string {
    const map: Record<string, string> = { 'Pendiente': 'tag-warn', 'En progreso': 'tag-info', 'Entregado': 'tag-success', 'Vencido': 'tag-warn' };
    return map[status] || 'tag-info';
  }
}
