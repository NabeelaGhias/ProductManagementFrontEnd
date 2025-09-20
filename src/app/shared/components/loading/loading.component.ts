import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule, ProgressSpinnerModule],
  template: `
    <div class="loading-container" [class.overlay]="overlay">
      <div class="loading-content">
        <p-progressSpinner 
          [style]="{ width: size + 'px', height: size + 'px' }"
          strokeWidth="4">
        </p-progressSpinner>
        <p *ngIf="message" class="loading-message">{{ message }}</p>
      </div>
    </div>
  `,
  styles: [`
    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
    }
    
    .loading-container.overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(255, 255, 255, 0.8);
      z-index: 9999;
    }
    
    .loading-content {
      text-align: center;
    }
    
    .loading-message {
      margin-top: 15px;
      color: #666;
      font-size: 14px;
    }
  `]
})
export class LoadingComponent {
  @Input() size: number = 50;
  @Input() message: string = '';
  @Input() overlay: boolean = false;
}
