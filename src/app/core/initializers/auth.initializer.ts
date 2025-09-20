import { Injectable } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthInitializer {
  constructor(private authService: AuthService) {}

  initialize(): Promise<void> {
    return new Promise((resolve) => {
      // The AuthService constructor already handles initialization
      // This just ensures it's called before the app starts
      setTimeout(() => {
        resolve();
      }, 0);
    });
  }
}

export function authInitializerFactory(authInitializer: AuthInitializer) {
  return () => authInitializer.initialize();
}
