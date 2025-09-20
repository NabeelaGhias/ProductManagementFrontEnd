import { Routes } from '@angular/router';

export const productRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./product-list/product-list.component').then(c => c.ProductListComponent)
  },
  {
    path: 'add',
    loadComponent: () => import('./add-edit-product/add-edit-product.component').then(c => c.AddEditProductComponent)
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./add-edit-product/add-edit-product.component').then(c => c.AddEditProductComponent)
  },
  {
    path: 'view/:id',
    loadComponent: () => import('./product-detail/product-detail.component').then(c => c.ProductDetailComponent)
  }
];
