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
    expect(service.getLanguageFlag('en')).toBe('🇺🇸');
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

  describe('translateText', () => {
    it('should translate without params', () => {
      const spy = jest.spyOn(service['translate'], 'instant').mockReturnValue('translated');
      const result = service.translateText('test.key');
      expect(spy).toHaveBeenCalledWith('test.key');
      expect(result).toBe('translated');
    });

    it('should translate with params', () => {
      const spy = jest
        .spyOn(service['translate'], 'instant')
        .mockReturnValue('translated with params');
      const params = { name: 'John' };
      const result = service.translateText('test.key', params);
      expect(spy).toHaveBeenCalledWith('test.key', params);
      expect(result).toBe('translated with params');
    });
  });

  describe('isLanguageSupported', () => {
    it('should return true for supported language', () => {
      expect(service.isLanguageSupported('fr')).toBe(true);
      expect(service.isLanguageSupported('en')).toBe(true);
    });

    it('should return false for unsupported language', () => {
      expect(service.isLanguageSupported('de')).toBe(false);
      expect(service.isLanguageSupported('invalid')).toBe(false);
    });
  });

  describe('buildRoute', () => {
    it('should build route with current language', () => {
      const result = service.buildRoute(['games', '123']);
      expect(result).toEqual(['/', 'fr', 'games', '123']);
    });

    it('should build route with changed language', async () => {
      await service.changeLanguage('en', { navigate: false });
      const result = service.buildRoute(['users']);
      expect(result).toEqual(['/', 'en', 'users']);
    });
  });

  describe('navigateWithLanguage', () => {
    it('should not navigate if URL already starts with language', async () => {
      const navigateSpy = jest.spyOn(service['router'], 'navigateByUrl');
      Object.defineProperty(service['router'], 'url', { value: '/fr/games' });

      await (service as any).navigateWithLanguage('fr');

      expect(navigateSpy).not.toHaveBeenCalled();
    });

    it('should navigate to new language path', async () => {
      const navigateSpy = jest.spyOn(service['router'], 'navigateByUrl').mockResolvedValue(true);
      Object.defineProperty(service['router'], 'url', { value: '/games' });

      await (service as any).navigateWithLanguage('en');

      expect(navigateSpy).toHaveBeenCalledWith('/en/games');
    });

    it('should navigate with language replacing existing language', async () => {
      const navigateSpy = jest.spyOn(service['router'], 'navigateByUrl').mockResolvedValue(true);
      Object.defineProperty(service['router'], 'url', { value: '/fr/games/123' });

      await (service as any).navigateWithLanguage('en');

      expect(navigateSpy).toHaveBeenCalledWith('/en/games/123');
    });

    it('should handle root path', async () => {
      const navigateSpy = jest.spyOn(service['router'], 'navigateByUrl').mockResolvedValue(true);
      Object.defineProperty(service['router'], 'url', { value: '/' });

      await (service as any).navigateWithLanguage('en');

      expect(navigateSpy).toHaveBeenCalledWith('/en/');
    });
  });

  describe('setLanguage', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it('should save language when save option is true', async () => {
      await (service as any).setLanguage('en', { save: true, navigate: false });
      expect(localStorage.getItem('language')).toBe('en');
    });

    it('should not save language when save option is false', async () => {
      await (service as any).setLanguage('en', { save: false, navigate: false });
      expect(localStorage.getItem('language')).toBeNull();
    });

    it('should navigate when navigate option is true', async () => {
      const navigateSpy = jest
        .spyOn(service as any, 'navigateWithLanguage')
        .mockResolvedValue(undefined);
      await (service as any).setLanguage('en', { save: false, navigate: true });
      expect(navigateSpy).toHaveBeenCalledWith('en');
    });
  });

  describe('detectInitialLanguage', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it('should prioritize URL language', () => {
      jest.spyOn(service as any, 'getLanguageFromUrl').mockReturnValue('en');
      localStorage.setItem('language', 'fr');

      const result = (service as any).detectInitialLanguage();
      expect(result).toBe('en');
    });

    it('should use stored language when URL has no language', () => {
      jest.spyOn(service as any, 'getLanguageFromUrl').mockReturnValue(null);
      localStorage.setItem('language', 'en');

      const result = (service as any).detectInitialLanguage();
      expect(result).toBe('en');
    });

    it('should fallback to browser language', () => {
      jest.spyOn(service as any, 'getLanguageFromUrl').mockReturnValue(null);
      Object.defineProperty(navigator, 'language', { value: 'en-US', configurable: true });

      const result = (service as any).detectInitialLanguage();
      expect(result).toBe('en');
    });

    it('should fallback to default language when all else fails', () => {
      jest.spyOn(service as any, 'getLanguageFromUrl').mockReturnValue(null);
      Object.defineProperty(navigator, 'language', { value: 'zh-CN', configurable: true });

      const result = (service as any).detectInitialLanguage();
      expect(result).toBe('fr');
    });
  });
});
