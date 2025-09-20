import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { 
  Product, 
  ProductRequest, 
  ProductListRequest, 
  ProductListResponse, 
  ApiResponse
} from '../core/models/product.model';
import { Category } from '../core/models/category.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  constructor(private apiService: ApiService) {}

  getProducts(params: ProductListRequest): Observable<ProductListResponse> {
    return this.apiService.get<ProductListResponse>('/product/GetProducts', params);
  }

  getProduct(id: number): Observable<ApiResponse<Product>> {
    return this.apiService.get<ApiResponse<Product>>(`/product/GetProduct/${id}`);
  }

  createProduct(product: ProductRequest): Observable<ApiResponse<Product>> {
    return this.apiService.post<ApiResponse<Product>>('/product/CreateProduct', product);
  }


  updateProduct(id: number, product: ProductRequest): Observable<ApiResponse<Product>> {
    return this.apiService.put<ApiResponse<Product>>(`/product/UpdateProduct/${id}`, product);
  }

  deleteProduct(id: number): Observable<ApiResponse<boolean>> {
    return this.apiService.delete<ApiResponse<boolean>>(`/product/DeleteProduct/${id}`);
  }


  checkProductExists(id: number): Observable<ApiResponse<boolean>> {
    return this.apiService.get<ApiResponse<boolean>>(`/product/CheckExists/${id}`);
  }

  // For demo purposes - mock data when API is not available
  getMockProducts(params: ProductListRequest): ProductListResponse {
    const mockProducts: Product[] = [
      {
        id: 1,
        name: 'Gaming Laptop',
        description: 'High-performance gaming laptop with RTX 4080',
        price: 1299.99,
        stockQuantity: 15,
        category: 'Electronics',
        sku: 'LAP-001',
        imageUrl: 'https://via.placeholder.com/300x200',
        weight: 2.5,
        tags: 'gaming, laptop, electronics',
        isAvailable: true,
        createdDate: '2024-01-15T10:30:00Z',
        modifiedDate: '2024-01-15T10:30:00Z',
        createdBy: 'Admin',
        modifiedBy: 'Admin'
      },
      {
        id: 2,
        name: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse with RGB lighting',
        price: 49.99,
        stockQuantity: 50,
        category: 'Accessories',
        sku: 'MOU-002',
        imageUrl: 'https://via.placeholder.com/300x200',
        weight: 0.1,
        tags: 'mouse, wireless, accessories',
        isAvailable: true,
        createdDate: '2024-01-10T14:20:00Z',
        modifiedDate: '2024-01-10T14:20:00Z',
        createdBy: 'Admin',
        modifiedBy: 'Admin'
      },
      {
        id: 3,
        name: 'Mechanical Keyboard',
        description: 'RGB mechanical keyboard with blue switches',
        price: 89.99,
        stockQuantity: 25,
        category: 'Accessories',
        sku: 'KEY-003',
        imageUrl: 'https://via.placeholder.com/300x200',
        weight: 0.8,
        tags: 'keyboard, mechanical, RGB',
        isAvailable: true,
        createdDate: '2024-01-08T09:15:00Z',
        modifiedDate: '2024-01-08T09:15:00Z',
        createdBy: 'Admin',
        modifiedBy: 'Admin'
      }
    ];

    // Filter by search term
    let filteredProducts = mockProducts;
    if (params.searchTerm) {
      const searchTerm = params.searchTerm.toLowerCase();
      filteredProducts = mockProducts.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.description?.toLowerCase().includes(searchTerm) ||
        p.sku?.toLowerCase().includes(searchTerm)
      );
    }

    // Filter by category
    if (params.category) {
      filteredProducts = filteredProducts.filter(p => p.category === params.category);
    }

    // Sort
    if (params.sortBy) {
      filteredProducts.sort((a, b) => {
        let aVal: any = (a as any)[params.sortBy!];
        let bVal: any = (b as any)[params.sortBy!];
        
        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        }
        
        if (params.sortOrder === 'desc') {
          return bVal > aVal ? 1 : -1;
        } else {
          return aVal > bVal ? 1 : -1;
        }
      });
    }

    // Pagination
    const totalCount = filteredProducts.length;
    const startIndex = (params.pageNumber - 1) * params.pageSize;
    const endIndex = startIndex + params.pageSize;
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

    return {
      success: true,
      data: {
        items: paginatedProducts,
        totalCount: totalCount,
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        totalPages: Math.ceil(totalCount / params.pageSize),
        hasPreviousPage: params.pageNumber > 1,
        hasNextPage: params.pageNumber < Math.ceil(totalCount / params.pageSize)
      }
    };
  }

  getMockCategories(): Category[] {
    return [
      { id: 1, name: 'Electronics', description: 'Electronic devices and accessories' },
      { id: 2, name: 'Accessories', description: 'Computer and mobile accessories' },
      { id: 3, name: 'Software', description: 'Software applications and tools' },
      { id: 4, name: 'Books', description: 'Books and publications' }
    ];
  }
}
