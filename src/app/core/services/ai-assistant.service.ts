import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, map, throwError, catchError } from 'rxjs';
import { ChatMessage } from '../models/message.model';
import { API_URL } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class AiAssistantService {
  private historyKey = 'sira_chat_history';
  constructor(private http: HttpClient) {}
  getHistory(section = 'general'): ChatMessage[] { const raw = sessionStorage.getItem(`${this.historyKey}:${section}`); return raw ? JSON.parse(raw) : []; }
  saveMessage(msg: ChatMessage, section = 'general'): void { const history = this.getHistory(section); history.push(msg); sessionStorage.setItem(`${this.historyKey}:${section}`, JSON.stringify(history)); }
  clearHistory(section = 'general'): void { sessionStorage.removeItem(`${this.historyKey}:${section}`); }
  getResponse(userMessage: string, courseId?: number): Observable<string> {
    return this.http.post<{ answer: string }>(`${API_URL}/ai/chat`, { message: userMessage, courseId, fast: true }).pipe(
      map(response => response.answer),
      catchError((error: HttpErrorResponse) => throwError(() => new Error(error.error?.message ?? 'SIRA-IA no está disponible.')))
    );
  }
}
