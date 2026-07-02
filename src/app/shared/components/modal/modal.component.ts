import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule, DialogModule],
  template: `
    <p-dialog
      [header]="header"
      [(visible)]="visible"
      (visibleChange)="onVisibleChange($event)"
      [modal]="true"
      [style]="{ width: width }"
      [draggable]="false"
      [resizable]="false"
    >
      <ng-content></ng-content>
    </p-dialog>
  `,
  styles: [`
    :host { display: contents; }
  `]
})
export class ModalComponent {
  @Input() visible = false;
  @Input() header = '';
  @Input() width = '50vw';
  @Output() visibleChange = new EventEmitter<boolean>();

  onVisibleChange(value: boolean): void {
    this.visible = value;
    this.visibleChange.emit(value);
  }
}
