export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  stockQuantity: number;
  category?: string;
  sku?: string;
  imageUrl?: string;
  weight?: number;
  tags?: string;
  isAvailable: boolean;
  createdDate: string;
  modifiedDate: string;
  createdBy: string;
  modifiedBy: string;
}

export interface ProductRequest {
  id?: number;
  name: string;
  description?: string;
  price: number;
  stockQuantity: number;
  category?: string;
  sku?: string;
  imageUrl?: string;
  imageBase64?: string;
  weight?: number;
  tags?: string;
  isAvailable: boolean;
}

export interface ProductListRequest {
  pageNumber: number;
  pageSize: number;
  searchTerm?: string;
  category?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ProductListResponse {
  success: boolean;
  data: {
    items: Product[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

