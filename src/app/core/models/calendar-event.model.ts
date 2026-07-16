export interface EventoCalendario {
  id: number;
  titulo: string;
  fecha: string;
  hora: string;
  tipo: 'Clase virtual' | 'Entrega' | 'Exposición' | 'Examen' | 'Reunión grupal';
  curso: string;
  descripcion: string;
  url?: string;
}
