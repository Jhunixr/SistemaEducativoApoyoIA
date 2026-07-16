import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { BadgeModule } from 'primeng/badge';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { Curso } from '../../core/models/course.model';
import { AcademicDataService } from '../../core/services/academic-data.service';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ButtonModule, CardModule, ProgressBarModule, TagModule, InputTextModule, BadgeModule, IconFieldModule, InputIconModule],
  template: `
    <div class="courses-page">
      <div class="header">
        <div class="header-left">
          <h1>Mis Cursos <p-badge [value]="filteredCourses.length" severity="info"></p-badge></h1>
          <p class="header-subtitle">Gestiona y da seguimiento a tus cursos activos</p>
        </div>
        <p-iconfield>
          <p-inputicon styleClass="pi pi-search" />
          <input pInputText type="text" [(ngModel)]="searchTerm" (input)="filterCourses()" placeholder="Buscar curso..." class="search-input" />
        </p-iconfield>
      </div>

      <div *ngIf="filteredCourses.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="pi pi-search"></i>
        </div>
        <h3>Sin resultados</h3>
        <p>No se encontraron cursos que coincidan con "{{ searchTerm }}"</p>
        <button pButton label="Limpiar búsqueda" icon="pi pi-times" (click)="searchTerm = ''; filterCourses()" class="p-button-outlined"></button>
      </div>

      <div *ngIf="filteredCourses.length > 0" class="courses-grid">
        <p-card *ngFor="let curso of filteredCourses" class="course-card">
          <ng-template pTemplate="header">
            <div class="card-header-gradient" [ngStyle]="{ 'background': getHeaderGradient(curso.nombre) }">
              <span class="card-initial">{{ curso.nombre.charAt(0) }}</span>
              <p-tag [value]="curso.estado" [severity]="getStatusSeverity(curso.estado)" class="card-status-tag"></p-tag>
            </div>
          </ng-template>
          <ng-template pTemplate="title">
            <span class="course-name">{{ curso.nombre }}</span>
          </ng-template>
          <ng-template pTemplate="subtitle">
            <div class="teacher-row">
              <i class="pi pi-user"></i> {{ curso.docente }}
            </div>
          </ng-template>
          <div class="card-body">
            <div class="progress-section">
              <div class="progress-label">
                <span>Avance</span>
                <span class="progress-value">{{ curso.avance }}%</span>
              </div>
              <p-progressBar [value]="curso.avance" [style]="{ 'height': '6px', 'border-radius': '3px' }"></p-progressBar>
            </div>
            <div class="info-row">
              <div class="info-item">
                <i class="pi pi-check-square"></i>
                <span>{{ curso.tareas }} tareas</span>
              </div>
              <div class="info-item">
                <i class="pi pi-file"></i>
                <span>{{ curso.materiales }} materiales</span>
              </div>
              <div class="info-item">
                <i class="pi pi-calendar"></i>
                <span>{{ curso.proximaClase }}</span>
              </div>
            </div>
          </div>
          <ng-template pTemplate="footer">
            <button pButton label="Ver curso" icon="pi pi-arrow-right" iconPos="right" [routerLink]="['/courses', curso.id]" class="p-button-sm w-full"></button>
          </ng-template>
        </p-card>
      </div>
    </div>
  `,
  styles: [`
    .courses-page { padding: 0.5rem 0; }
    .header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .header-left h1 {
      margin: 0;
      font-size: 1.75rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .header-subtitle {
      margin: 0.25rem 0 0 0;
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
    .search-input { border-radius: 8px; width: 300px; }
    .courses-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }
    @media (max-width: 1024px) {
      .courses-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .courses-grid { grid-template-columns: 1fr; }
      .header { flex-direction: column; }
      .search-input { width: 100%; }
    }
    .course-card { border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.06); transition: transform 0.2s, box-shadow 0.2s; }
    .course-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
    :host ::ng-deep .course-card .p-card-body { padding: 0; }
    :host ::ng-deep .course-card .p-card-content { padding: 1rem 1.25rem; }
    :host ::ng-deep .course-card .p-card-footer { padding: 0 1.25rem 1.25rem 1.25rem; }
    :host ::ng-deep .course-card .p-card-title { padding: 0 1.25rem; margin-top: 0.25rem; }
    :host ::ng-deep .course-card .p-card-subtitle { padding: 0 1.25rem; }
    .card-header-gradient {
      height: 90px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.25rem;
      position: relative;
      overflow: hidden;
    }
    .card-header-gradient::after {
      content: '';
      position: absolute;
      top: -30%;
      right: -10%;
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: rgba(255,255,255,0.1);
    }
    .card-header-gradient::before {
      content: '';
      position: absolute;
      bottom: -20%;
      left: -5%;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: rgba(255,255,255,0.08);
    }
    .card-initial {
      font-size: 2.4rem;
      font-weight: 800;
      color: rgba(255,255,255,0.95);
      text-shadow: 0 2px 8px rgba(0,0,0,0.15);
      z-index: 1;
    }
    .card-status-tag { z-index: 1; }
    .course-name { font-weight: 600; font-size: 1.05rem; display: block; }
    .teacher-row { display: flex; align-items: center; gap: 0.4rem; font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.15rem; }
    .teacher-row i { font-size: 0.85rem; }
    .card-body { display: flex; flex-direction: column; gap: 0.85rem; margin-top: 0.25rem; }
    .progress-section { display: flex; flex-direction: column; gap: 0.3rem; }
    .progress-label { display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-secondary); }
    .progress-value { font-weight: 600; color: var(--primary); }
    .info-row { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .info-item { display: flex; align-items: center; gap: 0.35rem; font-size: 0.8rem; color: var(--text-secondary); }
    .info-item i { font-size: 0.85rem; color: var(--primary); }
    .w-full { width: 100%; }
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      padding: 5rem 2rem;
      text-align: center;
      color: var(--text-secondary);
    }
    .empty-icon {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background: var(--surface-100);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 0.5rem;
    }
    .empty-icon i { font-size: 2rem; color: var(--text-secondary); }
    .empty-state h3 { margin: 0; color: var(--text-primary); font-weight: 600; }
    .empty-state p { margin: 0; font-size: 0.9rem; }
  `]
})
export class CoursesComponent implements OnInit {
  searchTerm = '';
  courses: Curso[] = [];
  filteredCourses: Curso[] = [];

  constructor(private academicData: AcademicDataService) {}

  ngOnInit(): void {
    this.academicData.getCourses().subscribe(courses => {
      this.courses = courses;
      this.filterCourses();
    });
  }

  filterCourses(): void {
    const term = this.searchTerm.toLowerCase().trim();
    this.filteredCourses = this.courses.filter(c => c.nombre.toLowerCase().includes(term));
  }

  getHeaderGradient(name: string): string {
    const gradients = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
      'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)',
      'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
    ];
    const hash = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return gradients[hash % gradients.length];
  }

  getStatusSeverity(estado: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'> = { 'Activo': 'success', 'Finalizado': 'info', 'Pendiente': 'warn' };
    return map[estado] || 'info';
  }
}
