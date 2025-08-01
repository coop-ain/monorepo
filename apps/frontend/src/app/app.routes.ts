import { Routes } from '@angular/router';
import { App } from './app';
import { languageGuard } from './core/guards/language.guard';

export const routes: Routes = [
  {
    path: ':lang',
    canActivate: [languageGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'home',
      },
      {
        path: 'home',
        component: App,
      },
      {
        path: 'games',
        loadComponent: () => import('./app').then(c => c.App),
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
    canActivate: [languageGuard], // Utiliser le guard pour déterminer la langue préférée
    children: [],
  },
  {
    path: '**',
    canActivate: [languageGuard], // Idem pour les routes 404
    children: [],
  },
];
