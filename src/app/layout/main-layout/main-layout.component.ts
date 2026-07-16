import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';
import { AiChatWidgetComponent } from '../../shared/components/ai-chat-widget/ai-chat-widget.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, TopbarComponent, AiChatWidgetComponent],
  template: `
    <div class="layout">
      <app-sidebar></app-sidebar>
      <div class="layout-main">
        <app-topbar></app-topbar>
        <main class="layout-content">
          <router-outlet></router-outlet>
        </main>
      </div>
      <app-ai-chat-widget></app-ai-chat-widget>
    </div>
  `,
  styles: [`
    .layout { display: flex; min-height: 100vh; }
    .layout-main {
      flex: 1;
      padding-left: var(--sidebar-width, 250px);
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .layout-content {
      flex: 1;
      padding: 24px;
      background: var(--bg-secondary);
      overflow-y: auto;
    }
    @media (max-width: 768px) {
      .layout-main { padding-left: 0; }
      .layout-content { padding: 16px; }
    }
  `]
})
export class MainLayoutComponent {}
