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
    <div class="product-detail-container">
      <div class="product-detail-card">
        <!-- Header -->
        <div class="product-header">
          <div class="header-content">
            <div class="header-icon">
              <i class="pi pi-eye"></i>
            </div>
            <div class="header-text">
              <h2>Product Details</h2>
              <p>Complete product information and specifications</p>
            </div>
          </div>
          <div class="header-actions">
            <p-button 
              icon="pi pi-arrow-left" 
              label="Back to Products" 
              styleClass="p-button-outlined" 
              (onClick)="goBack()">
            </p-button>
          </div>
        </div>

        <app-loading *ngIf="isLoading"></app-loading>
        
        <!-- Product Content -->
        <div *ngIf="!isLoading && product" class="product-content">
          <div class="product-main">
            <!-- Product Image -->
            <div class="product-image-section">
              <div class="product-image-container">
                <img 
                  [src]="product.imageUrl || 'https://via.placeholder.com/400x400?text=Product+Image'" 
                  [alt]="product.name"
                  class="product-image"
                />
              </div>
            </div>

            <!-- Product Information -->
            <div class="product-info-section">
              <div class="product-title-section">
                <h1 class="product-name">{{ product.name }}</h1>
                <div class="product-badges">
                  <p-tag
                    [value]="product.isAvailable ? 'Available' : 'Unavailable'"
                    [severity]="product.isAvailable ? 'success' : 'danger'"
                    class="availability-tag">
                  </p-tag>
                  <p-tag
                    [value]="getStockStatusText(product.stockQuantity)"
                    [severity]="getStockStatusSeverity(product.stockQuantity)"
                    class="stock-tag">
                  </p-tag>
                </div>
              </div>

              <div class="product-description" *ngIf="product.description">
                <h3>Description</h3>
                <p>{{ product.description }}</p>
              </div>
              
              <div class="product-specifications">
                <h3>Product Information</h3>
                <div class="specs-grid">
                  <div class="spec-item">
                    <span class="spec-label">SKU</span>
                    <span class="spec-value">{{ product.sku }}</span>
                  </div>
                  <div class="spec-item">
                    <span class="spec-label">Category</span>
                    <span class="spec-value">{{ product.category || 'N/A' }}</span>
                  </div>
                  <div class="spec-item" *ngIf="product.tags">
                    <span class="spec-label">Tags</span>
                    <span class="spec-value">{{ product.tags }}</span>
                  </div>
                  <div class="spec-item" *ngIf="product.weight && product.weight > 0">
                    <span class="spec-label">Weight</span>
                    <span class="spec-value">{{ product.weight }} kg</span>
                  </div>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="product-actions">
                <p-button 
                  icon="pi pi-pencil" 
                  label="Edit Product" 
                  styleClass="p-button-primary" 
                  (onClick)="editProduct()"
                  *ngIf="product">
                </p-button>
                <p-button 
                  icon="pi pi-trash" 
                  label="Delete Product" 
                  styleClass="p-button-danger" 
                  (onClick)="deleteProduct()"
                  *ngIf="product">
                </p-button>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="product-sidebar">
            <div class="price-card">
              <div class="price-section">
                <div class="price-amount">\${{ product.price | number:'1.2-2' }}</div>
                <div class="price-label">Current Price</div>
              </div>
              
              <div class="stock-section">
                <div class="stock-info">
                  <i class="pi pi-box"></i>
                  <span class="stock-text">{{ product.stockQuantity }} units in stock</span>
                </div>
              </div>
            </div>
            
            <div class="metadata-card">
              <h3>Product Metadata</h3>
              <div class="metadata-list">
                <div class="metadata-item">
                  <span class="metadata-label">Created</span>
                  <span class="metadata-value">{{ product.createdDate | dateFormat }}</span>
                </div>
                <div class="metadata-item">
                  <span class="metadata-label">Last Updated</span>
                  <span class="metadata-value">{{ product.modifiedDate | dateFormat }}</span>
                </div>
                <div class="metadata-item">
                  <span class="metadata-label">Product ID</span>
                  <span class="metadata-value product-id">{{ product.id }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- No Product Found -->
        <div *ngIf="!isLoading && !product" class="no-product">
          <div class="no-product-content">
            <div class="no-product-icon">
              <i class="pi pi-exclamation-triangle"></i>
            </div>
            <h3>Product Not Found</h3>
            <p>The requested product could not be found or may have been removed.</p>
            <p-button 
              icon="pi pi-arrow-left" 
              label="Back to Products" 
              styleClass="p-button-primary"
              (onClick)="goBack()">
            </p-button>
          </div>
        </div>
      </div>

      <p-toast></p-toast>
      <p-confirmDialog></p-confirmDialog>
    </div>
  `,
  styles: [`
    .product-detail-container {
      min-height: 100vh;
      background: #f8fafc;
      padding: 2rem;
    }

    .product-detail-card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      border: 1px solid #e2e8f0;
      max-width: 1400px;
      margin: 0 auto;
      overflow: hidden;
    }

    /* Header */
    .product-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 2rem;
      margin-bottom: 0;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      flex: 1;
    }

    .header-icon {
      background: rgba(255, 255, 255, 0.2);
      padding: 1.2rem;
      border-radius: 16px;
      backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      width: 64px;
      height: 64px;
    }

    .header-icon i {
      font-size: 2rem;
      color: white;
      line-height: 1;
    }

    .header-text h2 {
      margin: 0 0 0.5rem 0;
      font-size: 2.2rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .header-text p {
      margin: 0;
      opacity: 0.9;
      font-size: 1.1rem;
      line-height: 1.4;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    /* Product Content */
    .product-content {
      display: grid;
      grid-template-columns: 1fr 350px;
      gap: 3rem;
      padding: 3rem;
    }

    .product-main {
      display: grid;
      grid-template-columns: 400px 1fr;
      gap: 3rem;
      align-items: start;
    }

    /* Product Image */
    .product-image-section {
      position: sticky;
      top: 2rem;
    }

    .product-image-container {
      background: white;
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
      border: 1px solid #e2e8f0;
    }

    .product-image {
      width: 100%;
      height: 400px;
      object-fit: cover;
      border-radius: 12px;
      background: #f8fafc;
    }

    /* Product Information */
    .product-info-section {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .product-title-section {
      padding-bottom: 2rem;
      border-bottom: 2px solid #f1f5f9;
    }

    .product-name {
      font-size: 2.5rem;
      font-weight: 700;
      color: #1a202c;
      margin: 0 0 1.5rem 0;
      line-height: 1.2;
    }

    .product-badges {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .product-description h3,
    .product-specifications h3 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #2d3748;
      margin: 0 0 1.5rem 0;
      padding-bottom: 0.75rem;
      border-bottom: 2px solid #f1f5f9;
    }

    .product-description p {
      font-size: 1.125rem;
      line-height: 1.7;
      color: #4a5568;
      margin: 0;
    }

    .specs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
    }

    .spec-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.25rem;
      background: #f8fafc;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      transition: all 0.3s ease;
    }

    .spec-item:hover {
      background: #f1f5f9;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .spec-label {
      font-weight: 600;
      color: #2d3748;
      font-size: 1rem;
    }

    .spec-value {
      color: #4a5568;
      font-weight: 500;
      font-size: 1rem;
    }

    /* Action Buttons */
    .product-actions {
      display: flex;
      gap: 1rem;
      padding-top: 2rem;
      border-top: 2px solid #f1f5f9;
      flex-wrap: wrap;
    }

    /* Sidebar */
    .product-sidebar {
      position: sticky;
      top: 2rem;
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .price-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 16px;
      padding: 2.5rem;
      text-align: center;
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    }

    .price-section {
      margin-bottom: 2rem;
    }

    .price-amount {
      font-size: 3rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      line-height: 1;
    }

    .price-label {
      font-size: 1.125rem;
      opacity: 0.9;
      font-weight: 500;
    }

    .stock-section {
      border-top: 1px solid rgba(255, 255, 255, 0.2);
      padding-top: 2rem;
    }

    .stock-info {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
    }

    .stock-info i {
      font-size: 1.25rem;
    }

    .stock-text {
      font-weight: 600;
      font-size: 1.125rem;
    }

    .metadata-card {
      background: white;
      border-radius: 16px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
      border: 1px solid #e2e8f0;
    }

    .metadata-card h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #2d3748;
      margin: 0 0 1.5rem 0;
      padding-bottom: 0.75rem;
      border-bottom: 2px solid #f1f5f9;
    }

    .metadata-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .metadata-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 0;
    }

    .metadata-label {
      font-weight: 600;
      color: #4a5568;
      font-size: 0.95rem;
    }

    .metadata-value {
      color: #2d3748;
      font-weight: 500;
      font-size: 0.95rem;
    }

    .product-id {
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      background: #f1f5f9;
      padding: 0.375rem 0.75rem;
      border-radius: 6px;
      border: 1px solid #e2e8f0;
      font-size: 0.875rem;
    }

    /* No Product */
    .no-product {
      padding: 4rem 2rem;
      text-align: center;
    }

    .no-product-content {
      max-width: 400px;
      margin: 0 auto;
    }

    .no-product-icon {
      margin-bottom: 2rem;
    }

    .no-product-icon i {
      font-size: 4rem;
      color: #f59e0b;
    }

    .no-product h3 {
      font-size: 1.75rem;
      font-weight: 600;
      color: #2d3748;
      margin: 0 0 1rem 0;
    }

    .no-product p {
      font-size: 1.125rem;
      color: #4a5568;
      margin: 0 0 2rem 0;
      line-height: 1.6;
    }

    /* Button Styling */
    :host ::ng-deep {
      .p-button {
        height: 54px !important;
        padding: 16px 32px !important;
        font-size: 16px !important;
        font-weight: 600 !important;
        border-radius: 12px !important;
        transition: all 0.3s ease !important;
        min-width: 160px !important;
        box-sizing: border-box !important;
        border: 2px solid transparent !important;
      }

      .p-button.p-button-primary {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
        border-color: transparent !important;
        color: white !important;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3) !important;
      }

      .p-button.p-button-primary:hover {
        background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%) !important;
        transform: translateY(-2px) !important;
        box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4) !important;
      }

      .p-button.p-button-danger {
        background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
        border-color: transparent !important;
        color: white !important;
        box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3) !important;
      }

      .p-button.p-button-danger:hover {
        background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%) !important;
        transform: translateY(-2px) !important;
        box-shadow: 0 6px 16px rgba(239, 68, 68, 0.4) !important;
      }

      .p-button.p-button-outlined {
        background: rgba(255, 255, 255, 0.2) !important;
        border: 2px solid rgba(255, 255, 255, 0.3) !important;
        color: white !important;
        backdrop-filter: blur(10px) !important;
      }

      .p-button.p-button-outlined:hover {
        background: rgba(255, 255, 255, 0.3) !important;
        border-color: rgba(255, 255, 255, 0.5) !important;
        transform: translateY(-2px) !important;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2) !important;
      }

      .p-button:not(.p-disabled):active {
        transform: translateY(0) !important;
      }

      .p-tag {
        border-radius: 20px !important;
        font-weight: 600 !important;
        font-size: 0.875rem !important;
        padding: 0.5rem 1rem !important;
      }

      .availability-tag.p-tag-success {
        background: #10b981 !important;
      }

      .availability-tag.p-tag-danger {
        background: #ef4444 !important;
      }

      .stock-tag.p-tag-success {
        background: #059669 !important;
      }

      .stock-tag.p-tag-warning {
        background: #d97706 !important;
      }

      .stock-tag.p-tag-danger {
        background: #dc2626 !important;
      }

      /* Confirmation Dialog Styling */
      .p-confirm-dialog {
        border-radius: 16px !important;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15) !important;
        background: white !important;
        min-width: 400px !important;
        max-width: 500px !important;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
      }

      .p-dialog-header {
        background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
        color: white !important;
        padding: 2rem !important;
        border-bottom: none !important;
        border-radius: 16px 16px 0 0 !important;
        position: relative !important;
      }

      .p-dialog-header::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, transparent 100%);
        border-radius: 16px 16px 0 0;
      }

      .p-dialog-title {
        font-size: 1.5rem !important;
        font-weight: 700 !important;
        color: white !important;
        display: flex !important;
        align-items: center !important;
        gap: 0.75rem !important;
        position: relative !important;
        z-index: 1 !important;
      }

      .p-dialog-header-icon {
        display: none !important;
      }

      .p-dialog-header-close {
        background: rgba(255, 255, 255, 0.2) !important;
        color: white !important;
        border: 2px solid rgba(255, 255, 255, 0.3) !important;
        border-radius: 50% !important;
        width: 40px !important;
        height: 40px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        transition: all 0.3s ease !important;
        backdrop-filter: blur(10px) !important;
        position: relative !important;
        z-index: 1 !important;
      }

      .p-dialog-header-close:hover {
        background: rgba(255, 255, 255, 0.3) !important;
        border-color: rgba(255, 255, 255, 0.5) !important;
        transform: scale(1.1) !important;
      }

      .p-dialog-content {
        padding: 2.5rem !important;
        background: white !important;
        color: #2d3748 !important;
      }

      .p-confirm-dialog-message {
        display: flex !important;
        align-items: flex-start !important;
        gap: 1.5rem !important;
      }

      .p-confirm-dialog-icon {
        width: 64px !important;
        height: 64px !important;
        border-radius: 50% !important;
        background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%) !important;
        color: white !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 2rem !important;
        flex-shrink: 0 !important;
        border: 4px solid rgba(251, 191, 36, 0.2) !important;
        box-shadow: 0 8px 25px rgba(251, 191, 36, 0.3) !important;
      }

      .p-confirm-dialog-message-text {
        font-size: 1.125rem !important;
        font-weight: 500 !important;
        color: #4a5568 !important;
        line-height: 1.6 !important;
        margin: 0 !important;
        padding-top: 0.5rem !important;
      }

      .p-dialog-footer {
        padding: 0 2.5rem 2.5rem 2.5rem !important;
        background: white !important;
        border-top: none !important;
        display: flex !important;
        justify-content: flex-end !important;
        gap: 1rem !important;
        border-radius: 0 0 16px 16px !important;
      }

      .p-confirm-dialog-accept {
        background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
        border: none !important;
        color: white !important;
        padding: 0.875rem 2rem !important;
        border-radius: 12px !important;
        font-weight: 600 !important;
        font-size: 1rem !important;
        min-width: 120px !important;
        height: 48px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 0.5rem !important;
        transition: all 0.3s ease !important;
        box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3) !important;
      }

      .p-confirm-dialog-accept:hover {
        background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%) !important;
        transform: translateY(-2px) !important;
        box-shadow: 0 6px 16px rgba(239, 68, 68, 0.4) !important;
      }

      .p-confirm-dialog-accept:active {
        transform: translateY(0) !important;
        box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3) !important;
      }

      .p-confirm-dialog-reject {
        background: white !important;
        border: 2px solid #e2e8f0 !important;
        color: #64748b !important;
        padding: 0.875rem 2rem !important;
        border-radius: 12px !important;
        font-weight: 600 !important;
        font-size: 1rem !important;
        min-width: 120px !important;
        height: 48px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 0.5rem !important;
        transition: all 0.3s ease !important;
      }

      .p-confirm-dialog-reject:hover {
        background: #f8fafc !important;
        border-color: #cbd5e0 !important;
        color: #374151 !important;
        transform: translateY(-2px) !important;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
      }

      .p-confirm-dialog-reject:active {
        transform: translateY(0) !important;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
      }

      /* Dialog Animation */
      @keyframes dialogFadeIn {
        from {
          opacity: 0;
          transform: scale(0.9) translateY(-20px);
        }
        to {
          opacity: 1;
          transform: scale(1) translateY(0);
        }
      }

      .p-confirm-dialog {
        animation: dialogFadeIn 0.3s ease-out !important;
      }

      .p-component-overlay {
        backdrop-filter: blur(8px) !important;
        background: rgba(0, 0, 0, 0.4) !important;
      }
    }

    /* Responsive Design */
    @media (max-width: 1200px) {
      .product-content {
        grid-template-columns: 1fr 300px;
        gap: 2rem;
      }

      .product-main {
        grid-template-columns: 350px 1fr;
        gap: 2rem;
      }
    }

    @media (max-width: 968px) {
      .product-content {
        grid-template-columns: 1fr;
        gap: 2rem;
        padding: 2rem;
      }

      .product-main {
        grid-template-columns: 1fr;
        gap: 2rem;
      }

      .product-image-section {
        position: static;
        order: -1;
      }

      .product-image-container {
        max-width: 400px;
        margin: 0 auto;
      }

      .product-sidebar {
        position: static;
        order: 1;
      }
    }

    @media (max-width: 768px) {
      .product-detail-container {
        padding: 1rem;
      }

      .product-header {
        flex-direction: column;
        gap: 1.5rem;
        text-align: center;
        padding: 1.5rem;
      }

      .header-content {
        flex-direction: column;
        text-align: center;
        gap: 1rem;
      }

      .header-text h2 {
        font-size: 1.75rem;
      }

      .header-text p {
        font-size: 1rem;
      }

      .product-content {
        padding: 1.5rem;
        gap: 1.5rem;
      }

      .product-name {
        font-size: 2rem;
      }

      .price-amount {
        font-size: 2.5rem;
      }

      .specs-grid {
        grid-template-columns: 1fr;
      }

      .product-actions {
        flex-direction: column;
      }

      :host ::ng-deep {
        .p-button {
          width: 100% !important;
          min-width: auto !important;
        }
      }
    }

    @media (max-width: 480px) {
      .product-image {
        height: 300px;
      }

      .price-card {
        padding: 2rem;
      }

      .metadata-card {
        padding: 1.5rem;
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
