import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Tarea } from '../../core/models/task.model';
import { NotificationService } from '../../core/services/notification.service';
import { AcademicDataService } from '../../core/services/academic-data.service';
import { AiAssistantService } from '../../core/services/ai-assistant.service';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
  ],
  template: `
    <div class="task-page">
      <button class="back-btn" routerLink="/dashboard">
        <i class="pi pi-arrow-left"></i> Volver a tareas
      </button>

      <div class="task-layout">
        <div class="task-main">
          <div class="task-header">
            <h1>{{ currentTask.titulo }}</h1>
            <span class="task-course-badge">{{ currentTask.cursoNombre }}</span>
          </div>

          <div class="task-instruction-box">
            <div class="instruction-header">
              <i class="pi pi-info-circle"></i>
              <span>Indicaciones de la actividad</span>
            </div>
            <p>{{ currentTask.descripcion }}</p>
          </div>

          <div class="ai-actions">
            <button class="ai-action-btn" [disabled]="aiLoading" (click)="generateDraft()">
              <i class="pi pi-robot"></i>
              <span>Generar borrador con IA</span>
            </button>
            <button class="ai-action-btn outline" [disabled]="aiLoading" (click)="reviewDraft()">
              <i class="pi pi-search"></i>
              <span>Revisar con IA</span>
            </button>
          </div>

          <div class="draft-section">
            <h3>Mi borrador</h3>
            <textarea [(ngModel)]="draftText" placeholder="Escribe aquí tu borrador..."></textarea>
            <div class="draft-actions">
              <input #fileInput type="file" hidden accept=".pdf,.docx,.pptx" (change)="onFileSelected($event)" />
              <div class="file-attach" (click)="fileInput.click()">
                <i class="pi pi-paperclip"></i>
                <span *ngIf="attachedFile">{{ attachedFile }}</span>
                <span *ngIf="!attachedFile">Adjuntar archivo</span>
              </div>
              <button class="submit-btn" [disabled]="submitting" (click)="submitTask()">
                <i class="pi" [ngClass]="submitting ? 'pi-spin pi-spinner' : 'pi-send'"></i> {{ submitting ? 'Enviando...' : 'Enviar tarea' }}
              </button>
            </div>
          </div>

          <div class="success-box" *ngIf="delivered">
            <i class="pi pi-check-circle"></i>
            <div>
              <strong>Tarea entregada</strong>
              <p>Tu tarea ha sido enviada correctamente.</p>
            </div>
          </div>
        </div>

        <div class="task-sidebar">
          <div class="timeline-card">
            <h3>Tu progreso</h3>
            <div class="timeline-steps">
              <div class="timeline-step completed">
                <div class="step-dot completed"></div>
                <div class="step-info">
                  <span class="step-title">Recibido</span>
                  <span class="step-date" *ngIf="delivered">{{ currentDate }}</span>
                </div>
              </div>
              <div class="timeline-step" [class.active]="delivered">
                <div class="step-dot" [class.completed]="delivered"></div>
                <div class="step-info">
                  <span class="step-title">En revisi\u00F3n</span>
                </div>
              </div>
              <div class="timeline-step">
                <div class="step-dot"></div>
                <div class="step-info">
                  <span class="step-title">Calificado</span>
                </div>
              </div>
            </div>
          </div>

          <div class="info-card">
            <div class="info-row">
              <span class="info-label">Fecha l\u00EDmite</span>
              <span class="info-value">{{ currentTask.fechaLimite | date:'dd/MM/yyyy' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Puntaje</span>
              <span class="info-value highlight">{{ currentTask.peso }} pts</span>
            </div>
            <div class="info-row">
              <span class="info-label">Tipo</span>
              <span class="info-value">{{ currentTask.tipo }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .task-page {
        max-width: 1100px;
        margin: 0 auto;
        padding: 1.5rem;
      }

      .back-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: none;
        border: none;
        color: var(--text-secondary, #6b7280);
        font-size: 0.82rem;
        padding: 6px 12px;
        margin-bottom: 16px;
        cursor: pointer;
        border-radius: 6px;
      }

      .back-btn:hover {
        background: var(--bg-page, #f1f5f9);
      }

      .task-layout {
        display: flex;
        gap: 24px;
      }

      .task-main {
        flex: 1;
        min-width: 0;
      }

      .task-header {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 20px;
        flex-wrap: wrap;
      }

      .task-header h1 {
        font-size: 1.4rem;
        font-weight: 700;
        margin: 0;
      }

      .task-course-badge {
        padding: 4px 12px;
        border-radius: 12px;
        background: #e0f2fe;
        color: #0369a1;
        font-size: 0.72rem;
        font-weight: 600;
      }

      .task-instruction-box {
        background: #f8fafc;
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 20px;
        border: 1px solid var(--border-color, #e2e8f0);
      }

      .instruction-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
        font-weight: 600;
        font-size: 0.9rem;
      }

      .instruction-header i {
        color: var(--color-blue, #3b82f6);
      }

      .task-instruction-box p {
        font-size: 0.85rem;
        color: var(--text-secondary, #6b7280);
        line-height: 1.65;
        margin: 0;
      }

      .ai-actions {
        display: flex;
        gap: 10px;
        margin-bottom: 20px;
      }

      .ai-action-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 20px;
        border-radius: 10px;
        border: none;
        background: var(--color-blue, #3b82f6);
        color: #fff;
        font-size: 0.82rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
      }

      .ai-action-btn:hover {
        opacity: 0.9;
        transform: translateY(-1px);
      }

      .ai-action-btn.outline {
        background: transparent;
        border: 1px solid var(--color-blue, #3b82f6);
        color: var(--color-blue, #3b82f6);
      }

      .ai-action-btn.outline:hover {
        background: #f0f4ff;
      }

      .draft-section {
        background: #fff;
        border-radius: 12px;
        padding: 20px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.06);
        margin-bottom: 20px;
      }

      .draft-section h3 {
        font-size: 0.95rem;
        font-weight: 600;
        margin-bottom: 12px;
        margin-top: 0;
      }

      .draft-section textarea {
        width: 100%;
        min-height: 160px;
        padding: 14px;
        border-radius: 10px;
        border: 1px solid var(--border-color, #e2e8f0);
        font-size: 0.85rem;
        line-height: 1.6;
        resize: vertical;
        outline: none;
        box-sizing: border-box;
        font-family: inherit;
      }

      .draft-section textarea:focus {
        border-color: var(--color-blue, #3b82f6);
      }

      .draft-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 12px;
        gap: 12px;
        flex-wrap: wrap;
      }

      .file-attach {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border-radius: 8px;
        border: 1px dashed var(--border-color, #e2e8f0);
        color: var(--text-muted, #9ca3af);
        font-size: 0.8rem;
        cursor: pointer;
        transition: all 0.2s;
      }

      .file-attach:hover {
        border-color: var(--color-blue, #3b82f6);
        color: var(--color-blue, #3b82f6);
      }

      .submit-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 10px 24px;
        border-radius: 10px;
        border: none;
        background: var(--color-blue, #3b82f6);
        color: #fff;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
      }

      .submit-btn:hover {
        opacity: 0.9;
        transform: translateY(-1px);
      }

      .success-box {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 16px 20px;
        background: #f0fdf4;
        border-radius: 12px;
        border: 1px solid #bbf7d0;
        margin-bottom: 20px;
      }

      .success-box i {
        font-size: 1.5rem;
        color: #22c55e;
      }

      .success-box strong {
        font-size: 0.9rem;
        display: block;
      }

      .success-box p {
        font-size: 0.8rem;
        color: var(--text-secondary, #6b7280);
        margin: 4px 0 0;
      }

      .task-sidebar {
        width: 300px;
        flex-shrink: 0;
      }

      .timeline-card {
        background: #fff;
        border-radius: 12px;
        padding: 20px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.06);
        margin-bottom: 16px;
      }

      .timeline-card h3 {
        font-size: 0.9rem;
        font-weight: 600;
        margin: 0 0 16px;
      }

      .timeline-steps {
        display: flex;
        flex-direction: column;
        gap: 0;
      }

      .timeline-step {
        display: flex;
        gap: 12px;
        padding-bottom: 20px;
        position: relative;
      }

      .timeline-step:last-child {
        padding-bottom: 0;
      }

      .step-dot {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid #cbd5e1;
        background: #fff;
        flex-shrink: 0;
        margin-top: 3px;
        position: relative;
        z-index: 1;
      }

      .step-dot.completed {
        background: #22c55e;
        border-color: #22c55e;
      }

      .step-dot::after {
        content: '';
        position: absolute;
        top: 18px;
        left: 7px;
        width: 2px;
        height: calc(100% - 8px);
        background: var(--border-color, #e2e8f0);
      }

      .timeline-step:last-child .step-dot::after {
        display: none;
      }

      .step-info {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .step-title {
        font-size: 0.82rem;
        font-weight: 500;
        color: var(--text-primary, #1e293b);
      }

      .step-date {
        font-size: 0.7rem;
        color: var(--text-muted, #9ca3af);
      }

      .info-card {
        background: #fff;
        border-radius: 12px;
        padding: 16px 20px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.06);
      }

      .info-row {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px solid var(--border-color, #e2e8f0);
      }

      .info-row:last-child {
        border-bottom: none;
      }

      .info-label {
        font-size: 0.8rem;
        color: var(--text-muted, #9ca3af);
      }

      .info-value {
        font-size: 0.85rem;
        font-weight: 600;
      }

      .info-value.highlight {
        color: var(--color-blue, #3b82f6);
        font-size: 1.05rem;
      }

      @media (max-width: 768px) {
        .task-layout {
          flex-direction: column;
        }

        .task-sidebar {
          width: 100%;
        }
      }
    `,
  ],
})
export class TasksComponent implements OnInit {
  currentTask: Tarea = { id: 0, cursoId: 0, cursoNombre: '', titulo: '', descripcion: '', fechaLimite: '', estado: 'Pendiente', tipo: '', peso: 0, rubrica: [], archivoSimulado: '' };
  draftText = '';
  attachedFile: string | null = null;
  selectedFile: File | null = null;
  delivered = false;
  submitting = false;
  aiLoading = false;
  currentDate = new Date().toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  constructor(
    private notificationService: NotificationService,
    private academicData: AcademicDataService,
    private aiAssistant: AiAssistantService
  ) {}

