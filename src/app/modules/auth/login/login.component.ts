import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../../services/auth.service';
import { PrimengImportsModule } from '../../../shared/primeng-imports/primeng-imports.module';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    PrimengImportsModule
  ],
  providers: [MessageService],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h2>Sign In</h2>
          <p>Welcome back! Please sign in to your account.</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email">Email Address *</label>
            <input
              id="email"
              type="email"
              pInputText
              formControlName="email"
              placeholder="Enter your email"
              class="w-100"
              [class.p-invalid]="isFieldInvalid('email')"
            />
            <small *ngIf="isFieldInvalid('email')" class="p-error">
              {{ getFieldError('email') }}
            </small>
          </div>

          <div class="form-group">
            <label for="password">Password *</label>
            <p-password
              id="password"
              formControlName="password"
              placeholder="Enter your password"
              [toggleMask]="true"
              [feedback]="false"
              styleClass="w-100">
            </p-password>
            <small *ngIf="isFieldInvalid('password')" class="p-error">
              {{ getFieldError('password') }}
            </small>
          </div>

          <div class="form-group button-group">
            <p-button
              type="submit"
              label="Sign In"
              styleClass="w-100"
              [loading]="isLoading">
            </p-button>
          </div>

          <div class="auth-footer">
            <p>
              Don't have an account? 
              <a routerLink="/auth/register">Create one here</a>
            </p>
          </div>
        </form>

        <div class="demo-notice">
          <p><strong>Demo Mode:</strong> Use any email and password to login</p>
        </div>
      </div>

      <p-toast></p-toast>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .auth-card {
      background: white;
      padding: 48px;
      border-radius: 16px;
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12);
      width: 100%;
      max-width: 460px;
      min-width: 400px;
    }

    .auth-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .auth-header h2 {
      color: #333;
      font-weight: 600;
      margin-bottom: 8px;
      font-size: 28px;
    }

    .form-group {
      margin-bottom: 28px;
    }

    .form-group.button-group {
      display: flex;
      justify-content: center;
      align-items: center;
    }

    label {
      display: block;
      margin-bottom: 10px;
      font-weight: 500;
      color: #333;
      font-size: 14px;
    }

    .auth-footer {
      text-align: center;
      margin-top: 25px;
    }

    .auth-footer a {
      color: #667eea;
      text-decoration: none;
      font-weight: 500;
    }

    .auth-footer a:hover {
      text-decoration: underline;
    }

    .demo-notice {
      margin-top: 20px;
      padding: 16px;
      background-color: #e3f2fd;
      border-left: 4px solid #2196f3;
      border-radius: 8px;
    }

    .demo-notice p {
      margin: 0;
      font-size: 13px;
      color: #1976d2;
    }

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

      .p-password input {
        height: 52px !important;
        padding: 14px 18px !important;
        font-size: 15px !important;
        border-radius: 10px !important;
        border: 2px solid #e1e5e9 !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }

      .p-password input:focus {
        border-color: #667eea !important;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
      }

      .p-password .p-password-toggle-mask {
        right: 12px !important;
        color: #6c757d !important;
      }

      .p-button {
        height: 54px !important;
        padding: 16px 32px !important;
        font-size: 16px !important;
        font-weight: 600 !important;
        border-radius: 10px !important;
        transition: all 0.3s ease !important;
        width: 100% !important;
        max-width: 320px !important;
        box-sizing: border-box !important;
        margin: 0 auto !important;
      }

      .p-button:not(.p-button-text) {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
        border: none !important;
      }

      .p-button:not(.p-button-text):hover {
        transform: translateY(-1px) !important;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3) !important;
      }

      .p-error {
        font-size: 13px !important;
        margin-top: 6px !important;
        display: block !important;
      }
    }

    @media (max-width: 480px) {
      .auth-card {
        padding: 32px 24px;
        max-width: 100%;
        min-width: 320px;
      }

      :host ::ng-deep {
        .p-inputtext {
          height: 48px !important;
          padding: 12px 16px !important;
          font-size: 14px !important;
        }

        .p-password input {
          height: 48px !important;
          padding: 12px 16px !important;
          font-size: 14px !important;
        }

        .p-button {
          height: 50px !important;
          padding: 14px 24px !important;
          font-size: 15px !important;
        }
      }
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  private returnUrl: string = '/products';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    // Get return URL from route parameters or default to '/products'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/products';
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const { email, password } = this.loginForm.value;

      this.authService.login({ email, password }).subscribe({
        next: (response) => {
          this.isLoading = false;
          console.log('Login response:', response); // Debug log
          
          if (response.success) {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Login successful!'
            });
            
            // Navigate immediately without delay for better UX
            this.router.navigate([this.returnUrl]);
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Login Failed',
              detail: response.message || 'Invalid credentials'
            });
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Login error:', error);
          
          // Fallback to demo mode if API is not available
          this.handleDemoMode(email);
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private handleDemoMode(email: string): void {
    // Demo mode fallback - create a valid mock JWT token
    const mockUser = {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: email,
      createdDate: new Date().toISOString(),
      isActive: true
    };
    
    // Create a valid mock JWT token with proper structure
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ 
      sub: '1', 
      email: email, 
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // expires in 24 hours
    }));
    const signature = btoa('mock-signature');
    const mockJwtToken = `${header}.${payload}.${signature}`;
    
    localStorage.setItem('auth_token', mockJwtToken);
    localStorage.setItem('current_user', JSON.stringify(mockUser));
    
    // Update the AuthService's internal state
    this.authService['currentUserSubject'].next(mockUser);
    
    this.messageService.add({
      severity: 'info',
      summary: 'Demo Mode',
      detail: 'API not available - using demo mode'
    });
    
    setTimeout(() => {
      this.router.navigate([this.returnUrl]);
    }, 1000);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['email']) return 'Please enter a valid email';
      if (field.errors['minlength']) return `${fieldName} must be at least ${field.errors['minlength'].requiredLength} characters`;
    }
    return '';
  }
}
