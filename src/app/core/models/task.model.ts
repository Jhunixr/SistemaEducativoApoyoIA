export interface Tarea {
  id: number;
  cursoId: number;
  cursoNombre: string;
  titulo: string;
  descripcion: string;
  fechaLimite: string;
  estado: 'Pendiente' | 'En progreso' | 'Entregado' | 'Vencido';
  tipo: string;
  peso: number;
  rubrica: Rubrica[];
  archivoSimulado: string;
  fechaEntrega?: string;
}

export interface Rubrica {
  criterio: string;
  peso: number;
  puntaje: number;
  descripcion: string;
}

export interface Entrega {
  tareaId: number;
  fechaEntrega: string;
  archivo: string;
  estado: 'Entregado' | 'Revisado' | 'Aprobado';
  nota?: number;
}
