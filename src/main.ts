// Entrada de la app: autenticación y redirección por rol

import { AuthService } from './utils/auth';
import { NavigationService } from './utils/navigate';

document.addEventListener('DOMContentLoaded', () => {
  // Si hay sesión, redirige por rol; si no, va al login
  if (AuthService.isAuthenticated()) {
    AuthService.redirectByRole();
  } else {
    NavigationService.goToLogin();
  }
});
