import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/landing/landing-page/landing-page').then((c) => c.LandingPage),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((c) => c.Login),
  },
  {
    path: 'signup',
    loadComponent: () => import('./features/auth/signup/signup').then((c) => c.Signup),
  },
  {
    path: 'dashboard/:username',
    loadComponent: () => import('./features/dashboard/dashboard/dashboard').then((c) => c.Dashboard),
    data: { prerender: false },
  },
  {
    path: 'dashboard',
    redirectTo: '/login',
    pathMatch: 'full',
  },
  {
    path: 'profile/:username',
    loadComponent: () => import('./features/profile/profile/profile').then((c) => c.Profile),
    data: { prerender: false },
  },
  {
    path: '**',
    redirectTo: '',
  },
];
