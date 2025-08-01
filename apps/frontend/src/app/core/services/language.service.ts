import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { firstValueFrom } from 'rxjs';

export interface LanguageConfig {
  code: string;
  label: string;
  flag: string;
  direction: 'ltr' | 'rtl';
}

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly titleService = inject(Title);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  private readonly supportedLanguages: LanguageConfig[] = [
    {
      code: 'fr',
      label: 'Français',
      flag: '🇫🇷',
      direction: 'ltr',
    },
    {
      code: 'en',
      label: 'English',
      flag: '🇬🇧',
      direction: 'ltr',
    },
  ];

  private readonly defaultLanguage = 'fr';
  private readonly storageKey = 'language';

  private readonly _currentLanguage = signal<string>(this.defaultLanguage);
  public readonly currentLanguage = this._currentLanguage.asReadonly();
  public readonly currentLanguageConfig = computed(() => {
    const current = this._currentLanguage();
    return (
      this.supportedLanguages.find(lang => lang.code === current) || this.supportedLanguages[0]
    );
  });
  public readonly availableLanguages = computed(() =>
    this.supportedLanguages.filter(lang => lang.code !== this._currentLanguage())
  );
  private readonly _isLoading = signal<boolean>(false);
  public readonly isLoading = this._isLoading.asReadonly();

  public constructor() {
    this.initializeLanguage();
    this.setupLanguageEffects();
  }

  public async changeLanguage(
    languageCode: string,
    options: {
      navigate?: boolean;
      save?: boolean;
    } = { navigate: true, save: true }
  ): Promise<void> {
    if (!this.isLanguageSupported(languageCode) || languageCode === this._currentLanguage()) {
      return;
    }

    this._isLoading.set(true);

    try {
      await this.setLanguage(languageCode, options);
    } finally {
      this._isLoading.set(false);
    }
  }

  public getSupportedLanguages(): LanguageConfig[] {
    return [...this.supportedLanguages];
  }

  public getLanguageLabel(code: string): string {
    return this.supportedLanguages.find(lang => lang.code === code)?.label || code;
  }

  public getLanguageFlag(code: string): string {
    return this.supportedLanguages.find(lang => lang.code === code)?.flag || '🌐';
  }

  public async reloadTranslations(): Promise<void> {
    this._isLoading.set(true);
    try {
      this.translate.reloadLang(this._currentLanguage());
    } finally {
      this._isLoading.set(false);
    }
  }

  public getBrowserLanguage(): string {
    const browserLang = navigator.language.split('-')[0];
    return this.isLanguageSupported(browserLang) ? browserLang : this.defaultLanguage;
  }

  public resetToDefault(): Promise<void> {
    return this.changeLanguage(this.defaultLanguage);
  }

  private initializeLanguage(): void {
    const detectedLanguage = this.detectInitialLanguage();
    void this.setLanguage(detectedLanguage, { navigate: false, save: true });
  }

  private detectInitialLanguage(): string {
    const urlLanguage = this.getLanguageFromUrl();
    if (urlLanguage && this.isLanguageSupported(urlLanguage)) {
      return urlLanguage;
    }

    const savedLanguage = localStorage.getItem(this.storageKey);
    if (savedLanguage && this.isLanguageSupported(savedLanguage)) {
      return savedLanguage;
    }

    const browserLanguage = navigator.language.split('-')[0];
    if (this.isLanguageSupported(browserLanguage)) {
      return browserLanguage;
    }

    return this.defaultLanguage;
  }

  private setupLanguageEffects(): void {
    effect(() => {
      const language = this._currentLanguage();

      void (async () => {
        await firstValueFrom(this.translate.use(language));
        const config = this.currentLanguageConfig();
        document.documentElement.dir = config.direction;
        document.documentElement.lang = language;

        await this.updatePageTitle();
      })();
    });

    this.router.events.pipe(takeUntilDestroyed()).subscribe(() => {
      const urlLang = this.getLanguageFromUrl();
      if (urlLang && urlLang !== this._currentLanguage() && this.isLanguageSupported(urlLang)) {
        this._currentLanguage.set(urlLang);
      }
    });
  }

  private async setLanguage(
    languageCode: string,
    options: {
      navigate?: boolean;
      save?: boolean;
    }
  ): Promise<void> {
    if (options.save) {
      localStorage.setItem(this.storageKey, languageCode);
    }

    this._currentLanguage.set(languageCode);

    if (options.navigate) {
      await this.navigateWithLanguage(languageCode);
    }
  }

  private async navigateWithLanguage(languageCode: string): Promise<void> {
    const currentPath = this.location.path();
    const pathWithoutLang = currentPath.replace(/^\/[a-z]{2}(?=\/|$)/, '');
    const newPath = `/${languageCode}${pathWithoutLang || ''}`;

    await this.router.navigateByUrl(newPath);
  }

  private getLanguageFromUrl(): string | null {
    const path = this.location.path();
    const match = RegExp(/^\/([a-z]{2})(?=\/|$)/).exec(path);
    return match ? match[1] : null;
  }

  private isLanguageSupported(languageCode: string): boolean {
    return this.supportedLanguages.some(lang => lang.code === languageCode);
  }

  private async updatePageTitle(): Promise<void> {
    const translatedTitle = await firstValueFrom(this.translate.get('app.title'));
    this.titleService.setTitle(translatedTitle);
  }
}