  ngOnInit(): void {
    this.academicData.getTasks().subscribe({ next: tasks => {
      if (!tasks.length) return;
      this.currentTask = tasks[0];
      this.delivered = this.currentTask.estado === 'Entregado';
    }, error: () => this.notificationService.add('No se pudieron cargar las tareas desde la API', 'error') });
  }

  submitTask(): void {
    if (!this.selectedFile) {
      this.notificationService.add('Adjunta un archivo PDF, DOCX o PPTX antes de enviar', 'warning');
      return;
    }
    this.submitting = true;
    this.academicData.uploadTaskFile(this.currentTask.id, this.selectedFile).subscribe({ next: fileUrl => {
      if (!fileUrl) {
        this.submitting = false;
        this.notificationService.add('No se pudo cargar el archivo. Verifica la API e inténtalo nuevamente', 'error');
        return;
      }
      this.completeSubmission(fileUrl);
    }, error: () => { this.submitting = false; this.notificationService.add('No se pudo cargar el archivo privado', 'error'); } });
  }

  private completeSubmission(fileUrl: string): void {
    this.academicData.submitTask(this.currentTask.id, fileUrl).subscribe({ next: success => {
      this.submitting = false;
      if (!success) {
        this.notificationService.add('No se pudo registrar la entrega', 'error');
        return;
      }
      this.delivered = true;
      this.currentDate = new Date().toLocaleDateString('es-ES', {
        day: '2-digit', month: '2-digit', year: 'numeric'
      });
      this.notificationService.add('Tarea entregada correctamente', 'success');
    }, error: () => { this.submitting = false; this.notificationService.add('No se pudo registrar la entrega', 'error'); } });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (!file) return;
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !['pdf', 'docx', 'pptx'].includes(extension) || file.size > 20 * 1024 * 1024) {
      this.notificationService.add('Solo se permiten archivos PDF, DOCX o PPTX de hasta 20 MB', 'warning');
      input.value = '';
      return;
    }
    this.selectedFile = file;
    this.attachedFile = file.name;
  }

  generateDraft(): void {
    this.aiLoading = true;
    const prompt = `Crea un borrador académico para la tarea "${this.currentTask.titulo}". Consigna: ${this.currentTask.descripcion}. Señala qué partes debo personalizar.`;
    this.aiAssistant.getResponse(prompt, this.currentTask.cursoId).subscribe({ next: response => {
      this.draftText = response;
      this.aiLoading = false;
    }, error: error => { this.aiLoading = false; this.notificationService.add(error.message, 'error'); } });
  }

  reviewDraft(): void {
    if (!this.draftText.trim()) {
      this.notificationService.add('Escribe o genera un borrador antes de revisarlo', 'warning');
      return;
    }
    this.aiLoading = true;
    const prompt = `Revisa este borrador para la tarea "${this.currentTask.titulo}" y dame mejoras concretas sin reemplazar mi trabajo:\n\n${this.draftText}`;
    this.aiAssistant.getResponse(prompt, this.currentTask.cursoId).subscribe({ next: response => {
      this.draftText = `${this.draftText}\n\n--- Revisión de SIRA-IA ---\n${response}`;
      this.aiLoading = false;
    }, error: error => { this.aiLoading = false; this.notificationService.add(error.message, 'error'); } });
  }
}
