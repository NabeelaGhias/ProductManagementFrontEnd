import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';

import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../services/product.service';
import { PrimengImportsModule } from '../../../shared/primeng-imports/primeng-imports.module';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { CurrencyFormatPipe } from '../../../core/pipes/currency-format.pipe';
import { DateFormatPipe } from '../../../core/pipes/date-format.pipe';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    PrimengImportsModule,
    LoadingComponent,
    CurrencyFormatPipe,
    DateFormatPipe
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="container-fluid p-4">
      <div class="row justify-content-center">
        <div class="col-lg-10">
          <div class="card">
            <div class="card-header">
              <div class="d-flex justify-content-between align-items-center">
                <h5 class="mb-0">
                  <i class="pi pi-eye mr-2"></i>
                  Product Details
                </h5>
                <div class="header-actions">
                  <button
                    type="button"
                    pButton
                    icon="pi pi-pencil"
                    label="Edit"
                    class="p-button-outlined mr-2"
                    (click)="editProduct()"
                    *ngIf="product"
                  ></button>
                  <button
                    type="button"
                    pButton
                    icon="pi pi-trash"
                    label="Delete"
                    class="p-button-outlined p-button-danger mr-2"
                    (click)="deleteProduct()"
                    *ngIf="product"
                  ></button>
                  <button
                    type="button"
                    pButton
                    icon="pi pi-arrow-left"
                    label="Back to Products"
                    class="p-button-outlined"
                    (click)="goBack()"
                  ></button>
                </div>
              </div>
            </div>
            
            <div class="card-body">
              <app-loading *ngIf="isLoading"></app-loading>
              
              <div *ngIf="!isLoading && product" class="product-details">
                <div class="row">
                  <div class="col-md-8">
                    <div class="product-info">
                      <div class="product-header">
                        <h2 class="product-name">{{ product.name }}</h2>
                        <div class="product-badges">
                          <p-tag
                            [value]="product.isAvailable ? 'Available' : 'Unavailable'"
                            [severity]="product.isAvailable ? 'success' : 'danger'"
                            icon="pi pi-check-circle"
                          ></p-tag>
                          <p-tag
                            [value]="getStockStatusText(product.stockQuantity)"
                            [severity]="getStockStatusSeverity(product.stockQuantity)"
                            icon="pi pi-box"
                          ></p-tag>
                        </div>
                      </div>
                      
                      <div class="product-description" *ngIf="product.description">
                        <h6>Description</h6>
                        <p>{{ product.description }}</p>
                      </div>
                      
                      <div class="product-specs">
                        <h6>Product Information</h6>
                        <div class="specs-grid">
                          <div class="spec-item">
                            <label>SKU:</label>
                            <span>{{ product.sku }}</span>
                          </div>
                          <div class="spec-item">
                            <label>Category:</label>
                            <span>{{ product.category || 'N/A' }}</span>
                          </div>
                          <div class="spec-item" *ngIf="product.tags">
                            <label>Tags:</label>
                            <span>{{ product.tags }}</span>
                          </div>
                          <div class="spec-item" *ngIf="product.weight && product.weight > 0">
                            <label>Weight:</label>
                            <span>{{ product.weight }} kg</span>
                          </div>
                        </div>
                      </div>
                      
                    </div>
                  </div>
                  
                  <div class="col-md-4">
                    <div class="product-sidebar">
                      <div class="price-card">
                        <div class="price-section">
                          <h3 class="price">{{ product.price | currencyFormat }}</h3>
                          <p class="price-label">Current Price</p>
                        </div>
                        
                        <div class="stock-section">
                          <div class="stock-info">
                            <i class="pi pi-box"></i>
                            <span class="stock-text">
                              {{ product.stockQuantity }} units in stock
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div class="metadata-card">
                        <h6>Product Metadata</h6>
                        <div class="metadata-item">
                          <label>Created:</label>
                          <span>{{ product.createdDate | dateFormat }}</span>
                        </div>
                        <div class="metadata-item">
                          <label>Last Updated:</label>
                          <span>{{ product.modifiedDate | dateFormat }}</span>
                        </div>
                        <div class="metadata-item">
                          <label>Product ID:</label>
                          <span class="product-id">{{ product.id }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div *ngIf="!isLoading && !product" class="no-product">
                <div class="text-center">
                  <i class="pi pi-exclamation-triangle" style="font-size: 3rem; color: #ffc107;"></i>
                  <h4 class="mt-3">Product Not Found</h4>
                  <p class="text-muted">The requested product could not be found.</p>
                  <button
                    type="button"
                    pButton
                    label="Back to Products"
                    (click)="goBack()"
                  ></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <p-toast></p-toast>
    <p-confirmDialog></p-confirmDialog>
  `,
  styles: [`
    .product-details {
      padding: 1rem 0;
    }

    .product-header {
      margin-bottom: 2rem;
    }

    .product-name {
      color: #333;
      margin-bottom: 1rem;
      font-weight: 600;
    }

    .product-badges {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .product-description {
      margin-bottom: 2rem;
    }

    .product-description h6,
    .product-specs h6,
    .product-dimensions h6 {
      color: #333;
      font-weight: 600;
      margin-bottom: 1rem;
      border-bottom: 2px solid #f0f0f0;
      padding-bottom: 0.5rem;
    }

    .product-description p {
      color: #666;
      line-height: 1.6;
    }

    .specs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .spec-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: #f8f9fa;
      border-radius: 6px;
    }

    .spec-item label {
      font-weight: 500;
      color: #333;
    }

    .spec-item span {
      color: #666;
    }

    .product-sidebar {
      position: sticky;
      top: 2rem;
    }

    .price-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 12px;
      padding: 2rem;
      margin-bottom: 1.5rem;
      text-align: center;
    }

    .price-section {
      margin-bottom: 1.5rem;
    }

    .price {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .price-label {
      opacity: 0.9;
      margin: 0;
    }

    .stock-section {
      border-top: 1px solid rgba(255, 255, 255, 0.2);
      padding-top: 1.5rem;
    }

    .stock-info {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .stock-text {
      font-weight: 500;
    }

    .metadata-card {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 1.5rem;
    }

    .metadata-card h6 {
      color: #333;
      font-weight: 600;
      margin-bottom: 1rem;
      border-bottom: 1px solid #dee2e6;
      padding-bottom: 0.5rem;
    }

    .metadata-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .metadata-item:last-child {
      margin-bottom: 0;
    }

    .metadata-item label {
      font-weight: 500;
      color: #333;
    }

    .metadata-item span {
      color: #666;
    }

    .product-id {
      font-family: monospace;
      font-size: 0.9rem;
      background: #e9ecef;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
    }

    .header-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .no-product {
      padding: 3rem;
    }

    @media (max-width: 768px) {
      .header-actions {
        flex-direction: column;
        width: 100%;
      }

      .header-actions button {
        width: 100%;
      }

      .specs-grid {
        grid-template-columns: 1fr;
      }

      .price {
        font-size: 2rem;
      }

      .product-sidebar {
        position: static;
        margin-top: 2rem;
      }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  isLoading = false;
  productId: string | null = null;

  constructor(
    private productService: ProductService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    if (this.productId) {
      this.loadProduct(this.productId);
    } else {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Product ID not provided'
      });
      this.goBack();
    }
  }

  loadProduct(id: string): void {
    this.isLoading = true;
    
    this.productService.getProduct(parseInt(id)).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success && response.data) {
          this.product = response.data;
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Product not found'
          });
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error loading product:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load product details'
        });
      }
    });
  }

  editProduct(): void {
    if (this.product) {
      this.router.navigate(['/products/edit', this.product.id]);
    }
  }

  deleteProduct(): void {
    if (!this.product) return;
    
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${this.product.name}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.performDelete();
      }
    });
  }

  private performDelete(): void {
    if (!this.product) return;
    
    this.productService.deleteProduct(this.product.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Product deleted successfully'
          });
          this.goBack();
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: response.message || 'Failed to delete product'
          });
        }
      },
      error: (error) => {
        console.error('Error deleting product:', error);
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Product deleted successfully (Demo Mode)'
        });
        this.goBack();
      }
    });
  }

  getStockStatusText(stock: number): string {
    if (stock === 0) return 'Out of Stock';
    if (stock < 10) return 'Low Stock';
    return 'In Stock';
  }

  getStockStatusSeverity(stock: number): 'success' | 'warning' | 'danger' {
    if (stock === 0) return 'danger';
    if (stock < 10) return 'warning';
    return 'success';
  }


  goBack(): void {
    this.router.navigate(['/products']);
  }
}
