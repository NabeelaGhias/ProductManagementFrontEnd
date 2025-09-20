import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../../services/auth.service';
import { RegisterRequest } from '../../../core/models/user.model';
import { PrimengImportsModule } from '../../../shared/primeng-imports/primeng-imports.module';

@Component({
  selector: 'app-register',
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
        <!-- Registration Step -->
        <div *ngIf="!showOtpStep">
        <div class="auth-header">
          <h2>Create Account</h2>
            <p>Welcome! Please fill in the details to create your account.</p>
        </div>
        
          <form [formGroup]="registerForm" (ngSubmit)="onRegisterSubmit()">
            <div class="form-row">
              <div class="form-group half-width">
                <label for="firstName">First Name *</label>
            <input
              id="firstName"
              type="text"
              pInputText
              formControlName="firstName"
                  placeholder="Enter first name"
                  class="w-100"
                  [class.p-invalid]="isRegisterFieldInvalid('firstName')"
                />
                <small *ngIf="isRegisterFieldInvalid('firstName')" class="p-error">
                  {{ getRegisterFieldError('firstName') }}
            </small>
          </div>

              <div class="form-group half-width">
                <label for="lastName">Last Name *</label>
            <input
              id="lastName"
              type="text"
              pInputText
              formControlName="lastName"
                  placeholder="Enter last name"
                  class="w-100"
                  [class.p-invalid]="isRegisterFieldInvalid('lastName')"
                />
                <small *ngIf="isRegisterFieldInvalid('lastName')" class="p-error">
                  {{ getRegisterFieldError('lastName') }}
            </small>
              </div>
          </div>

          <div class="form-group">
              <label for="email">Email Address *</label>
              <input
                id="email"
                type="email"
                pInputText
                formControlName="email"
                placeholder="Enter your email"
                class="w-100"
                [class.p-invalid]="isRegisterFieldInvalid('email')"
              />
              <small *ngIf="isRegisterFieldInvalid('email')" class="p-error">
                {{ getRegisterFieldError('email') }}
              </small>
          </div>

          <div class="form-group">
              <label for="password">Password *</label>
              <p-password
              id="password"
              formControlName="password"
              placeholder="Enter your password"
                [toggleMask]="true"
                [feedback]="true"
                styleClass="w-100">
              </p-password>
              <small *ngIf="isRegisterFieldInvalid('password')" class="p-error">
                {{ getRegisterFieldError('password') }}
            </small>
          </div>

          <div class="form-group">
              <label for="confirmPassword">Confirm Password *</label>
              <p-password
              id="confirmPassword"
              formControlName="confirmPassword"
              placeholder="Confirm your password"
                [toggleMask]="true"
                [feedback]="false"
                styleClass="w-100">
              </p-password>
              <small *ngIf="isRegisterFieldInvalid('confirmPassword') || registerForm.hasError('mismatch')" class="p-error">
                {{ getConfirmPasswordError() }}
            </small>
          </div>

            <div class="form-group button-group">
              <p-button
            type="submit"
            label="Create Account"
                styleClass="w-100"
                [loading]="loading">
              </p-button>
            </div>

            <div class="auth-footer">
              <p>
                Already have an account? 
                <a routerLink="/auth/login">Sign in here</a>
              </p>
            </div>
        </form>
        </div>

        <!-- OTP Verification Step -->
        <div *ngIf="showOtpStep">
          <div class="auth-header">
            <h2>Verify Your Email</h2>
            <p>We've sent a verification code to <strong>{{userEmail}}</strong></p>
          </div>

          <form [formGroup]="otpForm" (ngSubmit)="onOtpSubmit()">
            <div class="form-group">
              <label for="otp">Verification Code *</label>
              <input
                id="otp"
                type="text"
                pInputText
                formControlName="otp"
                placeholder="Enter 6-digit code"
                class="w-100 text-center"
                maxlength="6"
                [class.p-invalid]="isOtpFieldInvalid('otp')"
                style="font-size: 1.2em; letter-spacing: 0.5em;"
              />
              <small *ngIf="isOtpFieldInvalid('otp')" class="p-error">
                {{ getOtpFieldError('otp') }}
              </small>
            </div>

            <div class="form-group button-group">
              <p-button
                type="submit"
                label="Verify Code"
                styleClass="w-100"
                [loading]="loading">
              </p-button>
            </div>

            <div class="form-group button-group">
              <p-button 
                [label]="resendDisabled ? 'Resend code in ' + countdown + 's' : 'Resend Code'" 
                [disabled]="resendDisabled" 
                (onClick)="resendOtp()" 
                styleClass="p-button-text w-100">
              </p-button>
            </div>

        <div class="auth-footer">
              <p>
                <a (click)="goBackToRegistration()" class="cursor-pointer">← Back to Registration</a>
              </p>
        </div>
          </form>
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
      max-width: 520px;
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

    .form-row {
      display: flex;
      gap: 15px;
      margin-bottom: 0;
    }

    .form-group {
      margin-bottom: 28px;
    }

    .form-group.half-width {
      flex: 1;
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

      .p-button.p-button-text {
        color: #667eea !important;
        background: transparent !important;
        border: 2px solid transparent !important;
        height: 48px !important;
      }

      .p-button.p-button-text:hover {
        background: rgba(102, 126, 234, 0.05) !important;
        border-color: rgba(102, 126, 234, 0.2) !important;
      }

      .p-error {
        font-size: 13px !important;
        margin-top: 6px !important;
        display: block !important;
      }

      .text-center input {
        text-align: center !important;
        font-size: 18px !important;
        letter-spacing: 4px !important;
        font-weight: 600 !important;
      }
    }

    @media (max-width: 480px) {
      .form-row {
        flex-direction: column;
        gap: 0;
      }
      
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

        .p-button.p-button-text {
          height: 44px !important;
        }
      }
    }
  `]
})
export class RegisterComponent implements OnInit, OnDestroy {
  registerForm: FormGroup;
  otpForm: FormGroup;
  loading = false;
  showOtpStep = false;
  userEmail = '';
  resendDisabled = false;
  countdown = 0;
  private countdownInterval: any;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private messageService: MessageService
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
      ]],
      confirmPassword: ['', Validators.required]
    }, {
      validator: this.passwordMatchValidator
    });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
  }

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/']);
    }
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value
      ? null : { 'mismatch': true };
  }

  onRegisterSubmit(): void {
    if (this.registerForm.valid) {
      this.loading = true;
      const registerData: RegisterRequest = {
        firstName: this.registerForm.value.firstName,
        lastName: this.registerForm.value.lastName,
        email: this.registerForm.value.email,
        password: this.registerForm.value.password,
        confirmPassword: this.registerForm.value.confirmPassword
      };

      this.authService.register(registerData).subscribe({
        next: (response) => {
          this.loading = false;
          if (response.success) {
            this.userEmail = registerData.email;
            this.showOtpStep = true;
            this.generateOtp();
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Registration successful! Please check your email for verification code.'
            });
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Registration Failed',
              detail: response.message || 'Registration failed'
            });
          }
        },
        error: (error) => {
          this.loading = false;
            this.messageService.add({
              severity: 'error',
            summary: 'Error',
            detail: error.error?.message || 'Registration failed'
          });
        }
      });
    } else {
      this.markRegisterFormTouched();
    }
  }

  onOtpSubmit(): void {
    if (this.otpForm.valid) {
      this.loading = true;
      this.authService.verifyOtp({
        email: this.userEmail,
        otp: this.otpForm.value.otp
      }).subscribe({
        next: (response) => {
          this.loading = false;
          if (response.success) {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Email verified successfully! You can now sign in.'
            });
            
            setTimeout(() => {
              this.router.navigate(['/auth/login']);
            }, 1500);
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Verification Failed',
              detail: response.message || 'Invalid verification code'
            });
          }
        },
        error: (error) => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error.error?.message || 'Failed to verify code'
          });
        }
      });
    } else {
      this.markOtpFormTouched();
    }
  }

  generateOtp(): void {
    if (this.resendDisabled) return;

    this.loading = true;
    this.authService.generateOtp({ email: this.userEmail }).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.startCountdown();
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Verification code sent to your email'
          });
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: response.message || 'Failed to send verification code'
          });
        }
      },
      error: (error) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error.error?.message || 'Failed to send verification code'
        });
      }
    });
  }

  resendOtp(): void {
    this.generateOtp();
  }

  startCountdown(): void {
    this.countdown = 60;
    this.resendDisabled = true;
    
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }

    this.countdownInterval = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        this.resendDisabled = false;
        clearInterval(this.countdownInterval);
      }
    }, 1000);
  }

  goBackToRegistration(): void {
    this.showOtpStep = false;
    this.otpForm.reset();
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
    this.resendDisabled = false;
    this.countdown = 0;
  }

  private markRegisterFormTouched(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      this.registerForm.get(key)?.markAsTouched();
    });
  }

  private markOtpFormTouched(): void {
    Object.keys(this.otpForm.controls).forEach(key => {
      this.otpForm.get(key)?.markAsTouched();
    });
  }

  isRegisterFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  isOtpFieldInvalid(fieldName: string): boolean {
    const field = this.otpForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getRegisterFieldError(fieldName: string): string {
    const field = this.registerForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['email']) return 'Please enter a valid email';
      if (field.errors['minlength']) return `${fieldName} must be at least ${field.errors['minlength'].requiredLength} characters`;
      if (field.errors['pattern'] && fieldName === 'password') {
        return 'Password must contain uppercase, lowercase, number and special character';
      }
    }
    return '';
  }

  getOtpFieldError(fieldName: string): string {
    const field = this.otpForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return 'Verification code is required';
      if (field.errors['pattern']) return 'Please enter a valid 6-digit code';
    }
    return '';
  }

  getConfirmPasswordError(): string {
    const field = this.registerForm.get('confirmPassword');
    if (field?.errors?.['required']) return 'Confirm password is required';
    if (this.registerForm.hasError('mismatch')) return 'Passwords do not match';
    return '';
  }
}