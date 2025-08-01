import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;

  beforeEach(async () => {
    localStorage.clear();

    Object.defineProperty(navigator, 'language', {
      value: 'fr-FR',
      configurable: true,
    });

    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
    }).compileComponents();

    service = TestBed.inject(LanguageService);
  });

  afterEach(() => {
    localStorage.clear();
    // Reset navigator.language
    Object.defineProperty(navigator, 'language', {
      value: 'en-US',
      configurable: true,
    });
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should have default language', () => {
    expect(service.currentLanguage()).toBe('fr');
  });

  it('should return supported languages', () => {
    const languages = service.getSupportedLanguages();
    expect(languages.length).toBe(2);
    expect(languages[0].code).toBe('fr');
    expect(languages[1].code).toBe('en');
  });

  it('should get language label', () => {
    expect(service.getLanguageLabel('fr')).toBe('Français');
    expect(service.getLanguageLabel('en')).toBe('English');
    expect(service.getLanguageLabel('invalid')).toBe('invalid');
  });

  it('should get language flag', () => {
    expect(service.getLanguageFlag('fr')).toBe('🇫🇷');
    expect(service.getLanguageFlag('en')).toBe('🇬🇧');
    expect(service.getLanguageFlag('invalid')).toBe('🌐');
  });

  it('should detect browser language', () => {
    Object.defineProperty(navigator, 'language', {
      value: 'en-US',
      configurable: true,
    });

    expect(service.getBrowserLanguage()).toBe('en');
  });

  it('should fallback to default for unsupported browser language', () => {
    Object.defineProperty(navigator, 'language', {
      value: 'de-DE',
      configurable: true,
    });

    expect(service.getBrowserLanguage()).toBe('fr');
  });

  it('should return current language config', () => {
    const config = service.currentLanguageConfig();
    expect(config.code).toBe('fr');
    expect(config.label).toBe('Français');
  });

  it('should return available languages', () => {
    const available = service.availableLanguages();
    expect(available.length).toBe(1);
    expect(available[0].code).toBe('en');
  });

  it('should not be loading initially', () => {
    expect(service.isLoading()).toBe(false);
  });

  it('should change language to English', async () => {
    await service.changeLanguage('en', { navigate: false });
    expect(service.currentLanguage()).toBe('en');
  });

  it('should not change to unsupported language', async () => {
    const initialLang = service.currentLanguage();
    await service.changeLanguage('invalid', { navigate: false });
    expect(service.currentLanguage()).toBe(initialLang);
  });

  it('should not change to same language', async () => {
    const initialLang = service.currentLanguage();
    await service.changeLanguage(initialLang, { navigate: false });
    expect(service.currentLanguage()).toBe(initialLang);
  });

  it('should reset to default language', async () => {
    await service.changeLanguage('en', { navigate: false });
    expect(service.currentLanguage()).toBe('en');

    await service.resetToDefault({ navigate: false });
    expect(service.currentLanguage()).toBe('fr');
  });

  it('should reload translations', async () => {
    await service.reloadTranslations();
    // Just test it doesn't throw
    expect(service.isLoading()).toBe(false);
  });

  it('should update current language config when language changes', async () => {
    await service.changeLanguage('en', { navigate: false });
    const config = service.currentLanguageConfig();
    expect(config.code).toBe('en');
    expect(config.label).toBe('English');
  });

  it('should update available languages when current changes', async () => {
    await service.changeLanguage('en', { navigate: false });
    const available = service.availableLanguages();
    expect(available.length).toBe(1);
    expect(available[0].code).toBe('fr');
  });

  it('should change language without navigation', async () => {
    await service.changeLanguage('en', { navigate: false });
    expect(service.currentLanguage()).toBe('en');
  });

  it('should change language without saving', async () => {
    await service.changeLanguage('en', { save: false, navigate: false });
    expect(service.currentLanguage()).toBe('en');
    expect(localStorage.getItem('language')).not.toBe('en');
  });

  it('should handle language detection with unsupported browser language', () => {
    Object.defineProperty(navigator, 'language', {
      value: 'zh-CN',
      configurable: true,
    });

    expect(service.getBrowserLanguage()).toBe('fr');
  });

  it('should handle browser language with region code', () => {
    Object.defineProperty(navigator, 'language', {
      value: 'en-GB',
      configurable: true,
    });

    expect(service.getBrowserLanguage()).toBe('en');
  });

  describe('getPreferredLanguage', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it('should return stored language when valid', () => {
      localStorage.setItem('language', 'en');

      const result = service.getPreferredLanguage();

      expect(result).toBe('en');
    });

    it('should ignore invalid stored language and use browser', () => {
      localStorage.setItem('language', 'invalid');
      Object.defineProperty(navigator, 'language', {
        value: 'en-US',
        configurable: true,
      });

      const result = service.getPreferredLanguage();

      expect(result).toBe('en');
    });

    it('should use browser language when no stored language', () => {
      Object.defineProperty(navigator, 'language', {
        value: 'en-US',
        configurable: true,
      });

      const result = service.getPreferredLanguage();

      expect(result).toBe('en');
    });

    it('should return default when browser language unsupported', () => {
      Object.defineProperty(navigator, 'language', {
        value: 'zh-CN',
        configurable: true,
      });

      const result = service.getPreferredLanguage();

      expect(result).toBe('fr');
    });

    it('should return default when no stored language and no browser language', () => {
      Object.defineProperty(navigator, 'language', {
        value: '',
        configurable: true,
      });

      const result = service.getPreferredLanguage();

      expect(result).toBe('fr');
    });
  });

  describe('getLanguageFromUrl', () => {
    it('should return "en" from path "/en"', () => {
      jest.spyOn(service['location'], 'path').mockReturnValue('/en');
      const result = (service as any).getLanguageFromUrl();
      expect(result).toBe('en');
    });
    it('should return "fr" from path "/fr/toto"', () => {
      jest.spyOn(service['location'], 'path').mockReturnValue('/fr/toto');
      const result = (service as any).getLanguageFromUrl();
      expect(result).toBe('fr');
    });
    it('should return default null from path "/test/en/toto"', () => {
      jest.spyOn(service['location'], 'path').mockReturnValue('/test/en/toto');
      const result = (service as any).getLanguageFromUrl();
      expect(result).toBe(null);
    });
    it('should return null from no path', () => {
      jest.spyOn(service['location'], 'path').mockReturnValue('');
      const result = (service as any).getLanguageFromUrl();
      expect(result).toBe(null);
    });
  });
});
