import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AcademicDataService } from '../../core/services/academic-data.service';

interface Course {
  id: number;
  nombre: string;
  docente: string;
  avance: number;
}

interface WeeklyActivity {
  day: string;
  title: string;
  time: string;
  course: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-wrapper">
      <div class="banner-hero">
        <div class="banner-content">
          <h1 class="banner-title">¡Bienvenido, {{ userName }}!</h1>
          <p class="banner-subtitle">Sigue aprendiendo y alcanza tus metas académicas</p>
        </div>
        <div class="banner-dots">
          <span class="dot active"></span>
          <span class="dot"></span>
          <span class="dot"></span>
        </div>
      </div>

      <div class="content-row">
        <div class="content-main">
          <div class="section-header">
            <h2>Mis cursos</h2>
            <select class="filter-select">
              <option>Todos</option>
              <option>Activos</option>
            </select>
          </div>
          <div class="course-grid">
            <div class="course-card" *ngFor="let curso of courses">
              <div class="card-img" [style.background]="getGradient(curso.id)">
                <span class="card-percent-badge">{{ curso.avance }}%</span>
              </div>
              <div class="card-body">
                <h3>{{ curso.nombre }}</h3>
                <div class="card-teacher">
                  <div class="teacher-avatar" [style.background]="teacherColor(curso.id)">{{ curso.docente.charAt(0) }}</div>
                  <span>{{ curso.docente }}</span>
                </div>
                <div class="card-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" [style.width.%]="curso.avance" [style.background]="progressColor(curso.id)"></div>
                  </div>
                  <span class="progress-text">{{ curso.avance }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="content-sidebar">
          <div class="weekly-card">
            <h3>Actividades semanales</h3>
            <div class="activity-list">
              <div class="activity-item" *ngFor="let act of weeklyActivities">
                <div class="activity-day">{{ act.day }}</div>
                <div class="activity-info">
                  <span class="activity-title">{{ act.title }}</span>
                  <span class="activity-meta">{{ act.time }} • {{ act.course }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-wrapper {}
    .banner-hero {
      background: linear-gradient(135deg, #0f1a3e, #1a2d6d);
      border-radius: 16px;
      padding: 32px 40px;
      color: #fff;
      position: relative;
      overflow: hidden;
      margin-bottom: 24px;
    }
    .banner-content { position: relative; z-index: 1; }
    .banner-title { font-size: 1.6rem; font-weight: 700; margin: 0 0 4px; }
    .banner-subtitle { color: rgba(255,255,255,0.7); font-size: 0.9rem; margin: 0; }
    .banner-dots {
      position: absolute; bottom: 16px; right: 24px;
      display: flex; gap: 6px;
    }
    .dot {
      width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,0.3);
    }
    .dot.active { background: #fff; width: 20px; border-radius: 4px; }
    .content-row { display: flex; gap: 24px; }
    .content-main { flex: 1; }
    .content-sidebar { width: 320px; flex-shrink: 0; }
    .section-header {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;
    }
    .section-header h2 { font-size: 1.2rem; font-weight: 700; margin: 0; }
    .filter-select {
      padding: 6px 12px; border-radius: 8px; border: 1px solid var(--border-color, #e2e8f0);
      font-size: 0.82rem; background: #fff; outline: none;
    }
    .course-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px;
    }
    .course-card {
      background: #fff; border-radius: 12px; overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08); cursor: pointer;
      transition: transform 0.25s ease, box-shadow 0.25s ease;
    }
    .course-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 20px rgba(0,0,0,0.1);
    }
    .card-img {
      height: 140px; position: relative; display: flex;
      align-items: flex-end; justify-content: flex-end; padding: 12px;
    }
    .card-percent-badge {
      background: rgba(0,0,0,0.4); backdrop-filter: blur(4px);
      color: #fff; padding: 2px 8px; border-radius: 8px;
      font-size: 0.75rem; font-weight: 600;
    }
    .card-body { padding: 16px; }
    .card-body h3 {
      font-size: 0.95rem; font-weight: 600; margin: 0 0 10px; line-height: 1.3;
    }
    .card-teacher {
      display: flex; align-items: center; gap: 8px; margin-bottom: 12px;
    }
    .teacher-avatar {
      width: 28px; height: 28px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-size: 0.65rem; font-weight: 600;
    }
    .card-teacher span { font-size: 0.8rem; color: var(--text-secondary, #64748b); }
    .card-progress { display: flex; align-items: center; gap: 10px; }
    .progress-bar {
      flex: 1; height: 6px; background: #e2e8f0; border-radius: 3px; overflow: hidden;
    }
    .progress-fill { height: 100%; border-radius: 3px; transition: width 0.3s; }
    .progress-text { font-size: 0.75rem; font-weight: 600; color: var(--text-secondary, #64748b); }
    .weekly-card {
      background: #fff; border-radius: 12px; padding: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    .weekly-card h3 { font-size: 0.95rem; font-weight: 600; margin: 0 0 14px; }
    .activity-list { display: flex; flex-direction: column; gap: 0; }
    .activity-item {
      display: flex; gap: 12px; padding: 10px 0;
      border-bottom: 1px solid var(--border-color, #e2e8f0);
    }
    .activity-item:last-child { border-bottom: none; }
    .activity-day {
      font-size: 0.7rem; font-weight: 700; color: var(--text-secondary, #64748b);
      width: 24px; flex-shrink: 0; text-align: center;
    }
    .activity-info { display: flex; flex-direction: column; gap: 2px; }
    .activity-title { font-size: 0.82rem; font-weight: 500; }
    .activity-meta { font-size: 0.72rem; color: var(--text-muted, #94a3b8); }
    @media (max-width: 1024px) {
      .content-row { flex-direction: column; }
      .content-sidebar { width: 100%; }
    }
    @media (max-width: 768px) {
      .course-grid { grid-template-columns: 1fr; }
      .banner-hero { padding: 24px; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  userName = '';

  courses: Course[] = [
    { id: 1, nombre: 'Inteligencia de Negocios', docente: 'Mg. Carlos Mendoza', avance: 65 },
    { id: 2, nombre: 'Gestión del Servicio TI', docente: 'Ing. Rosa Huamán', avance: 50 },
    { id: 3, nombre: 'Seguridad Informática', docente: 'Dr. Alberto Ríos', avance: 40 },
    { id: 4, nombre: 'Metodología de la Investigación', docente: 'Dra. María López', avance: 80 },
    { id: 5, nombre: 'Desarrollo de Aplicaciones Web', docente: 'Ing. Pedro Sánchez', avance: 30 },
    { id: 6, nombre: 'Ética Profesional', docente: 'Mg. Lucía Fernández', avance: 90 }
  ];

  weeklyActivities: WeeklyActivity[] = [
    { day: 'Lun', title: 'Análisis de datos con Power BI', time: '10:00 - 12:00', course: 'Inteligencia de Negocios' },
    { day: 'Mar', title: 'Implementación de ITIL', time: '14:00 - 16:00', course: 'Gestión del Servicio TI' },
    { day: 'Mié', title: 'Análisis de Vulnerabilidades', time: '09:00 - 11:00', course: 'Seguridad Informática' },
    { day: 'Jue', title: 'Revisión de marco teórico', time: '15:00 - 17:00', course: 'Metodología de la Investigación' },
    { day: 'Vie', title: 'Desarrollo de módulo frontend', time: '08:00 - 10:00', course: 'Desarrollo de Aplicaciones Web' }
  ];

  constructor(private authService: AuthService, private academicData: AcademicDataService) {}

  ngOnInit(): void {
    this.userName = this.authService.user?.nombre ?? 'Usuario';
    this.academicData.getCourses().subscribe(courses => {
      this.courses = courses.map(course => ({
        id: course.id, nombre: course.nombre, docente: course.docente, avance: course.avance
      }));
    });
  }

  getGradient(id: number): string {
    const gradients = [
      'linear-gradient(135deg, #667eea, #764ba2)',
      'linear-gradient(135deg, #ff758c, #ff7eb3)',
      'linear-gradient(135deg, #4facfe, #00f2fe)',
      'linear-gradient(135deg, #43e97b, #38f9d7)',
      'linear-gradient(135deg, #fa709a, #fee140)',
      'linear-gradient(135deg, #a18cd1, #fbc2eb)'
    ];
    return gradients[(id - 1) % gradients.length];
  }

  teacherColor(id: number): string {
    const colors = ['#667eea', '#ff758c', '#4facfe', '#43e97b', '#fa709a', '#a18cd1'];
    return colors[(id - 1) % colors.length];
  }

  progressColor(id: number): string {
    const colors = ['#005cff', '#ff425a', '#8b5cf6', '#22c55e', '#f59e0b', '#c95000'];
    return colors[(id - 1) % colors.length];
  }
}
