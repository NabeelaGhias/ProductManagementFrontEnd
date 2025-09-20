import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Get the auth token
    const authToken = this.authService.getToken();
    
    // Check if this is an auth endpoint (no token needed)
    const isAuthEndpoint = req.url.includes('/auth/');
    
    // Clone the request and add the authorization header if token exists and not auth endpoint
    let authReq = req;
    if (authToken && !isAuthEndpoint) {
      authReq = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${authToken}`)
      });
    }

    // Handle the request and catch any auth errors
    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // If we get a 401 Unauthorized error, logout the user
        if (error.status === 401 && !isAuthEndpoint) {
          this.authService.logout();
          this.router.navigate(['/auth/login']);
        }
        
        // If we get a 403 Forbidden error, show appropriate message
        if (error.status === 403) {
          console.error('Access forbidden - insufficient permissions');
        }

        return throwError(() => error);
      })
    );
  }
}
