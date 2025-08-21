import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from 'primeng/toast';
import { Button } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { UtilsService } from './core/services/utils.service';
import { UserOnlineWebsocketService } from './core/services/websocket/user-online-websocket.service';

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

  public ngOnInit(): void {
    this.userOnlineService.connect();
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
}
