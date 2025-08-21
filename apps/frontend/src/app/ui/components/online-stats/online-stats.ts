import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { UserOnlineWebsocketService } from '../../../core/services/websocket/user-online-websocket.service';

@Component({
  selector: 'app-online-stats',
  imports: [CommonModule, TranslatePipe],
  template: `
    <div
      class="online-stats"
      role="status"
      aria-live="polite"
      [attr.aria-label]="'nav.stats.players' | translate"
    >
      <div class="stat-item players">
        <span class="stat-icon material-symbols-outlined" aria-hidden="true">people</span>
        <span class="stat-value">{{ onlineUserService.userStats().players }}</span>
        <span class="sr-only">{{ 'nav.stats.players' | translate }}</span>
      </div>
      <div class="stat-item visitors">
        <span class="stat-icon material-symbols-outlined" aria-hidden="true">visibility</span>
        <span class="stat-value">{{ onlineUserService.userStats().visitors }}</span>
        <span class="sr-only">{{ 'nav.stats.visitors' | translate }}</span>
      </div>
    </div>
  `,
  styles: [
    `
      .online-stats {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.875rem;
        color: rgba(255, 255, 255, 0.8);
      }

      .stat-item {
        display: flex;
        align-items: center;
        gap: 0.25rem;
      }

      .stat-icon {
        font-size: 1rem;
      }

      .players .stat-icon {
        color: var(--accent-color);
      }

      .visitors .stat-icon {
        color: var(--secondary-accent-color);
      }

      .stat-value {
        font-weight: 600;
        min-width: 1rem;
        text-align: center;
      }
    `,
  ],
})
export class OnlineStats {
  protected readonly onlineUserService = inject(UserOnlineWebsocketService);
}
