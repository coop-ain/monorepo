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
