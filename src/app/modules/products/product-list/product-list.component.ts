import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Table } from 'primeng/table';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { Product, ProductListRequest } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';
import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { PrimengImportsModule } from '../../../shared/primeng-imports/primeng-imports.module';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { CurrencyFormatPipe } from '../../../core/pipes/currency-format.pipe';
import { DateFormatPipe } from '../../../core/pipes/date-format.pipe';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    PrimengImportsModule,
    LoadingComponent,
    CurrencyFormatPipe,
    DateFormatPipe
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent implements OnInit, OnDestroy {
  @ViewChild('dt') dt!: Table;

  products: Product[] = [];
  categories: Category[] = [];
  isLoading = false;
  
  // Pagination
  totalRecords = 0;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 50, 100];
  
  // Filters
  searchTerm = '';
  selectedCategory = '';
  
  // Sorting
  sortBy = 'name';
  sortOrder: 'asc' | 'desc' = 'asc';

  // Search debouncing
  private searchSubject = new Subject<string>();

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    
    // Setup debounced search
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(() => {
      this.loadProducts(1);
    });
  }

  ngOnDestroy(): void {
    this.searchSubject.complete();
  }

  loadProducts(page: number = 1): void {
    this.isLoading = true;
    
    const request: ProductListRequest = {
      pageNumber: page,
      pageSize: this.pageSize,
      searchTerm: this.searchTerm || undefined,
      category: this.selectedCategory || undefined,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder
    };

    this.productService.getProducts(request).subscribe({
      next: (response) => {
        if (response.success) {
          this.products = response.data.items;
          this.totalRecords = response.data.totalCount;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        // Load mock data for demo when API is not available
        const mockResponse = this.productService.getMockProducts(request);
        this.products = mockResponse.data.items;
        this.totalRecords = mockResponse.data.totalCount;
        this.isLoading = false;
        
        // Show demo mode message only once
        if (this.products.length > 0 && !sessionStorage.getItem('demo_message_shown')) {
          this.messageService.add({
            severity: 'info',
            summary: 'Demo Mode',
            detail: 'API not available - using mock data for demonstration'
          });
          sessionStorage.setItem('demo_message_shown', 'true');
        }
      }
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

  onPageChange(event: any): void {
    this.pageSize = event.rows;
    this.loadProducts(event.page + 1);
  }

  onSearch(): void {
    this.searchSubject.next(this.searchTerm);
  }

  onCategoryChange(): void {
    this.loadProducts(1);
  }

  onSort(event: any): void {
    this.sortBy = event.field;
    this.sortOrder = event.order === 1 ? 'asc' : 'desc';
    this.loadProducts(1);
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.loadProducts(1);
  }

  viewProduct(product: Product): void {
    this.router.navigate(['/products/view', product.id]);
  }

  editProduct(product: Product): void {
    this.router.navigate(['/products/edit', product.id]);
  }

  deleteProduct(product: Product): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${product.name}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.performDelete(product);
      }
    });
  }

  private performDelete(product: Product): void {
    this.productService.deleteProduct(product.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Product deleted successfully'
          });
          this.loadProducts();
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
        // For demo, simulate successful deletion
        this.products = this.products.filter(p => p.id !== product.id);
        this.totalRecords--;
        
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Product deleted successfully (Demo Mode)'
        });
      }
    });
  }

  addNewProduct(): void {
    this.router.navigate(['/products/add']);
  }

  getStockStatusSeverity(stock: number): 'success' | 'warning' | 'danger' {
    if (stock === 0) return 'danger';
    if (stock < 10) return 'warning';
    return 'success';
  }

  getAvailabilityIcon(isAvailable: boolean): string {
    return isAvailable ? 'pi pi-check-circle' : 'pi pi-times-circle';
  }

  getAvailabilitySeverity(isAvailable: boolean): string {
    return isAvailable ? 'success' : 'danger';
  }


}
