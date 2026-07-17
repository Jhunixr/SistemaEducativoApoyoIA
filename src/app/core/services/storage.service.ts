import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private prefix = 'utp_';
  get<T>(key: string): T | null { const raw = localStorage.getItem(this.prefix + key); return raw ? JSON.parse(raw) : null; }
  set(key: string, value: unknown): void { localStorage.setItem(this.prefix + key, JSON.stringify(value)); }
  remove(key: string): void { localStorage.removeItem(this.prefix + key); }
  clear(): void { Object.keys(localStorage).filter(key => key.startsWith(this.prefix)).forEach(key => localStorage.removeItem(key)); }
}
