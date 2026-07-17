export interface User {
  id: number;
  codigo: string;
  nombre: string;
  email: string;
  rol: 'Estudiante' | 'Docente' | 'Administrador';
  carrera: string;
  ciclo: string;
  foto?: string;
}
