import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="empty-state">
      <span class="empty-icon" [ngClass]="icon"></span>
      <h3 class="empty-title">{{ title }}</h3>
      <p class="empty-message">{{ message }}</p>
      <button
        *ngIf="actionLabel"
        pButton
        type="button"
        [label]="actionLabel"
        [icon]="'pi pi-arrow-right'"
        iconPos="right"
        class="p-button-outlined"
        (click)="onAction()"
      ></button>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 3rem 1.5rem;
    }
    .empty-icon {
      font-size: 3.5rem;
      margin-bottom: 1rem;
      opacity: 0.35;
      color: var(--text-muted, #9ca3af);
    }
    .empty-title {
      margin: 0 0 0.5rem;
      font-size: 1.2rem;
      font-weight: 600;
      color: var(--text-color, #1f2937);
    }
    .empty-message {
      margin: 0 0 1.5rem;
      font-size: 0.9rem;
      color: var(--text-muted, #9ca3af);
      max-width: 320px;
      line-height: 1.5;
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'pi pi-inbox';
  @Input() title = 'Sin contenido';
  @Input() message = 'No hay información disponible para mostrar.';
  @Input() actionLabel?: string;
  @Input() actionLink?: string;
  @Output() action = new EventEmitter<void>();

  onAction(): void {
    this.action.emit();
  }
}
