import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from 'primeng/toast';
import { Button } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { UtilsService } from './core/services/utils.service';
import { UserOnlineWebsocketService } from './core/services/websocket/user-online-websocket.service';
import { SwPush, SwUpdate } from '@angular/service-worker';

@Component({
  imports: [Toast, Button, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, OnDestroy {
  protected readonly utils = inject(UtilsService);
  private readonly toast = inject(MessageService);
  private readonly userOnlineService = inject(UserOnlineWebsocketService);
  private readonly swUpdate = inject(SwUpdate);
  private readonly swPush = inject(SwPush);

  public ngOnInit(): void {
    this.userOnlineService.connect();
    this.setupPWA();
  }

  public ngOnDestroy(): void {
    this.userOnlineService.disconnect();
  }

  public onToastAction(message: any, response: boolean): void {
    if (message.data?.confirmCallback) {
      message.data.confirmCallback(response);
    }
    this.toast.clear('confirm');
  }

  private setupPWA(): void {
    if (!this.swUpdate.isEnabled) {
      console.log('PWA: Service Worker non activé (normal en dev)');
      return;
    }
    console.log('PWA: Service Worker activé !');

    this.swUpdate.versionUpdates.subscribe(event => {
      switch (event.type) {
        case 'VERSION_DETECTED':
          console.log(`PWA: Nouvelle version détectée: ${event.version.hash}`);
          break;
        case 'VERSION_READY':
          this.toast.add({
            severity: 'info',
            summary: 'Nouvelle version disponible',
            detail: 'Rechargez la page pour la dernière version',
            life: 5000,
          });
          break;
        case 'VERSION_INSTALLATION_FAILED':
          console.error('PWA: Installation échouée', event.error);
          break;
      }
    });

    // Configuration Push Notifications
    if (this.swPush.isEnabled) {
      this.swPush.messages.subscribe(message => {
        console.log('Push message reçu:', message);
        // Gestion des notifications reçues
      });

      this.swPush.notificationClicks.subscribe(({ action, notification }) => {
        console.log('Notification cliquée:', action, notification);
        // Gestion des clics sur notifications
      });
    }
  }
}
