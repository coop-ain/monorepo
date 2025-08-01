import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;

  beforeEach(async () => {
    localStorage.clear();

    // Mock navigator.language to French BEFORE creating the service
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
      value: 'en-US', // ou la valeur originale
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
});
