import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MessageService } from 'primeng/api';

import { Product, ProductRequest } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';
import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { PrimengImportsModule } from '../../../shared/primeng-imports/primeng-imports.module';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-add-edit-product',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    PrimengImportsModule,
    LoadingComponent
  ],
  providers: [MessageService],
  template: `
    <div class="product-container">
      <div class="product-card">
        <div class="product-header">
          <div class="header-content">
            <h2>{{ isEditMode ? 'Edit Product' : 'Add New Product' }}</h2>
            <p>{{ isEditMode ? 'Update product information below' : 'Fill in the details to create a new product' }}</p>
          </div>
          <div class="header-actions">
            <p-button 
              icon="pi pi-arrow-left" 
              label="Back to Products" 
              styleClass="p-button-outlined p-button-sm" 
              (onClick)="goBack()">
            </p-button>
          </div>
        </div>

        <app-loading *ngIf="isLoading"></app-loading>
        
        <form *ngIf="!isLoading" [formGroup]="productForm" (ngSubmit)="onSubmit()">
          <!-- Basic Information -->
          <div class="form-row">
            <div class="form-group half-width">
              <label for="name">Product Name *</label>
              <input 
                id="name" 
                type="text" 
                pInputText 
                formControlName="name" 
                placeholder="Enter product name" 
                class="w-100" 
                [class.p-invalid]="isFieldInvalid('name')"
              />
              <small *ngIf="isFieldInvalid('name')" class="p-error">{{ getFieldError('name') }}</small>
            </div>
            <div class="form-group half-width">
              <label for="sku">SKU *</label>
              <input 
                id="sku" 
                type="text" 
                pInputText 
                formControlName="sku" 
                placeholder="Enter SKU" 
                class="w-100" 
                [class.p-invalid]="isFieldInvalid('sku')"
              />
              <small *ngIf="isFieldInvalid('sku')" class="p-error">{{ getFieldError('sku') }}</small>
            </div>
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <textarea 
              id="description" 
              pInputTextarea 
              formControlName="description" 
              placeholder="Enter product description (optional)" 
              rows="4" 
              class="w-100">
            </textarea>
          </div>

          <!-- Pricing & Inventory -->
          <div class="form-row three-columns">
            <div class="form-group">
              <label for="price">Price *</label>
              <p-inputNumber
                id="price"
                formControlName="price"
                mode="currency"
                currency="USD"
                locale="en-US"
                [min]="0"
                [step]="0.01"
                placeholder="$0.00"
                styleClass="w-100"
                [class.p-invalid]="isFieldInvalid('price')"
              ></p-inputNumber>
              <small *ngIf="isFieldInvalid('price')" class="p-error">{{ getFieldError('price') }}</small>
            </div>
            
            <div class="form-group">
              <label for="stockQuantity">Stock Quantity *</label>
              <p-inputNumber
                id="stockQuantity"
                formControlName="stockQuantity"
                [min]="0"
                placeholder="0"
                styleClass="w-100"
                [class.p-invalid]="isFieldInvalid('stockQuantity')"
              ></p-inputNumber>
              <small *ngIf="isFieldInvalid('stockQuantity')" class="p-error">{{ getFieldError('stockQuantity') }}</small>
            </div>
            
            <div class="form-group">
              <label for="category">Category *</label>
              <p-dropdown
                id="category"
                formControlName="category"
                [options]="categories"
                optionLabel="name"
                optionValue="name"
                placeholder="Select Category"
                [showClear]="true"
                styleClass="w-100"
                [class.p-invalid]="isFieldInvalid('category')"
              ></p-dropdown>
              <small *ngIf="isFieldInvalid('category')" class="p-error">{{ getFieldError('category') }}</small>
            </div>
          </div>

          <!-- Additional Details -->
          <div class="form-row">
            <div class="form-group half-width">
              <label for="weight">Weight (kg)</label>
              <p-inputNumber
                id="weight"
                formControlName="weight"
                [min]="0"
                [step]="0.01"
                placeholder="0"
                styleClass="w-100"
              ></p-inputNumber>
            </div>
            
            <div class="form-group half-width">
              <label for="tags">Tags</label>
              <input 
                id="tags" 
                type="text" 
                pInputText 
                formControlName="tags" 
                placeholder="Enter tags (comma separated)" 
                class="w-100"
              />
            </div>
          </div>

          <!-- Image Upload -->
          <div class="form-group">
            <label for="image">Product Image</label>
            <div class="image-upload-container">
              <div class="image-preview" *ngIf="imagePreview">
                <img [src]="imagePreview" alt="Product preview" class="preview-image" />
                <button 
                  type="button" 
                  class="remove-image-btn" 
                  (click)="removeImage()"
                  title="Remove image">
                  <i class="pi pi-times"></i>
                </button>
              </div>
              <div class="upload-area" [class.has-image]="imagePreview" (click)="fileInput.click()">
                <input 
                  #fileInput 
                  type="file" 
                  accept="image/*" 
                  (change)="onImageSelected($event)" 
                  style="display: none"
                />
                <div class="upload-content" *ngIf="!imagePreview">
                  <i class="pi pi-cloud-upload upload-icon"></i>
                  <p class="upload-text">Click to upload product image</p>
                  <small class="upload-hint">Supported formats: JPG, PNG, GIF, WebP (Max 5MB)</small>
                </div>
                <div class="change-image-overlay" *ngIf="imagePreview">
                  <i class="pi pi-camera"></i>
                  <span>Change Image</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Availability -->
          <div class="form-group checkbox-group">
            <p-checkbox
              formControlName="isAvailable"
              binary="true"
              label="Product is available for sale"
            ></p-checkbox>
          </div>

          <!-- Form Actions -->
          <div class="form-actions">
            <div class="action-buttons">
              <p-button 
                type="button"
                icon="pi pi-times" 
                label="Cancel" 
                styleClass="p-button-outlined" 
                (onClick)="goBack()">
              </p-button>
              <p-button 
                type="submit"
                icon="pi pi-check" 
                [label]="isEditMode ? 'Update Product' : 'Create Product'" 
                [loading]="isSaving" 
                [disabled]="productForm.invalid"
                styleClass="p-button-primary">
              </p-button>
            </div>
          </div>
        </form>
      </div>
      <p-toast></p-toast>
    </div>
  `,
  styles: [`
    .product-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding: 40px 20px;
    }

    .product-card {
      background: white;
      padding: 48px;
      border-radius: 16px;
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12);
      width: 100%;
      max-width: 900px;
      min-width: 600px;
    }

    .product-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 40px;
      padding-bottom: 24px;
      border-bottom: 2px solid #f8f9fa;
    }

    .header-content h2 {
      color: #2c3e50;
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 8px 0;
      line-height: 1.2;
    }

    .header-content p {
      color: #6c757d;
      font-size: 16px;
      margin: 0;
      line-height: 1.4;
    }

    .header-actions {
      flex-shrink: 0;
      margin-left: 20px;
    }

    .form-row {
      display: flex;
      gap: 24px;
      margin-bottom: 0;
    }

    .form-row.three-columns {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 24px;
    }

    .form-group {
      margin-bottom: 28px;
      flex: 1;
    }

    .form-group.half-width {
      flex: 1;
    }

    .form-group.checkbox-group {
      margin-bottom: 32px;
    }

    label {
      display: block;
      margin-bottom: 10px;
      font-weight: 600;
      color: #2c3e50;
      font-size: 15px;
      line-height: 1.4;
    }

    .form-actions {
      margin-top: 40px;
      padding-top: 32px;
      border-top: 2px solid #f8f9fa;
    }

    .action-buttons {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    /* PrimeNG Component Overrides */
    :host ::ng-deep {
      .p-inputtext {
        height: 52px !important;
        padding: 14px 18px !important;
        font-size: 15px !important;
        border-radius: 10px !important;
        border: 2px solid #e1e5e9 !important;
        transition: all 0.3s ease !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }

      .p-inputtext:focus {
        border-color: #667eea !important;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
      }

      .p-inputtext.p-invalid {
        border-color: #e74c3c !important;
      }

      .p-inputtextarea {
        padding: 14px 18px !important;
        font-size: 15px !important;
        border-radius: 10px !important;
        border: 2px solid #e1e5e9 !important;
        transition: all 0.3s ease !important;
        width: 100% !important;
        box-sizing: border-box !important;
        resize: vertical !important;
        min-height: 120px !important;
      }

      .p-inputtextarea:focus {
        border-color: #667eea !important;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
      }

      .p-inputnumber {
        width: 100% !important;
      }

      .p-inputnumber .p-inputtext {
        height: 52px !important;
        padding: 14px 18px !important;
        font-size: 15px !important;
        border-radius: 10px !important;
        border: 2px solid #e1e5e9 !important;
        transition: all 0.3s ease !important;
      }

      .p-inputnumber .p-inputtext:focus {
        border-color: #667eea !important;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
      }

      .p-inputnumber.p-invalid .p-inputtext {
        border-color: #e74c3c !important;
      }

      .p-dropdown {
        height: 52px !important;
        border-radius: 10px !important;
        border: 2px solid #e1e5e9 !important;
        transition: all 0.3s ease !important;
        width: 100% !important;
      }

      .p-dropdown:not(.p-disabled):hover {
        border-color: #667eea !important;
      }

      .p-dropdown:not(.p-disabled).p-focus {
        border-color: #667eea !important;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
      }

      .p-dropdown.p-invalid {
        border-color: #e74c3c !important;
      }

      .p-dropdown .p-dropdown-label {
        padding: 14px 18px !important;
        font-size: 15px !important;
        line-height: 1.4 !important;
      }

      .p-button {
        height: 54px !important;
        padding: 16px 32px !important;
        font-size: 16px !important;
        font-weight: 600 !important;
        border-radius: 10px !important;
        transition: all 0.3s ease !important;
        min-width: 160px !important;
        box-sizing: border-box !important;
        border: 2px solid transparent !important;
      }

      .p-button.p-button-primary {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
        border-color: transparent !important;
        color: white !important;
      }

      .p-button.p-button-outlined {
        background: transparent !important;
        border-color: #e1e5e9 !important;
        color: #6c757d !important;
      }

      .p-button.p-button-outlined:hover {
        background: #f8f9fa !important;
        border-color: #667eea !important;
        color: #667eea !important;
      }

      .p-button.p-button-sm {
        height: 44px !important;
        padding: 12px 24px !important;
        font-size: 14px !important;
        min-width: 120px !important;
      }

      .p-button:not(.p-disabled):hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
      }

      .p-button:not(.p-disabled):active {
        transform: translateY(0);
      }

      .p-checkbox {
        margin-right: 12px !important;
      }

      .p-checkbox .p-checkbox-box {
        width: 20px !important;
        height: 20px !important;
        border-radius: 6px !important;
        border: 2px solid #e1e5e9 !important;
        transition: all 0.3s ease !important;
      }

      .p-checkbox:not(.p-checkbox-disabled) .p-checkbox-box:hover {
        border-color: #667eea !important;
      }

      .p-checkbox:not(.p-checkbox-disabled) .p-checkbox-box.p-highlight {
        background: #667eea !important;
        border-color: #667eea !important;
      }

      .p-error {
        color: #e74c3c !important;
        font-size: 13px !important;
        margin-top: 6px !important;
        display: block !important;
        line-height: 1.4 !important;
      }
    }

    /* Mobile Responsiveness */
    @media (max-width: 768px) {
      .product-container {
        padding: 20px 16px;
        align-items: flex-start;
      }

      .product-card {
        padding: 32px 24px;
        min-width: 320px;
        max-width: 100%;
      }

      .product-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
        margin-bottom: 32px;
      }

      .header-content h2 {
        font-size: 24px;
      }

      .header-content p {
        font-size: 14px;
      }

      .header-actions {
        margin-left: 0;
        width: 100%;
      }

      .form-row {
        flex-direction: column;
        gap: 0;
      }

      .form-row.three-columns {
        grid-template-columns: 1fr;
        gap: 0;
      }

      .action-buttons {
        flex-direction: column;
        gap: 12px;
      }

      :host ::ng-deep {
        .p-inputtext {
          height: 48px !important;
          padding: 12px 16px !important;
          font-size: 14px !important;
        }

        .p-inputtextarea {
          padding: 12px 16px !important;
          font-size: 14px !important;
          min-height: 100px !important;
        }

        .p-inputnumber .p-inputtext {
          height: 48px !important;
          padding: 12px 16px !important;
          font-size: 14px !important;
        }

        .p-dropdown {
          height: 48px !important;
        }

        .p-dropdown .p-dropdown-label {
          padding: 12px 16px !important;
          font-size: 14px !important;
        }

        .p-button {
          height: 50px !important;
          padding: 14px 24px !important;
          font-size: 15px !important;
          width: 100% !important;
        }

        .p-button.p-button-sm {
          height: 44px !important;
          padding: 12px 20px !important;
          font-size: 13px !important;
        }
      }
    }

    @media (max-width: 480px) {
      .product-card {
        padding: 24px 16px;
      }

      .header-content h2 {
        font-size: 22px;
      }
    }

    /* Image Upload Styles */
    .image-upload-container {
      position: relative;
    }

    .image-preview {
      position: relative;
      margin-bottom: 16px;
    }

    .preview-image {
      width: 200px;
      height: 200px;
      object-fit: cover;
      border-radius: 12px;
      border: 2px solid #e1e5e9;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .remove-image-btn {
      position: absolute;
      top: -8px;
      right: -8px;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #e74c3c;
      color: white;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      box-shadow: 0 2px 8px rgba(231, 76, 60, 0.3);
      transition: all 0.3s ease;
    }

    .remove-image-btn:hover {
      background: #c0392b;
      transform: scale(1.1);
    }

    .upload-area {
      border: 2px dashed #e1e5e9;
      border-radius: 12px;
      padding: 32px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      background: #fafbfc;
      position: relative;
      overflow: hidden;
    }

    .upload-area:hover {
      border-color: #667eea;
      background: #f8f9ff;
    }

    .upload-area.has-image {
      padding: 16px;
      border-style: solid;
      background: #f8f9fa;
    }

    .upload-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .upload-icon {
      font-size: 48px;
      color: #667eea;
      margin-bottom: 8px;
    }

    .upload-text {
      font-size: 16px;
      font-weight: 600;
      color: #2c3e50;
      margin: 0;
    }

    .upload-hint {
      color: #6c757d;
      font-size: 13px;
      margin: 0;
    }

    .change-image-overlay {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      color: #667eea;
      font-weight: 600;
    }

    .change-image-overlay i {
      font-size: 24px;
    }

    @media (max-width: 768px) {
      .preview-image {
        width: 150px;
        height: 150px;
      }

      .upload-area {
        padding: 24px 16px;
      }

      .upload-icon {
        font-size: 36px;
      }

      .upload-text {
        font-size: 14px;
      }
    }
  `]
})
export class AddEditProductComponent implements OnInit {
  productForm: FormGroup;
  categories: Category[] = [];
  isLoading = false;
  isSaving = false;
  isEditMode = false;
  productId: string | null = null;
  selectedImage: File | null = null;
  imagePreview: string | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService,
    private messageService: MessageService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.productForm = this.createForm();
  }

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.productId;
    
    this.loadCategories();
    
    if (this.isEditMode && this.productId) {
      this.loadProduct(this.productId);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required]],
      sku: ['', [Validators.required]],
      description: [''],
      price: [0, [Validators.required, Validators.min(0.01)]],
      stockQuantity: [0, [Validators.required, Validators.min(0)]],
      category: ['', [Validators.required]],
      weight: [0],
      tags: [''],
      isAvailable: [true]
    });
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        if (response.success) {
          this.categories = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        // Load mock categories
        this.categories = this.productService.getMockCategories();
      }
    });
  }

  loadProduct(id: string): void {
    this.isLoading = true;
    
    this.productService.getProduct(parseInt(id)).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success && response.data) {
          this.populateForm(response.data);
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Product not found'
          });
          this.goBack();
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error loading product:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load product'
        });
        this.goBack();
      }
    });
  }

  private populateForm(product: Product): void {
    this.productForm.patchValue({
      name: product.name,
      sku: product.sku,
      description: product.description,
      price: product.price,
      stockQuantity: product.stockQuantity,
      category: product.category,
      weight: product.weight,
      tags: product.tags,
      isAvailable: product.isAvailable
    });

    // Set existing image preview if available
    if (product.imageUrl) {
      this.imagePreview = product.imageUrl;
      this.selectedImage = null; // This is an existing image, not a newly selected one
    } else {
      this.imagePreview = null;
      this.selectedImage = null;
    }
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.isSaving = true;
      
      if (this.isEditMode && this.productId) {
        this.updateProduct();
      } else {
        this.createProduct();
      }
    }
  }

  private createProduct(): void {
    const productData: ProductRequest = this.productForm.value;
    
    // Add base64 image if available
    if (this.imagePreview) {
      productData.imageBase64 = this.imagePreview;
    }
    
    this.productService.createProduct(productData).subscribe({
      next: (response) => {
        this.isSaving = false;
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Product created successfully'
          });
          this.goBack();
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: response.message || 'Failed to create product'
          });
        }
      },
      error: (error) => {
        this.isSaving = false;
        console.error('Error creating product:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to create product'
        });
      }
    });
  }

  private updateProduct(): void {
    if (!this.productId) return;
    
    const productData: ProductRequest = this.productForm.value;
    productData.id = parseInt(this.productId);
    
    // Add base64 image only if a new image has been selected
    if (this.selectedImage && this.imagePreview) {
      productData.imageBase64 = this.imagePreview;
    }
    
    this.productService.updateProduct(parseInt(this.productId), productData).subscribe({
      next: (response) => {
        this.isSaving = false;
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Product updated successfully'
          });
          this.goBack();
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: response.message || 'Failed to update product'
          });
        }
      },
      error: (error) => {
        this.isSaving = false;
        console.error('Error updating product:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update product'
        });
      }
    });
  }

  onImageSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type and size
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!allowedTypes.includes(file.type)) {
        this.messageService.add({
          severity: 'error',
          summary: 'Invalid File Type',
          detail: 'Please select a valid image file (JPG, PNG, GIF, WebP, BMP)'
        });
        return;
      }

      if (file.size > maxSize) {
        this.messageService.add({
          severity: 'error',
          summary: 'File Too Large',
          detail: 'Image size must be less than 5MB'
        });
        return;
      }

      this.selectedImage = file;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.selectedImage = null;
    this.imagePreview = null;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.productForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.productForm.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched)) {
      if (field.errors['required']) {
        const fieldLabels: { [key: string]: string } = {
          'name': 'Product name',
          'sku': 'SKU',
          'price': 'Price',
          'stockQuantity': 'Stock quantity',
          'category': 'Category'
        };
        return `${fieldLabels[fieldName] || fieldName} is required`;
      }
      if (field.errors['min']) {
        return `${fieldName} must be greater than 0`;
      }
      if (field.errors['email']) {
        return 'Please enter a valid email address';
      }
    }
    return '';
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
