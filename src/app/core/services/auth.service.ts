import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, map, throwError, catchError, timeout } from 'rxjs';
import { User } from '../models/user.model';
import { API_URL } from '../config/api.config';
import { AcademicDataService } from './academic-data.service';

const STORAGE_KEY = 'sira_current_user';
const TOKEN_KEY = 'sira_access_token';

export interface LoginChallenge {
  challengeId: string;
  requiresSetup: boolean;
  expiresAt: string;
}

export interface TwoFactorSetup {
  secret: string;
  otpAuthUri: string;
}

export type LoginResult =
  | { status: 'twoFactor'; challenge: LoginChallenge }
  | { status: 'authenticated' };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user: User | null = null;

  constructor(private http: HttpClient, private academicData: AcademicDataService) {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) this._user = JSON.parse(stored);
  }

  get user(): User | null { return this._user; }
  get isLoggedIn(): boolean {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!this._user || !token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (typeof payload.exp === 'number' && payload.exp * 1000 > Date.now()) return true;
    } catch { /* token inválido */ }
    this.logout();
    return false;
  }

  startLogin(codigo: string, password: string, rol: string): Observable<LoginResult> {
    return this.http.post<any>(`${API_URL}/auth/login`, { identifier: codigo, password, role: rol }).pipe(
      timeout(15000),
      map(response => {
        if (response?.accessToken && response?.user) {
          this.completeAuthentication(response);
          return { status: 'authenticated' } as LoginResult;
        }
        return { status: 'twoFactor', challenge: response as LoginChallenge } as LoginResult;
      }),
      catchError(this.apiError)
    );
  }

  setupTwoFactor(challengeId: string): Observable<TwoFactorSetup> {
    return this.http.post<TwoFactorSetup>(`${API_URL}/auth/2fa/setup`, { challengeId }).pipe(catchError(this.apiError));
  }

  verifyTwoFactor(challengeId: string, code: string): Observable<boolean> {
    return this.http.post<any>(`${API_URL}/auth/2fa/verify`, { challengeId, code }).pipe(
      map(response => {
        this.completeAuthentication(response);
        return true;
      }),
      catchError(this.apiError)
    );
  }

  updateProfile(data: Partial<User>): void {
    if (!this._user) return;
    this._user = { ...this._user, ...data };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this._user));
  }

  logout(): void {
    this.academicData.invalidate();
    this._user = null;
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  }

  private completeAuthentication(response: any): void {
    this.academicData.invalidate();
    const roleMap: Record<string, User['rol']> = { student: 'Estudiante', teacher: 'Docente', admin: 'Administrador' };
    this._user = {
      id: response.user.id,
      codigo: response.user.institutionalCode,
      nombre: response.user.fullName,
      email: response.user.email,
      rol: roleMap[response.user.role],
      carrera: response.user.career ?? '',
      ciclo: response.user.cycle ?? ''
    };
    sessionStorage.setItem(TOKEN_KEY, response.accessToken);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this._user));
  }

  private apiError(error: HttpErrorResponse): Observable<never> {
    return throwError(() => new Error(error.error?.message ?? (error.status === 0 ? 'No se pudo conectar con la API de SIRA.' : 'La operación no pudo completarse.')));
  }
}
