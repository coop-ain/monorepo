import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import { LanguageService } from '../services/language.service';

export const languageGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const router = inject(Router);
  const languageService = inject(LanguageService);

  const lang = route.params['lang'];

  // CAS 1: Route avec paramètre :lang
  if (lang) {
    if (languageService.isLanguageSupported(lang)) {
      return true;
    }

    // Si langue invalide -> rediriger avec la langue préférée
    const preferredLang = languageService.getPreferredLanguage();
    const urlSegments = state.url.split('/').filter(segment => segment.trim().length > 0);
    urlSegments[0] = preferredLang;
    const newUrl = '/' + urlSegments.join('/');

    return router.parseUrl(newUrl);
  }

  // CAS 2: Route sans langue (/, /**, etc.) -> utiliser la langue préférée
  const preferredLang = languageService.getPreferredLanguage();
  const urlSegments = state.url.split('/').filter(segment => segment.trim().length > 0);

  if (urlSegments.length === 0) {
    // Route vide -> /lang/home
    return router.parseUrl(`/${preferredLang}/home`);
  } else {
    // Route avec path mais sans langue -> /lang/path
    return router.parseUrl(`/${preferredLang}/${urlSegments.join('/')}`);
  }
};
