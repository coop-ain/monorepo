import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LanguageService } from './language.service';

@Injectable({ providedIn: 'root' })
export class UtilsService {
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);

  public goToGameDetail(gameId: number): void {
    if (!gameId) return;
    void this.router.navigate(this.languageService.buildRoute(['games', gameId.toString()]));
  }

  public translate(key: string): string {
    return this.languageService.translateText(key);
  }

  public scrollToTop(): void {
    const element = document.getElementById('scroll-container');
    if (!element) return;
    element.scrollTop = 10;
  }
}
