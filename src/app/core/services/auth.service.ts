import { Injectable } from '@angular/core';
import { User } from '../models/user.model';

const STORAGE_KEY = 'utp_current_user';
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

  constructor() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) this._user = JSON.parse(stored);
  }

  get user(): User | null {
    return this._user;
  }

  get isLoggedIn(): boolean {
    return this._user !== null;
  }

  login(codigo: string, password: string, rol: string): boolean {
    if (codigo === DEMO_USER.codigo && password === DEMO_USER.password && rol === DEMO_USER.rol) {
      this._user = { ...DEMO_USER };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._user));
      return true;
    }
    return false;
  }

  updateProfile(data: Partial<User>): void {
    if (!this._user) return;
    this._user = { ...this._user, ...data };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this._user));
  }

  logout(): void {
    this._user = null;
    localStorage.removeItem(STORAGE_KEY);
  }
}
