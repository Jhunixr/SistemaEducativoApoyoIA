export interface Mensaje {
  id: number;
  remitente: string;
  asunto: string;
  contenido: string;
  fecha: string;
  leido: boolean;
  tipo: 'Docente' | 'Recordatorio' | 'Comunicado' | 'Invitación' | 'Feedback';
  adjuntos?: string[];
}

export interface ChatMessage {
  id: number;
  rol: 'user' | 'assistant';
  contenido: string;
  fecha: Date;
}
