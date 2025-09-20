export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface CategoryResponse {
  success: boolean;
  message: string;
  data: Category[];
}
