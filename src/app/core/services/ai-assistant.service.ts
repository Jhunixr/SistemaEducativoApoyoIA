import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { ChatMessage } from '../models/message.model';
import { API_URL } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class AiAssistantService {
  private historyKey = 'utp_chat_history';

  constructor(private http: HttpClient) {}

  getHistory(): ChatMessage[] {
    const raw = localStorage.getItem(this.historyKey);
    return raw ? JSON.parse(raw) : [];
  }

  saveMessage(msg: ChatMessage): void {
    const history = this.getHistory();
    history.push(msg);
    localStorage.setItem(this.historyKey, JSON.stringify(history));
  }

  clearHistory(): void {
    localStorage.removeItem(this.historyKey);
  }

  getResponse(userMessage: string, courseId?: number): Observable<string> {
    return this.http.post<{ answer: string }>(`${API_URL}/ai/chat`, { message: userMessage, courseId }).pipe(
      map(response => response.answer),
      catchError(() => of(this.getDemoResponse(userMessage)))
    );
  }

  private getDemoResponse(userMessage: string): string {
    const msg = userMessage.toLowerCase();
    if (msg.includes('plan')) {
      return '**Plan de estudio recomendado:**\n\n1. Revisa los materiales del curso\n2. Toma apuntes de los temas clave\n3. Practica con ejercicios\n4. Participa en foros de discusión\n5. Prepara preguntas para la siguiente clase';
    }
    if (msg.includes('estructura')) {
      return '**Estructura sugerida para tu tarea:**\n\n1. **Introducción** - Contexto y objetivos\n2. **Marco teórico** - Fundamentos conceptuales\n3. **Desarrollo** - Análisis y aplicación\n4. **Evidencias** - Resultados y hallazgos\n5. **Conclusiones** - Aprendizajes y recomendaciones\n6. **Referencias** - Fuentes consultadas';
    }
    if (msg.includes('revisar') || msg.includes('checklist')) {
      return '**Checklist de revisión:**\n\n- [ ] ¿Cumple con todos los requisitos?\n- [ ] ¿La estructura es coherente?\n- [ ] ¿Las fuentes están citadas?\n- [ ] ¿La redacción es clara?\n- [ ] ¿Incluye ejemplos?\n- [ ] ¿La conclusión responde al objetivo?';
    }
    if (msg.includes('resumen') || msg.includes('resumir')) {
      return '**Para hacer un buen resumen:**\n\n1. Identifica las ideas principales\n2. Elimina información redundante\n3. Usa tus propias palabras\n4. Mantén la estructura lógica\n5. Incluye solo lo esencial\n\n¿Quieres que te ayude a resumir un tema en específico?';
    }
    if (msg.includes('dashboard') || msg.includes('power bi')) {
      return '**Recomendaciones para tu dashboard:**\n\n1. Define KPIs claros\n2. Usa visualizaciones adecuadas (barras, líneas, pastel)\n3. Segmenta por período\n4. Incluye filtros interactivos\n5. Agrega tooltips explicativos\n6. Mantén un diseño limpio y profesional';
    }
    if (msg.includes('exposición') || msg.includes('exponer') || msg.includes('presentar')) {
      return '**Consejos para tu exposición:**\n\n1. Conoce bien tu tema\n2. Prepara diapositivas claras\n3. Practica tu presentación\n4. Usa ejemplos concretos\n5. Prepara respuestas a posibles preguntas\n6. Mantén contacto visual\n7. Controla tu tiempo';
    }
    if (msg.includes('explicar') || msg.includes('tema')) {
      return '¡Claro! ¿Qué tema específico te gustaría que te explique? Puedo ayudarte con:\n\n- Conceptos de programación\n- Metodologías ágiles\n- Base de datos\n- Redes\n- Seguridad informática\n- O cualquier tema de tus cursos';
    }
    return 'Hola, soy **SIRA-IA** tu asistente académico. Puedo ayudarte con:\n\n📚 Planes de estudio\n📝 Estructura de tareas\n✅ Revisión de entregas\n📖 Resúmenes\n📊 Dashboards\n🎯 Preparación de exposiciones\n\n¿En qué puedo ayudarte hoy?';
  }
}
