import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventoCalendario } from '../../core/models/calendar-event.model';
import { AcademicDataService } from '../../core/services/academic-data.service';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cal-page">
      <div class="cal-header">
        <button class="cal-nav-btn" (click)="goPrevWeek()"><i class="pi pi-chevron-left"></i></button>
        <h2>{{ currentWeekLabel }}</h2>
        <button class="cal-nav-btn" (click)="goNextWeek()"><i class="pi pi-chevron-right"></i></button>
        <button class="cal-today-btn" (click)="goToday()">Hoy</button>
        <div class="cal-view-options">
          <button class="view-btn active">Semana</button>
          <button class="view-btn">Día</button>
        </div>
      </div>
      <div class="cal-grid">
        <div class="cal-time-gutter">
          <div class="time-slot" *ngFor="let hour of hours">
            <span class="time-label">{{ hour }}</span>
          </div>
        </div>
        <div class="cal-days">
          <div class="cal-day-column" *ngFor="let day of weekDays" [class.today]="day.isToday">
            <div class="day-header">
              <span class="day-name">{{ day.name }}</span>
              <span class="day-number" [class.today-badge]="day.isToday">{{ day.number }}</span>
            </div>
            <div class="day-slots">
              <div class="day-slot" *ngFor="let hour of hours"></div>
              <div class="cal-event" *ngFor="let event of getEventsForDay(day)"
                   [style.gridRow]="event.gridRow"
                   [style.background]="eventColor(event.tipo)">
                <span class="event-title">{{ event.titulo }}</span>
                <span class="event-time">{{ event.hora }}</span>
              </div>
              <div class="now-line" *ngIf="day.isToday && nowPosition > 0" [style.top.%]="nowPosition"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cal-page { padding: 0; }
    .cal-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
    .cal-nav-btn { width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--border-color); background: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text-secondary); }
    .cal-header h2 { font-size: 1.1rem; font-weight: 700; flex: 1; margin: 0; }
    .cal-today-btn { padding: 6px 16px; border-radius: 8px; border: 1px solid var(--border-color); background: #fff; font-size: 0.82rem; cursor: pointer; }
    .cal-view-options { display: flex; gap: 4px; background: #f1f5f9; border-radius: 8px; padding: 3px; }
    .view-btn { padding: 5px 14px; border: none; background: none; border-radius: 6px; font-size: 0.78rem; cursor: pointer; color: var(--text-secondary); }
    .view-btn.active { background: #fff; color: var(--text-primary); font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .cal-grid { display: grid; grid-template-columns: 70px 1fr; height: calc(100vh - 240px); overflow-y: auto; border: 1px solid var(--border-color); border-radius: 12px; background: #fff; }
    .cal-time-gutter { border-right: 1px solid var(--border-color); }
    .time-slot { height: 60px; display: flex; align-items: flex-start; justify-content: center; padding-top: 4px; }
    .time-label { font-size: 0.68rem; color: var(--text-muted); }
    .cal-days { display: grid; grid-template-columns: repeat(7, 1fr); }
    .cal-day-column { border-right: 1px solid var(--border-color); min-width: 0; }
    .cal-day-column:last-child { border-right: none; }
    .day-header { padding: 8px 4px; text-align: center; border-bottom: 1px solid var(--border-color); background: #fafafa; }
    .day-name { font-size: 0.65rem; color: var(--text-muted); display: block; }
    .day-number { font-size: 0.9rem; font-weight: 600; display: block; margin-top: 2px; }
    .day-number.today-badge { width: 28px; height: 28px; background: var(--color-blue); color: #fff; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin: 0 auto; }
    .day-slots { position: relative; display: grid; grid-template-rows: repeat(17, 60px); }
    .day-slot { height: 60px; border-bottom: 1px solid #f1f5f9; }
    .cal-event { position: absolute; left: 2px; right: 2px; border-radius: 6px; padding: 4px 6px; color: #fff; font-size: 0.65rem; overflow: hidden; cursor: pointer; z-index: 2; }
    .event-title { display: block; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .event-time { font-size: 0.6rem; opacity: 0.85; }
    .now-line { position: absolute; left: 0; right: 0; height: 2px; background: var(--color-accent); z-index: 3; pointer-events: none; }
    .cal-day-column.today { background: #f8faff; }
    @media (max-width: 768px) {
      .cal-grid { height: auto; overflow: visible; }
      .cal-time-gutter { display: none; }
    }
  `]
})
export class CalendarComponent implements OnInit {
  hours: string[] = [];
  weekDays: { name: string; number: number; isToday: boolean; date: Date }[] = [];
  currentWeekStart: Date = new Date();
  currentWeekLabel: string = '';
  nowPosition: number = 0;
  events: EventoCalendario[] = [];

  private dayNames = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
  private monthAbbr = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'];

  constructor(private academicData: AcademicDataService) {}

  ngOnInit(): void {
    this.hours = this.buildHours();
    this.academicData.getCalendar().subscribe(events => this.events = events);
    this.goToday();
  }

  private buildHours(): string[] {
    const result: string[] = [];
    for (let i = 6; i <= 22; i++) {
      const period = i < 12 ? 'AM' : 'PM';
      const hour = i > 12 ? i - 12 : i;
      result.push(`${hour}:00 ${period}`);
    }
    return result;
  }

  goNextWeek(): void {
    this.currentWeekStart.setDate(this.currentWeekStart.getDate() + 7);
    this.refresh();
  }

  goPrevWeek(): void {
    this.currentWeekStart.setDate(this.currentWeekStart.getDate() - 7);
    this.refresh();
  }

  goToday(): void {
    const today = new Date();
    this.currentWeekStart = new Date(today);
    this.currentWeekStart.setDate(today.getDate() - today.getDay());
    this.refresh();
  }

  getEventsForDay(day: { date: Date }): any[] {
    const y = day.date.getFullYear();
    const m = String(day.date.getMonth() + 1).padStart(2, '0');
    const d = String(day.date.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    return this.events
      .filter(e => e.fecha === dateStr)
      .map(e => ({ ...e, gridRow: this.computeGridRow(e.hora) }));
  }

  eventColor(tipo: string): string {
    const map: Record<string, string> = {
      'Clase virtual': '#005cff',
      'Entrega': '#ff425a',
      'Examen': '#8b5cf6',
      'Exposición': '#f59e0b',
      'Reunión grupal': '#22c55e'
    };
    return map[tipo] || '#6b7280';
  }

  private computeGridRow(hora: string): string {
    const match = hora.match(/(\d{1,2}):\d{2}(?:-(\d{1,2}):\d{2})?/);
    if (!match) return '1 / 2';
    const startH = parseInt(match[1], 10);
    const endH = match[2] ? parseInt(match[2], 10) : startH + 1;
    const startLine = Math.max(1, Math.min(17, startH - 6 + 1));
    const endLine = Math.max(2, Math.min(18, endH - 6 + 1));
    return `${startLine} / ${endLine}`;
  }

  private refresh(): void {
    this.buildWeekDays();
    this.updateLabel();
    this.computeNowPosition();
  }

  private buildWeekDays(): void {
    const days: { name: string; number: number; isToday: boolean; date: Date }[] = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(this.currentWeekStart);
      d.setDate(this.currentWeekStart.getDate() + i);
      days.push({
        name: this.dayNames[d.getDay()],
        number: d.getDate(),
        isToday: this.isSameDay(d, today),
        date: d
      });
    }
    this.weekDays = days;
  }

  private updateLabel(): void {
    const start = this.currentWeekStart;
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const startDay = start.getDate();
    const endDay = end.getDate();
    const month = this.monthAbbr[start.getMonth()];
    const year = start.getFullYear();
    this.currentWeekLabel = `${startDay} - ${endDay} ${month} ${year}`;
  }

  private computeNowPosition(): void {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = 6 * 60;
    const endMinutes = 22 * 60;
    if (currentMinutes < startMinutes || currentMinutes > endMinutes) {
      this.nowPosition = 0;
      return;
    }
    this.nowPosition = ((currentMinutes - startMinutes) / (endMinutes - startMinutes)) * 100;
  }

  private isSameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth() === b.getMonth() &&
           a.getDate() === b.getDate();
  }
}
