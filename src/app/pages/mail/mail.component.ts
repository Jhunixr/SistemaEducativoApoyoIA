import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Mensaje } from '../../core/models/message.model';
import { AcademicDataService } from '../../core/services/academic-data.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-mail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-page">
      <div class="chat-layout">
        <div class="chat-list-panel">
          <div class="search-input">
            <input type="text" [(ngModel)]="searchText" (input)="filterContacts()" placeholder="Buscar contactos..." />
          </div>
          <div class="contact-list">
            <div
              class="contact-item"
              *ngFor="let contact of filteredContacts"
              [class.active]="selectedContact?.remitente === contact.remitente"
              (click)="selectContact(contact)"
            >
              <div class="contact-avatar" [style.background]="avatarColor(contact.remitente)">
                {{ contact.remitente.charAt(0) }}
              </div>
              <div class="contact-info">
                <div class="contact-name">{{ contact.remitente }}</div>
                <div class="contact-preview">{{ contact.contenido }}</div>
              </div>
              <div class="contact-time">{{ contact.fecha | date:'dd/MM' }}</div>
              <div class="unread-dot" *ngIf="!contact.leido"></div>
            </div>
          </div>
        </div>

        <div class="chat-thread-panel" *ngIf="selectedContact; else emptyState">
          <div class="thread-header">
            <div class="contact-avatar" [style.background]="avatarColor(selectedContact.remitente)">
              {{ selectedContact.remitente.charAt(0) }}
            </div>
            <span>{{ selectedContact.remitente }}</span>
          </div>

          <div class="thread-messages">
            <div *ngFor="let msg of chatMessages" class="msg-bubble" [class.sent]="msg.rol === 'user'" [class.received]="msg.rol === 'contact'">
              <div>{{ msg.contenido }}</div>
              <div class="msg-time">{{ msg.fecha | date:'HH:mm' }}</div>
            </div>
          </div>

          <div class="file-chips" *ngIf="attachedFiles.length">
            <div class="file-chip" *ngFor="let f of attachedFiles; let i = index">
              <span>📎 {{ f }}</span>
              <span class="file-chip-remove" (click)="removeFile(i)">&times;</span>
            </div>
          </div>

          <div class="thread-input">
            <button class="attach-btn" (click)="attachFile()">📎</button>
            <input type="text" [(ngModel)]="inputText" (keyup.enter)="sendMessage()" placeholder="Escribe un mensaje..." />
            <button class="send-btn" (click)="sendMessage()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </div>
        </div>

        <ng-template #emptyState>
          <div class="chat-empty-panel">
            <div class="empty-state">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              <p>Selecciona un contacto para iniciar un chat</p>
            </div>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .chat-page {
      height: calc(100vh - var(--topbar-height) - 48px);
    }
    .chat-layout {
      display: flex;
      height: 100%;
      gap: 0;
      background: #fff;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid var(--border-color);
    }
    .chat-list-panel {
      width: 320px;
      flex-shrink: 0;
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
    }
    .search-input {
      padding: 12px 16px;
      border: none;
      border-bottom: 1px solid var(--border-color);
      font-size: 0.85rem;
      outline: none;
    }
    .search-input input {
      width: 100%;
      border: none;
      outline: none;
      font-size: 0.85rem;
    }
    .contact-list {
      flex: 1;
      overflow-y: auto;
    }
    .contact-item {
      display: flex;
      gap: 12px;
      padding: 12px 16px;
      cursor: pointer;
      transition: background 0.2s;
      border-left: 3px solid transparent;
      align-items: flex-start;
    }
    .contact-item:hover {
      background: #f8fafc;
    }
    .contact-item.active {
      background: #f0f4ff;
      border-left-color: var(--color-blue);
    }
    .contact-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: 600;
      font-size: 0.85rem;
      flex-shrink: 0;
    }
    .contact-info {
      flex: 1;
      min-width: 0;
    }
    .contact-name {
      font-weight: 600;
      font-size: 0.85rem;
    }
    .contact-preview {
      font-size: 0.78rem;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .contact-time {
      font-size: 0.65rem;
      color: var(--text-muted);
      flex-shrink: 0;
      margin-top: 2px;
    }
    .unread-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--color-blue);
      flex-shrink: 0;
      margin-top: 4px;
    }
    .chat-thread-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .thread-header {
      padding: 12px 20px;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      gap: 12px;
      font-weight: 600;
      font-size: 0.9rem;
    }
    .thread-messages {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .msg-bubble {
      max-width: 75%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 0.85rem;
      line-height: 1.5;
    }
    .msg-bubble.sent {
      align-self: flex-end;
      background: var(--color-blue);
      color: #fff;
      border-bottom-right-radius: 4px;
    }
    .msg-bubble.received {
      align-self: flex-start;
      background: #f1f5f9;
      color: var(--text-primary);
      border-bottom-left-radius: 4px;
    }
    .msg-time {
      font-size: 0.6rem;
      opacity: 0.5;
      margin-top: 4px;
    }
    .file-chips {
      display: flex;
      gap: 6px;
      padding: 8px 20px;
      flex-wrap: wrap;
    }
    .file-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      background: #f1f5f9;
      border-radius: 6px;
      padding: 4px 10px;
      font-size: 0.72rem;
      color: var(--text-secondary);
    }
    .file-chip-remove {
      cursor: pointer;
      font-size: 1rem;
      line-height: 1;
      opacity: 0.6;
    }
    .file-chip-remove:hover {
      opacity: 1;
    }
    .thread-input {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      border-top: 1px solid var(--border-color);
    }
    .thread-input input {
      flex: 1;
      padding: 10px 16px;
      border-radius: 20px;
      border: 1px solid var(--border-color);
      font-size: 0.85rem;
      outline: none;
    }
    .send-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--color-blue);
      color: #fff;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
    }
    .attach-btn {
      background: none;
      border: none;
      color: var(--text-muted);
      font-size: 1.1rem;
      cursor: pointer;
      padding: 0;
      line-height: 1;
    }
    .chat-empty-panel {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .empty-state {
      text-align: center;
      color: var(--text-muted);
    }
    .empty-state p {
      margin-top: 12px;
      font-size: 0.9rem;
    }
  `]
})
export class MailComponent implements OnInit {
  searchText = '';
  selectedContact: any = null;
  inputText = '';
  attachedFiles: string[] = [];

  contacts: Array<Mensaje & { _original: Mensaje }> = [];

  filteredContacts = [...this.contacts];

  constructor(private academicData: AcademicDataService, private notifications: NotificationService) {}

  ngOnInit(): void {
    this.academicData.getMessages().subscribe(messages => {
      this.contacts = [...new Map(messages.map(message => [message.remitente, { ...message, _original: message }])).values()];
      this.filterContacts();
    });
  }

  filterContacts(): void {
    const q = this.searchText.toLowerCase().trim();
    this.filteredContacts = q
      ? this.contacts.filter(c => c.remitente.toLowerCase().includes(q))
      : [...this.contacts];
  }

  selectContact(contact: any): void {
    this.selectedContact = contact;
  }

  chatMessages = [
    { id: 1, rol: 'user', contenido: 'Hola, buenos días. Quería consultar sobre la tarea pendiente.', fecha: new Date('2026-07-14T09:00:00') },
    { id: 2, rol: 'contact', contenido: '¡Hola! Claro, dime en qué necesitas ayuda.', fecha: new Date('2026-07-14T09:02:00') },
    { id: 3, rol: 'user', contenido: '¿Podría revisar mi avance antes de la entrega final?', fecha: new Date('2026-07-14T09:05:00') },
    { id: 4, rol: 'contact', contenido: 'Por supuesto, envíame lo que tengas y lo reviso a la brevedad.', fecha: new Date('2026-07-14T09:07:00') },
  ];

  sendMessage(): void {
    const content = this.inputText.trim();
    if (!content || !this.selectedContact) return;
    this.chatMessages = [
      ...this.chatMessages,
      { id: Date.now(), rol: 'user', contenido: content, fecha: new Date() }
    ];
    this.inputText = '';
    this.academicData.sendMessage(this.selectedContact.remitente, content).subscribe(success => {
      if (!success) this.notifications.add('Mensaje guardado en esta sesión; la API no está disponible', 'warning');
    });
  }

  attachFile(): void {
    const fileName = `archivo_${(this.attachedFiles.length + 1).toString().padStart(2, '0')}.pdf`;
    this.attachedFiles = [...this.attachedFiles, fileName];
  }

  removeFile(index: number): void {
    this.attachedFiles = this.attachedFiles.filter((_, i) => i !== index);
  }

  avatarColor(name: string): string {
    const colors = ['#d32f2f', '#1976d2', '#388e3c', '#f57c00', '#7b1fa2', '#00796b', '#c2185b', '#546e7a', '#e64a19', '#303f9f'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }
}
