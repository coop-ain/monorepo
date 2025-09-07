import { Routes } from '@angular/router';
import { languageGuard } from './core/guards/language.guard';

export const routes: Routes = [
  {
    path: ':lang',
    canActivate: [languageGuard],
    loadComponent: () => import('./ui/layout/layout').then(c => c.Layout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'home',
      },
      {
        path: 'home',
        loadComponent: () => import('./features/games/pages/all-games/games').then(c => c.Games),
      },
      {
        path: 'games/:igdbId',
        loadComponent: () => import('./features/games/pages/game-details/game').then(c => c.Game),
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/users/pages/profile/profile').then(c => c.Profile),
      },
      {
        path: 'legal-notices',
        loadComponent: () =>
          import('./features/legal/pages/legal-notices/legal-notices').then(c => c.LegalNotices),
      },
      {
        path: 'privacy-policy',
        loadComponent: () =>
          import('./features/legal/pages/privacy-policy/privacy-policy').then(c => c.PrivacyPolicy),
      },
      {
        path: 'cookies',
        loadComponent: () => import('./features/legal/pages/cookies/cookies').then(c => c.Cookies),
      },
      {
        path: 'contact',
        loadComponent: () => import('./features/legal/pages/contact/contact').then(c => c.Contact),
      },
      {
        path: '**',
        redirectTo: 'home',
      },
    ],
  },
  {
    path: '',
    pathMatch: 'full',
    canActivate: [languageGuard],
    children: [],
  },
  {
    path: '**',
    canActivate: [languageGuard],
    children: [],
  },
];
