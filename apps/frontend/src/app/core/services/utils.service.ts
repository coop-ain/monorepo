import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LanguageService } from './language.service';
import { MessageService } from 'primeng/api';

@Injectable({ providedIn: 'root' })
export class UtilsService {
  protected readonly toast = inject(MessageService);
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);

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
        // Vérifier à nouveau dans 50ms
        setTimeout(checkStatus, 50);
      }
    };
    checkStatus();
  });
}
