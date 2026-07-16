import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { User } from '../models/user.model';
import { API_URL } from '../config/api.config';

const STORAGE_KEY = 'utp_current_user';
const TOKEN_KEY = 'sira_access_token';
const DEMO_USER: User = {
  codigo: 'U22345678',
  password: '123456',
  nombre: 'Alex',
  rol: 'Estudiante',
  carrera: 'Ingeniería de Sistemas',
  ciclo: 'VIII'
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user: User | null = null;

  constructor(private http: HttpClient) {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) this._user = JSON.parse(stored);
  }

  get user(): User | null {
    return this._user;
  }

  get isLoggedIn(): boolean {
    return this._user !== null;
  }

  login(codigo: string, password: string, rol: string): Observable<boolean> {
    return this.http.post<any>(`${API_URL}/auth/login`, { identifier: codigo, password, role: rol }).pipe(
      map(response => {
        const roleMap: Record<string, User['rol']> = { student: 'Estudiante', teacher: 'Docente', admin: 'Administrador' };
        this._user = {
          codigo: response.user.institutionalCode ?? codigo,
          password: '',
          nombre: response.user.fullName,
          rol: roleMap[response.user.role] ?? rol as User['rol'],
          carrera: response.user.career ?? '',
          ciclo: response.user.cycle ?? ''
        };
        localStorage.setItem(TOKEN_KEY, response.accessToken);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this._user));
        return true;
      }),
      catchError(() => {
        const demoSuccess = codigo === DEMO_USER.codigo && password === DEMO_USER.password && rol === DEMO_USER.rol;
        if (demoSuccess) {
          this._user = { ...DEMO_USER };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this._user));
        }
        return of(demoSuccess);
      })
    );
  }

  updateProfile(data: Partial<User>): void {
    if (!this._user) return;
    this._user = { ...this._user, ...data };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this._user));
  }

  logout(): void {
    this._user = null;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TOKEN_KEY);
  }
}
