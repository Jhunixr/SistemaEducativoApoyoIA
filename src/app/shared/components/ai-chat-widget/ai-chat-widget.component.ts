import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiAssistantService } from '../../../core/services/ai-assistant.service';
import { ChatMessage } from '../../../core/models/message.model';

@Component({
  selector: 'app-ai-chat-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-widget">
      <button class="chat-fab" (click)="toggleChat()">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2a2 2 0 0 1 2 2v2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V4a2 2 0 0 1 2-2z"/>
          <circle cx="9" cy="12" r="1"/>
          <circle cx="15" cy="12" r="1"/>
          <path d="M9 16h6"/>
        </svg>
      </button>

      <div class="chat-panel" *ngIf="open">
        <div class="chat-header">
          <div>
            <div class="header-title">SIRA-IA</div>
            <div class="header-subtitle">Asistente acad\u00e9mico</div>
          </div>
          <button class="close-btn" (click)="toggleChat()">\u2715</button>
        </div>

        <div class="chat-sections">
          <button *ngFor="let section of sections" (click)="selectSection(section.id)" [class.active]="activeSection === section.id">{{ section.label }}</button>
        </div>

        <div class="chat-messages" #scrollContainer>
          <div *ngFor="let msg of messages" class="message" [class.user]="msg.rol === 'user'" [class.assistant]="msg.rol === 'assistant'">
            <div class="message-content">{{ msg.contenido }}</div>
            <div class="message-time">{{ msg.fecha | date:'HH:mm' }}</div>
          </div>
          <div *ngIf="loading" class="message assistant">
            <div class="typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>

        <div class="quick-actions">
          <button class="quick-btn" (click)="sendQuickAction('Analizar tarea')">Analizar tarea</button>
          <button class="quick-btn" (click)="sendQuickAction('Generar estructura')">Generar estructura</button>
          <button class="quick-btn" (click)="sendQuickAction('Revisar entrega')">Revisar entrega</button>
          <div class="row2">
            <button class="quick-btn" (click)="sendQuickAction('Plan 30 min')">Plan 30 min</button>
            <button class="quick-btn" (click)="sendQuickAction('Explicar APA')">Explicar APA</button>
          </div>
        </div>

        <div class="chat-input">
          <input
            type="text"
            [(ngModel)]="inputText"
            (keyup.enter)="sendMessage()"
            placeholder="Escribe tu mensaje..."
            class="input-field"
          />
          <button class="send-btn" (click)="sendMessage()" [disabled]="!inputText.trim()">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="19" x2="12" y2="5"/>
              <polyline points="5 12 12 5 19 12"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :root {
      --color-blue: #005cff;
      --color-blue-dark: #003dba;
      --border-color: #e2e8f0;
      --text-secondary: #64748b;
    }
    .chat-widget { position: fixed; bottom: 20px; right: 20px; z-index: 1000; font-family: 'Segoe UI', system-ui, sans-serif; }
    .chat-fab {
      width: 52px; height: 52px; border-radius: 50%;
      background: linear-gradient(135deg, #005cff, #003dba);
      border: none; color: #fff; font-size: 1.3rem; cursor: pointer;
      box-shadow: 0 4px 16px rgba(0,92,255,0.35);
      display: flex; align-items: center; justify-content: center;
      transition: all 0.2s;
    }
    .chat-fab:hover { transform: scale(1.05); box-shadow: 0 6px 24px rgba(0,92,255,0.4); }
    .chat-panel {
      position: fixed; bottom: 80px; right: 20px; width: 365px; height: 520px;
      background: #fff; border-radius: 16px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.15);
      display: flex; flex-direction: column; overflow: hidden;
      animation: slideUp 0.3s ease;
    }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .chat-header {
      background: linear-gradient(135deg, #005cff, #003dba);
      color: #fff; padding: 14px 16px;
      display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;
    }
    .header-title { font-weight: 700; font-size: 0.95rem; }
    .header-subtitle { font-size: 0.7rem; opacity: 0.8; }
    .close-btn { background: none; border: none; color: #fff; font-size: 1.1rem; cursor: pointer; opacity: 0.7; padding: 0; line-height: 1; }
    .close-btn:hover { opacity: 1; }
    .chat-sections { display:flex; gap:6px; overflow-x:auto; padding:8px 12px; border-bottom:1px solid var(--border-color); }
    .chat-sections button { border:1px solid var(--border-color); background:#fff; border-radius:14px; padding:4px 9px; white-space:nowrap; font-size:.68rem; cursor:pointer; color:var(--text-secondary); }
    .chat-sections button.active { background:#e8f0ff; border-color:var(--color-blue); color:var(--color-blue); font-weight:600; }
    .chat-messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 8px; }
    .message {
      max-width: 85%; padding: 10px 14px; border-radius: 12px;
      font-size: 0.82rem; line-height: 1.5; word-wrap: break-word;
    }
    .message.user {
      align-self: flex-end;
      background: linear-gradient(135deg, #005cff, #003dba);
      color: #fff; border-bottom-right-radius: 4px;
    }
    .message.assistant {
      align-self: flex-start;
      background: #f1f5f9; color: #0f172a; border-bottom-left-radius: 4px;
    }
    .message-time { font-size: 0.6rem; opacity: 0.5; margin-top: 4px; }
    .typing-indicator { display: flex; gap: 4px; padding: 4px 0; }
    .typing-indicator span {
      width: 7px; height: 7px; border-radius: 50%; background: #94a3b8;
      animation: typing 1.4s infinite ease-in-out;
    }
    .typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
    .typing-indicator span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes typing {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-6px); }
    }
    .quick-actions {
      display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px;
      padding: 8px 12px; border-top: 1px solid var(--border-color); flex-shrink: 0;
    }
    .quick-actions .row2 {
      grid-column: 1 / -1; display: flex; gap: 4px; justify-content: center;
    }
    .quick-btn {
      font-size: 0.7rem; padding: 5px 10px; border-radius: 14px;
      border: 1px solid var(--border-color); background: #fff;
      color: var(--text-secondary); cursor: pointer; transition: all 0.2s;
      white-space: nowrap;
    }
    .quick-btn:hover { border-color: var(--color-blue); color: var(--color-blue); }
    .chat-input {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 12px; border-top: 1px solid var(--border-color); flex-shrink: 0;
    }
    .input-field {
      flex: 1; padding: 8px 16px; border-radius: 20px;
      border: 1px solid var(--border-color); font-size: 0.82rem; outline: none;
    }
    .input-field:focus { border-color: var(--color-blue); }
    .send-btn {
      width: 34px; height: 34px; border-radius: 50%; background: var(--color-blue);
      border: none; color: #fff; display: flex; align-items: center;
      justify-content: center; cursor: pointer; font-size: 0.85rem; flex-shrink: 0;
    }
    .send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class AiChatWidgetComponent {
  open = false;
  inputText = '';
  loading = false;
  messages: ChatMessage[] = [];
  readonly sections = [
    { id: 'general', label: 'General' }, { id: 'courses', label: 'Cursos' },
    { id: 'tasks', label: 'Tareas' }, { id: 'planning', label: 'Planificación' }
  ];
  activeSection = 'general';
  private msgId = 0;

  quickActions = ['Analizar tarea', 'Generar estructura', 'Revisar entrega', 'Plan 30 min', 'Explicar APA'];

  constructor(private aiService: AiAssistantService) {
    this.messages = this.aiService.getHistory(this.activeSection);
    this.msgId = this.messages.length > 0 ? Math.max(...this.messages.map(m => m.id)) + 1 : 1;
    if (this.messages.length === 0) {
      this.addWelcomeMessage();
    }
  }

  private addWelcomeMessage(): void {
    const welcome: ChatMessage = {
      id: this.msgId++,
      rol: 'assistant',
      contenido: '\u00a1Hola! Soy SIRA-IA, tu asistente acad\u00e9mico con inteligencia artificial. Puedo ayudarte a preparar tus tareas, resolver dudas y optimizar tu tiempo de estudio. \u00bfEn qu\u00e9 te gustar\u00eda que te ayude hoy?',
      fecha: new Date()
    };
    this.messages.push(welcome);
    this.aiService.saveMessage(welcome, this.activeSection);
  }

  toggleChat(): void {
    this.open = !this.open;
  }

  selectSection(section: string): void {
    if (this.loading || section === this.activeSection) return;
    this.activeSection = section;
    this.messages = this.aiService.getHistory(section);
    this.msgId = this.messages.length ? Math.max(...this.messages.map(m => m.id)) + 1 : 1;
    if (!this.messages.length) this.addWelcomeMessage();
  }

  sendMessage(): void {
    const text = this.inputText.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: this.msgId++,
      rol: 'user',
      contenido: text,
      fecha: new Date()
    };
    this.messages.push(userMsg);
    this.aiService.saveMessage(userMsg, this.activeSection);
    this.inputText = '';
    this.loading = true;

    this.aiService.getResponse(text).subscribe({ next: response => {
      const assistantMsg: ChatMessage = {
        id: this.msgId++,
        rol: 'assistant',
        contenido: response,
        fecha: new Date()
      };
      this.messages.push(assistantMsg);
      this.aiService.saveMessage(assistantMsg, this.activeSection);
      this.loading = false;
    }, error: error => {
      const assistantMsg: ChatMessage = { id: this.msgId++, rol: 'assistant', contenido: error.message, fecha: new Date() };
      this.messages.push(assistantMsg); this.loading = false;
    } });
  }

  sendQuickAction(label: string): void {
    this.inputText = label;
    this.sendMessage();
  }
}
