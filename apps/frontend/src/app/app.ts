import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Toast } from 'primeng/toast';
import { Button } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { UtilsService } from './core/services/utils.service';

@Component({
  imports: [RouterModule, Toast, Button],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly toast = inject(MessageService);
  protected readonly utils = inject(UtilsService);

  public onToastAction(message: any, response: boolean): void {
    if (message.data?.confirmCallback) {
      message.data.confirmCallback(response);
    }
    this.toast.clear('confirm');
  }
}
