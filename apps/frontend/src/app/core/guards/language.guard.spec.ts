import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { LanguageService } from '../services/language.service';
import { languageGuard } from './language.guard';

describe('languageGuard', () => {
  let mockRouter: jest.Mocked<Router>;
  let mockLanguageService: jest.Mocked<LanguageService>;
  let mockRoute: jest.Mocked<ActivatedRouteSnapshot>;
  let mockState: jest.Mocked<RouterStateSnapshot>;

  beforeEach(() => {
    mockRouter = {
      parseUrl: jest.fn(),
    } as any;

    mockLanguageService = {
      isLanguageSupported: jest.fn(),
      getPreferredLanguage: jest.fn(),
    } as any;

    mockRoute = {
      params: {},
    } as any;

    mockState = {
      url: '',
    } as any;

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: LanguageService, useValue: mockLanguageService },
      ],
    });
  });

  describe('Route avec paramètre :lang valide', () => {
    it('devrait laisser passer si la langue est supportée', () => {
      mockRoute.params = { lang: 'en' };
      mockState.url = '/en/home';
      mockLanguageService.isLanguageSupported.mockReturnValue(true);

      const result = TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(result).toBe(true);
      expect(mockLanguageService.isLanguageSupported).toHaveBeenCalledWith('en');
      expect(mockLanguageService.getPreferredLanguage).not.toHaveBeenCalled();
      expect(mockRouter.parseUrl).not.toHaveBeenCalled();
    });
  });

  describe('Route avec paramètre :lang invalide', () => {
    it('devrait rediriger vers la langue préférée', () => {
      const mockUrlTree = {} as UrlTree;
      mockRoute.params = { lang: 'xyz' };
      mockState.url = '/xyz/home';
      mockLanguageService.isLanguageSupported.mockReturnValue(false);
      mockLanguageService.getPreferredLanguage.mockReturnValue('fr');
      mockRouter.parseUrl.mockReturnValue(mockUrlTree);

      const result = TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(result).toBe(mockUrlTree);
      expect(mockLanguageService.isLanguageSupported).toHaveBeenCalledWith('xyz');
      expect(mockLanguageService.getPreferredLanguage).toHaveBeenCalled();
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/fr/home');
    });

    it('devrait conserver le path complexe lors de la redirection', () => {
      const mockUrlTree = {} as UrlTree;
      mockRoute.params = { lang: 'invalid' };
      mockState.url = '/invalid/games/search?q=test';
      mockLanguageService.isLanguageSupported.mockReturnValue(false);
      mockLanguageService.getPreferredLanguage.mockReturnValue('en');
      mockRouter.parseUrl.mockReturnValue(mockUrlTree);

      const result = TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(result).toBe(mockUrlTree);
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/en/games/search?q=test');
    });
  });

  describe('Route sans paramètre lang - URL vide', () => {
    it('devrait rediriger vers /lang/home pour une route vide', () => {
      const mockUrlTree = {} as UrlTree;
      mockRoute.params = {};
      mockState.url = '/';
      mockLanguageService.getPreferredLanguage.mockReturnValue('fr');
      mockRouter.parseUrl.mockReturnValue(mockUrlTree);

      const result = TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(result).toBe(mockUrlTree);
      expect(mockLanguageService.getPreferredLanguage).toHaveBeenCalled();
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/fr/home');
    });

    it('devrait rediriger vers /lang/home pour une URL vide (juste des slashes)', () => {
      const mockUrlTree = {} as UrlTree;
      mockRoute.params = {};
      mockState.url = '///';
      mockLanguageService.getPreferredLanguage.mockReturnValue('en');
      mockRouter.parseUrl.mockReturnValue(mockUrlTree);

      const result = TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(result).toBe(mockUrlTree);
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/en/home');
    });
  });

  describe('Route sans paramètre lang - avec path', () => {
    it('devrait ajouter la langue préférée avant le path', () => {
      const mockUrlTree = {} as UrlTree;
      mockRoute.params = {};
      mockState.url = '/games';
      mockLanguageService.getPreferredLanguage.mockReturnValue('fr');
      mockRouter.parseUrl.mockReturnValue(mockUrlTree);

      const result = TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(result).toBe(mockUrlTree);
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/fr/games');
    });

    it('devrait gérer les paths complexes avec query params', () => {
      const mockUrlTree = {} as UrlTree;
      mockRoute.params = {};
      mockState.url = '/games/search?q=minecraft&sort=rating';
      mockLanguageService.getPreferredLanguage.mockReturnValue('en');
      mockRouter.parseUrl.mockReturnValue(mockUrlTree);

      const result = TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(result).toBe(mockUrlTree);
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/en/games/search?q=minecraft&sort=rating');
    });

    it('devrait gérer les paths avec plusieurs segments', () => {
      const mockUrlTree = {} as UrlTree;
      mockRoute.params = {};
      mockState.url = '/user/profile/settings';
      mockLanguageService.getPreferredLanguage.mockReturnValue('fr');
      mockRouter.parseUrl.mockReturnValue(mockUrlTree);

      const result = TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(result).toBe(mockUrlTree);
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/fr/user/profile/settings');
    });
  });

  describe('Cas edge', () => {
    it('devrait gérer une URL avec seulement des espaces', () => {
      const mockUrlTree = {} as UrlTree;
      mockRoute.params = {};
      mockState.url = '   ';
      mockLanguageService.getPreferredLanguage.mockReturnValue('fr');
      mockRouter.parseUrl.mockReturnValue(mockUrlTree);

      const result = TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(result).toBe(mockUrlTree);
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/fr/home');
    });

    it('devrait gérer le cas où getPreferredLanguage retourne une langue différente', () => {
      const mockUrlTree = {} as UrlTree;
      mockRoute.params = { lang: 'de' }; // langue non supportée
      mockState.url = '/de/home';
      mockLanguageService.isLanguageSupported.mockReturnValue(false);
      mockLanguageService.getPreferredLanguage.mockReturnValue('es');
      mockRouter.parseUrl.mockReturnValue(mockUrlTree);

      const result = TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(result).toBe(mockUrlTree);
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/es/home');
    });
  });

  describe('Intégration avec les services', () => {
    it('devrait appeler les bonnes méthodes du LanguageService', () => {
      mockRoute.params = { lang: 'fr' };
      mockState.url = '/fr/home';
      mockLanguageService.isLanguageSupported.mockReturnValue(true);

      TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(mockLanguageService.isLanguageSupported).toHaveBeenCalledTimes(1);
      expect(mockLanguageService.isLanguageSupported).toHaveBeenCalledWith('fr');
    });

    it('devrait appeler getPreferredLanguage seulement si nécessaire', () => {
      mockRoute.params = { lang: 'en' };
      mockState.url = '/en/games';
      mockLanguageService.isLanguageSupported.mockReturnValue(true);

      TestBed.runInInjectionContext(() => languageGuard(mockRoute, mockState));

      expect(mockLanguageService.getPreferredLanguage).not.toHaveBeenCalled();
    });
  });
});
