import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Category, CategoryResponse } from '../core/models/category.model';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private readonly BASE_URL = '/category';

  constructor(private apiService: ApiService) {}

  getCategories(): Observable<CategoryResponse> {
    return this.apiService.get<CategoryResponse>(`${this.BASE_URL}/GetCategories`);
  }

  getActiveCategories(): Observable<CategoryResponse> {
    return this.apiService.get<CategoryResponse>(`${this.BASE_URL}/GetCategories`);
  }
}
