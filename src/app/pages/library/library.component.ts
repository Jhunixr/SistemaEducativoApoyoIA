import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Material } from '../../core/models/course.model';
import { AcademicDataService } from '../../core/services/academic-data.service';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="library-page">
      <div class="library-header">
        <h1>Biblioteca</h1>
        <p>Explora los materiales educativos disponibles</p>
      </div>

      <div class="library-search">
        <input type="text" [(ngModel)]="searchTerm" (input)="filterMateriales()" placeholder="Buscar materiales..." />
      </div>

      <div class="resource-grid" *ngIf="filteredMateriales.length; else emptyState">
        <div class="resource-card" *ngFor="let m of filteredMateriales">
          <div class="resource-icon">{{ iconForType(m.tipo) }}</div>
          <div class="resource-title">{{ m.titulo }}</div>
          <div class="resource-type" [style.background]="badgeColor(m.tipo)">{{ m.tipo }}</div>
          <div class="resource-desc">{{ m.descripcion }}</div>
        </div>
      </div>

      <ng-template #emptyState>
        <div class="empty-state">
          <p>No se encontraron materiales</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .library-page {
      max-width: 1100px;
      margin: 0 auto;
      padding: 0.5rem 0;
    }
    .library-header {
      margin-bottom: 1.5rem;
    }
    .library-header h1 {
      font-size: 1.5rem;
      font-weight: 700;
      margin: 0 0 4px;
      color: var(--text-primary);
    }
    .library-header p {
      margin: 0;
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .library-search {
      margin-bottom: 1.5rem;
    }
    .library-search input {
      width: 100%;
      padding: 10px 16px;
      border-radius: 10px;
      border: 1px solid var(--border-color);
      font-size: 0.85rem;
      outline: none;
      box-sizing: border-box;
    }
    .resource-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 1rem;
    }
    .resource-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      border: 1px solid var(--border-color);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .resource-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 6px 20px rgba(0,0,0,0.07);
    }
    .resource-icon {
      font-size: 2rem;
      margin-bottom: 10px;
    }
    .resource-title {
      font-size: 0.9rem;
      font-weight: 600;
      margin-bottom: 8px;
      color: var(--text-primary);
      line-height: 1.3;
    }
    .resource-type {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 600;
      color: #fff;
      padding: 2px 10px;
      border-radius: 6px;
      margin-bottom: 8px;
    }
    .resource-desc {
      font-size: 0.78rem;
      color: var(--text-secondary);
      line-height: 1.4;
    }
    .empty-state {
      text-align: center;
      padding: 3rem;
      color: var(--text-muted);
    }
  `]
})
export class LibraryComponent implements OnInit {
  searchTerm = '';
  materiales: Material[] = [];
  filteredMateriales: Material[] = [];

  constructor(private academicData: AcademicDataService) {}

  ngOnInit(): void {
    this.academicData.getMaterials().subscribe(materiales => {
      this.materiales = materiales;
      this.filterMateriales();
    });
  }

  filterMateriales(): void {
    const q = this.searchTerm.toLowerCase().trim();
    this.filteredMateriales = q
      ? this.materiales.filter(m => m.titulo.toLowerCase().includes(q) || m.descripcion.toLowerCase().includes(q))
      : [...this.materiales];
  }

  iconForType(tipo: string): string {
    const map: Record<string, string> = {
      PDF: '📄',
      'Guía': '📋',
      'Lectura': '📖',
      'Video': '🎬',
      'Enlace': '🔗'
    };
    return map[tipo] || '📄';
  }

  badgeColor(tipo: string): string {
    const map: Record<string, string> = {
      PDF: '#1976d2',
      'Guía': '#f57c00',
      'Lectura': '#388e3c',
      'Video': '#7b1fa2',
      'Enlace': '#00796b'
    };
    return map[tipo] || '#888';
  }
}
