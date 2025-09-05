import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LanguageService } from './language.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { BreakpointObserver } from '@angular/cdk/layout';

@Injectable({ providedIn: 'root' })
export class UtilsService {
  protected readonly toast = inject(MessageService);
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly confirmationService = inject(ConfirmationService);

  public isMobile = toSignal(
    this.breakpointObserver.observe('(max-width: 1023px)').pipe(map(state => state.matches)),
    { initialValue: false }
  );

  public goToGameDetail(gameId: number): void {
    if (!gameId) return;
    void this.router.navigate(this.languageService.buildRoute(['games', gameId.toString()]));
  }

  public translate(key: string, params?: Record<string, string>): string {
    return this.languageService.translateText(key, params);
  }

  public scrollToTop(): void {
    const element = document.getElementById('scroll-container');
    if (!element) return;
    element.scrollTop = 10;
  }

  public showUserConnectedOnlyToast(): void {
    this.toast.add({
      severity: 'warn',
      summary: this.translate('dev.warn'),
      detail: this.translate('auth.onlyForConnected'),
      life: 3000,
    });
  }
  public showErrorToast(errorMsg: string, sticky = false): void {
    this.toast.add({
      severity: 'error',
      summary: this.translate('dev.error'),
      detail: errorMsg,
      sticky: sticky,
    });
  }
  public showInfoToast(message: string): void {
    this.toast.add({
      severity: 'info',
      summary: this.translate('dev.info'),
      detail: message,
      life: 3000,
    });
  }
  public showSuccessToast(message: string): void {
    this.toast.add({
      severity: 'success',
      summary: this.translate('dev.success'),
      detail: message,
      life: 3000,
    });
  }
  public showConfirmDialog(message: string, header?: string, icon?: string): Promise<boolean> {
    return new Promise(resolve => {
      this.confirmationService.confirm({
        key: 'confirm',
        message: message,
        header: header || this.translate('dev.confirm'),
        icon: icon || 'pi pi-exclamation-triangle',
        acceptLabel: this.translate('app.toast.confirm.yes'),
        rejectLabel: this.translate('app.toast.confirm.no'),
        acceptButtonStyleClass: 'p-button-primary',
        rejectButtonStyleClass: 'p-button-secondary',
        accept: () => resolve(true),
        reject: () => resolve(false),
      });
    });
  }
}

export function waitForRequestCompletion(resourceGetter: () => any): Promise<void> {
  return new Promise((resolve, reject) => {
    const checkStatus = () => {
      const resource = resourceGetter();
      if (!resource.isLoading()) {
        if (resource.error()) {
          reject(resource.error() as Error);
        } else {
          resolve();
        }
      } else {
        setTimeout(checkStatus, 50);
      }
    };
    checkStatus();
  });
}
