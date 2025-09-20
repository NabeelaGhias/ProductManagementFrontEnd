import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../core/models/user.model';
import { PrimengImportsModule } from '../../shared/primeng-imports/primeng-imports.module';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, PrimengImportsModule],
  template: `
    <nav class="navbar">
      <div class="navbar-container">
        <!-- Logo/Brand -->
        <div class="navbar-brand">
          <a routerLink="/products" class="brand-link">
            <i class="pi pi-shopping-cart brand-icon"></i>
            <span class="brand-text">ProductHub</span>
          </a>
        </div>

        <!-- Navigation Menu -->
        <div class="navbar-nav">
          <a 
            routerLink="/products" 
            routerLinkActive="active"
            class="nav-link">
            <i class="pi pi-box"></i>
            <span>Products</span>
          </a>
        </div>

        <!-- User Menu -->
        <div class="navbar-user" *ngIf="currentUser">
          <div class="user-info">
            <span class="user-name">{{ getUserDisplayName() }}</span>
            <small class="user-email">{{ currentUser.email }}</small>
          </div>
          
          <!-- Direct Logout Button -->
          <button 
            class="logout-btn"
            (click)="logout()"
            title="Logout">
            <i class="pi pi-sign-out"></i>
            <span>Logout</span>
          </button>
          
          <div class="user-avatar">
            {{ getUserInitials() }}
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: white;
      border-bottom: 1px solid #e2e8f0;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      position: sticky;
      top: 0;
      z-index: 1000;
      backdrop-filter: blur(10px);
    }

    .navbar-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 80px;
    }

    .navbar-brand .brand-link {
      display: flex;
      align-items: center;
      text-decoration: none;
      color: #1a202c;
      font-weight: 700;
      font-size: 1.5rem;
      transition: all 0.3s ease;
    }

    .navbar-brand .brand-link:hover {
      transform: scale(1.02);
    }

    .brand-icon {
      font-size: 1.75rem;
      margin-right: 0.75rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .brand-text {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .navbar-nav {
      display: flex;
      align-items: center;
      gap: 2rem;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
      color: #64748b;
      font-weight: 600;
      padding: 0.75rem 1.5rem;
      border-radius: 12px;
      transition: all 0.3s ease;
      font-size: 1rem;
      position: relative;
    }

    .nav-link:hover {
      color: #667eea;
      background: rgba(102, 126, 234, 0.1);
      transform: translateY(-2px);
    }

    .nav-link.active {
      color: #667eea;
      background: rgba(102, 126, 234, 0.15);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
    }

    .nav-link i {
      font-size: 1.1rem;
    }

    .navbar-user {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      margin-right: 0.5rem;
    }

    .user-name {
      font-weight: 600;
      color: #1a202c;
      font-size: 0.95rem;
      line-height: 1.2;
    }

    .user-email {
      color: #64748b;
      font-size: 0.8rem;
      line-height: 1.2;
    }

    .logout-btn {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      border: none;
      padding: 0.875rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.25);
      min-width: 120px;
      justify-content: center;
      height: 48px;
      white-space: nowrap;
    }

    .logout-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(239, 68, 68, 0.35);
      background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
    }

    .logout-btn:active {
      transform: translateY(0);
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
    }

    .logout-btn i {
      font-size: 1.125rem;
    }

    .user-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 1.125rem;
      text-transform: uppercase;
      border: 3px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.25);
      transition: all 0.3s ease;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .navbar-container {
        padding: 0 1rem;
        height: 70px;
      }

      .navbar-brand .brand-link {
        font-size: 1.25rem;
      }

      .brand-icon {
        font-size: 1.5rem;
        margin-right: 0.5rem;
      }

      .navbar-nav {
        gap: 1rem;
      }

      .nav-link {
        padding: 0.5rem 1rem;
        font-size: 0.9rem;
      }

      .user-info {
        display: none;
      }

      .logout-btn span {
        display: none;
      }

      .logout-btn {
        padding: 0.75rem;
        min-width: 44px;
        justify-content: center;
      }

      .user-avatar {
        width: 40px;
        height: 40px;
        font-size: 0.9rem;
      }
    }

    @media (max-width: 480px) {
      .navbar-container {
        padding: 0 0.75rem;
      }

      .nav-link span {
        display: none;
      }

      .nav-link {
        padding: 0.5rem;
        min-width: 44px;
        justify-content: center;
      }
    }
  `]
})
export class HeaderComponent implements OnInit {
  currentUser: User | null = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  logout(): void {
    this.authService.logout();
  }

  getUserDisplayName(): string {
    if (this.currentUser) {
      return `${this.currentUser.firstName} ${this.currentUser.lastName}`;
    }
    return 'User';
  }

  getUserInitials(): string {
    if (this.currentUser) {
      return `${this.currentUser.firstName.charAt(0)}${this.currentUser.lastName.charAt(0)}`.toUpperCase();
    }
    return 'U';
  }
}
