import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class SiraService {
  constructor(private http: HttpClient) {}
  get<T = any>(path: string): Observable<T> { return this.http.get<T>(`${API_URL}/${path}`); }
  post<T = any>(path: string, body: unknown = {}): Observable<T> { return this.http.post<T>(`${API_URL}/${path}`, body); }
  put<T = any>(path: string, body: unknown): Observable<T> { return this.http.put<T>(`${API_URL}/${path}`, body); }
  patch<T = any>(path: string, body: unknown = {}): Observable<T> { return this.http.patch<T>(`${API_URL}/${path}`, body); }
}
