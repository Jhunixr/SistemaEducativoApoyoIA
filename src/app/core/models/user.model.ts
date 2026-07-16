export interface User {
  codigo: string;
  password: string;
  nombre: string;
  rol: 'Estudiante' | 'Docente' | 'Administrador';
  carrera: string;
  ciclo: string;
  foto?: string;
}
