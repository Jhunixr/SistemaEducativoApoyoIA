import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay, tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Curso, Material } from '../models/course.model';
import { Tarea } from '../models/task.model';
import { EventoCalendario } from '../models/calendar-event.model';
import { Mensaje } from '../models/message.model';

interface ApiCourse {
  id: number;
  code: string;
  name: string;
  teacher: string;
  schedule: string;
  progress: number;
  pendingTasks: number;
  description: string;
  classroom?: string;
  credits?: number;
  materials?: number;
  nextClass?: string;
}

interface ApiTask {
  id: number;
  courseId: number;
  courseName: string;
  title: string;
  description: string;
  dueAt: string;
  status: string;
  type?: string;
  weight?: number;
  rubric?: Tarea['rubrica'];
  suggestedFileName?: string;
}

interface ApiCalendarEvent {
  id: number;
  title: string;
  date: string;
  time: string;
  type: string;
  course: string;
  description?: string;
}

@Injectable({ providedIn: 'root' })
export class AcademicDataService {
  private courses$?: Observable<Curso[]>;
  private tasks$?: Observable<Tarea[]>;
  private calendar$?: Observable<EventoCalendario[]>;
  private materials$?: Observable<Material[]>;
  private messages$?: Observable<Mensaje[]>;

  constructor(private http: HttpClient) {}

  getCourses(): Observable<Curso[]> {
    return this.courses$ ??= this.http.get<ApiCourse[]>(`${API_URL}/courses`).pipe(
      map(items => items.map(item => ({
        id: item.id,
        nombre: item.name,
        docente: item.teacher,
        estado: 'Activo' as const,
        avance: item.progress,
        proximaClase: item.nextClass ?? item.schedule,
        horario: item.schedule,
        aula: item.classroom ?? 'Virtual',
        creditos: item.credits ?? 3,
        tareas: item.pendingTasks,
        materiales: item.materials ?? 0,
        descripcion: item.description
      }))),
      shareReplay({ bufferSize: 1, refCount: false })
    );
  }

  getCourse(id: number): Observable<Curso | null> {
    return this.getCourses().pipe(map(courses => courses.find(course => course.id === id) ?? null));
  }

  getTasks(): Observable<Tarea[]> {
    return this.tasks$ ??= this.http.get<ApiTask[]>(`${API_URL}/tasks`).pipe(
      map(items => items.map(item => ({
        id: item.id,
        cursoId: item.courseId,
        cursoNombre: item.courseName,
        titulo: item.title,
        descripcion: item.description,
        fechaLimite: item.dueAt.slice(0, 10),
        estado: this.taskStatus(item.status),
        tipo: item.type ?? 'Trabajo práctico',
        peso: item.weight ?? 20,
        rubrica: item.rubric ?? [],
        archivoSimulado: item.suggestedFileName ?? 'entrega.pdf'
      }))),
      shareReplay({ bufferSize: 1, refCount: false })
    );
  }

  submitTask(id: number, fileUrl: string): Observable<boolean> {
    return this.http.post<void>(`${API_URL}/tasks/${id}/submit`, { fileUrl }).pipe(
      tap(() => this.tasks$ = undefined), map(() => true)
    );
  }

  uploadTaskFile(taskId: number, file: File): Observable<string | null> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<{ fileUrl: string }>(`${API_URL}/files/task/${taskId}`, form).pipe(
      map(response => response.fileUrl)
    );
  }

  getMaterials(): Observable<Material[]> {
    return this.materials$ ??= this.http.get<Material[]>(`${API_URL}/materials`).pipe(shareReplay({ bufferSize: 1, refCount: false }));
  }

  getCalendar(): Observable<EventoCalendario[]> {
    return this.calendar$ ??= this.http.get<ApiCalendarEvent[]>(`${API_URL}/calendar`).pipe(
      map(items => items.map(item => ({
        id: item.id,
        titulo: item.title,
        fecha: item.date,
        hora: item.time,
        tipo: this.eventType(item.type),
        curso: item.course,
        descripcion: item.description ?? ''
      }))),
      shareReplay({ bufferSize: 1, refCount: false })
    );
  }

  getMessages(): Observable<Mensaje[]> {
    return this.messages$ ??= this.http.get<Mensaje[]>(`${API_URL}/messages`).pipe(shareReplay({ bufferSize: 1, refCount: false }));
  }

  sendMessage(recipient: string, content: string, subject = 'Mensaje desde SIRA'): Observable<boolean> {
    return this.http.post<void>(`${API_URL}/messages`, { recipient, content, subject }).pipe(
      tap(() => this.messages$ = undefined), map(() => true)
    );
  }

  invalidate(): void {
    this.courses$ = undefined; this.tasks$ = undefined; this.calendar$ = undefined;
    this.materials$ = undefined; this.messages$ = undefined;
  }

  private taskStatus(status: string): Tarea['estado'] {
    const normalized = status.toLowerCase();
    if (normalized === 'submitted' || normalized === 'graded') return 'Entregado';
    if (normalized === 'in_progress') return 'En progreso';
    if (normalized === 'overdue') return 'Vencido';
    return 'Pendiente';
  }

  private eventType(type: string): EventoCalendario['tipo'] {
    const types: Record<string, EventoCalendario['tipo']> = {
      class: 'Clase virtual', task: 'Entrega', presentation: 'Exposición', exam: 'Examen', meeting: 'Reunión grupal'
    };
    return types[type] ?? (type as EventoCalendario['tipo']);
  }
}
