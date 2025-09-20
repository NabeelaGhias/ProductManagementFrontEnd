import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { User, LoginRequest, RegisterRequest, AuthResponse, GenerateOtpRequest, VerifyOtpRequest } from '../core/models/user.model';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'current_user';
  
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.initializeAuthState();
  }

  private initializeAuthState(): void {
    const token = this.getToken();
    const userJson = localStorage.getItem(this.USER_KEY);
    
    if (token && userJson) {
      try {
        // Validate token before setting user
        if (this.isTokenValid(token)) {
          const user = JSON.parse(userJson);
          this.currentUserSubject.next(user);
        } else {
          // Token is expired or invalid, clear storage
          this.clearAuthData();
        }
      } catch (error) {
        console.error('Error parsing user data from storage:', error);
        this.clearAuthData();
      }
    } else {
      // No token or user data, ensure clean state
      this.clearAuthData();
    }
  }

  private isTokenValid(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000;
      
      // Add 5 minute buffer to prevent edge cases
      return Date.now() < (exp - 5 * 60 * 1000);
    } catch (error) {
      console.error('Error validating token:', error);
      return false;
    }
  }

  private clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
  }

  login(credentials: LoginRequest): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/auth/login`, credentials)
      .pipe(
        tap(response => {
          console.log('AuthService - Login response:', response);
          
          if (response.success && response.data) {
            console.log('AuthService - Setting token:', response.data.token);
            this.setToken(response.data.token);
            
            // Transform backend response to frontend User model
            const user: User = {
              id: 1, // Default ID since backend doesn't provide it
              firstName: response.data.fullName?.split(' ')[0] || 'User',
              lastName: response.data.fullName?.split(' ').slice(1).join(' ') || '',
              email: response.data.email,
              createdDate: new Date().toISOString(),
              isActive: true
            };
            
            console.log('AuthService - Setting user:', user);
            this.setUser(user);
            this.currentUserSubject.next(user);
            
            console.log('AuthService - Authentication state updated');
          } else {
            console.error('AuthService - Login failed:', response);
          }
        })
      );
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, userData);
  }

  generateOtp(data: GenerateOtpRequest): Observable<{success: boolean, message: string}> {
    return this.http.post<{success: boolean, message: string}>(`${environment.apiUrl}/otp/generate`, data);
  }

  verifyOtp(data: VerifyOtpRequest): Observable<{success: boolean, message: string}> {
    return this.http.post<{success: boolean, message: string}>(`${environment.apiUrl}/otp/verify`, data);
  }

  checkEmailAvailability(email: string): Observable<{success: boolean, message: string, data: boolean}> {
    return this.http.get<{success: boolean, message: string, data: boolean}>(`${environment.apiUrl}/auth/check-email/${email}`);
  }

  logout(): void {
    this.clearAuthData();
    this.router.navigate(['/auth/login']);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    const user = this.getCurrentUser();
    
    console.log('AuthService - isAuthenticated check:', { 
      hasToken: !!token, 
      hasUser: !!user,
      tokenValid: token ? this.isTokenValid(token) : false
    });
    
    if (!token || !user) {
      console.log('AuthService - Not authenticated: missing token or user');
      return false;
    }
    
    if (!this.isTokenValid(token)) {
      console.log('AuthService - Token invalid, logging out');
      this.logout();
      return false;
    }
    
    console.log('AuthService - User is authenticated');
    return true;
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  private setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private setUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }
}
