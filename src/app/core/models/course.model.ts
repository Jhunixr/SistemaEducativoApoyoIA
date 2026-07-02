export interface Curso {
  id: number;
  nombre: string;
  docente: string;
  estado: 'Activo' | 'Finalizado' | 'Pendiente';
  avance: number;
  proximaClase: string;
  horario: string;
  aula: string;
  creditos: number;
  tareas: number;
  materiales: number;
  descripcion: string;
  imagen?: string;
}

export interface Material {
  id: number;
  cursoId: number;
  titulo: string;
  tipo: 'PDF' | 'Guía' | 'Lectura' | 'Video' | 'Enlace';
  fecha: string;
  url: string;
  descripcion: string;
}
