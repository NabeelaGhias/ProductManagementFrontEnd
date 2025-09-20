import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/products',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () => import('./modules/auth/auth.routes').then(r => r.authRoutes)
  },
  {
    path: '',
    canActivate: [AuthGuard],
    loadComponent: () => import('./layout/main-layout/main-layout.component').then(c => c.MainLayoutComponent),
    children: [
      {
        path: 'products',
        loadChildren: () => import('./modules/products/products.routes').then(r => r.productRoutes)
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/products'
  }
];
