import { AuthService } from '../../../utils/auth';
import { NavigationService } from '../../../utils/navigate';

class LoginPage {
  private form: HTMLFormElement;
  private loading: HTMLElement;
  private authContainer: HTMLElement;
  private errorAlert: HTMLElement;

  constructor() {
    this.form = document.getElementById('loginForm') as HTMLFormElement;
    this.loading = document.getElementById('loading') as HTMLElement;
    this.authContainer = document.getElementById('authContainer') as HTMLElement;
    this.errorAlert = document.getElementById('errorAlert') as HTMLElement;

    this.init();
  }

  private init(): void {
    // Verificar si ya hay una sesión activa
    if (AuthService.isAuthenticated()) {
      AuthService.redirectByRole();
      return;
    }

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
  }

  private async handleSubmit(e: Event): Promise<void> {
    e.preventDefault();
    
    const email = (document.getElementById('email') as HTMLInputElement).value;
    const password = (document.getElementById('password') as HTMLInputElement).value;

    // Validar campos
    if (!this.validateForm(email, password)) {
      return;
    }

    try {
      this.showLoading(true);
      this.hideError();

      // Intentar iniciar sesión
      const user = await AuthService.login(email, password);
      
      // Redirigir según el rol
      AuthService.redirectByRole();
      
    } catch (error: any) {
      console.error('Error en login:', error);
      this.showError(this.getErrorMessage(error));
    } finally {
      this.showLoading(false);
    }
  }

  private validateForm(email: string, password: string): boolean {
    let isValid = true;

    // Validar email
    const emailError = document.getElementById('emailError') as HTMLElement;
    const emailInput = document.getElementById('email') as HTMLInputElement;
    
    if (!email || !this.isValidEmail(email)) {
      emailInput.classList.add('is-invalid');
      emailError.textContent = 'Por favor ingresa un email válido';
      isValid = false;
    } else {
      emailInput.classList.remove('is-invalid');
      emailError.textContent = '';
    }

    // Validar contraseña
    const passwordError = document.getElementById('passwordError') as HTMLElement;
    const passwordInput = document.getElementById('password') as HTMLInputElement;
    
    if (!password || password.length < 6) {
      passwordInput.classList.add('is-invalid');
      passwordError.textContent = 'La contraseña debe tener al menos 6 caracteres';
      isValid = false;
    } else {
      passwordInput.classList.remove('is-invalid');
      passwordError.textContent = '';
    }

    return isValid;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private showLoading(show: boolean): void {
    this.loading.style.display = show ? 'flex' : 'none';
    this.authContainer.style.display = show ? 'none' : 'block';
  }

  private showError(message: string): void {
    this.errorAlert.textContent = message;
    this.errorAlert.classList.remove('d-none');
  }

  private hideError(): void {
    this.errorAlert.classList.add('d-none');
  }

  private getErrorMessage(error: any): string {
    if (error.response?.status === 401) {
      return 'Credenciales incorrectas. Verifica tu email y contraseña.';
    } else if (error.response?.status === 404) {
      return 'Usuario no encontrado. Verifica tu email.';
    } else if (error.response?.status >= 500) {
      return 'Error del servidor. Intenta nuevamente más tarde.';
    } else if (error.message?.includes('Network Error')) {
      return 'Error de conexión. Verifica tu conexión a internet.';
    } else {
      return 'Error inesperado. Intenta nuevamente.';
    }
  }
}

// Inicializar la página cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  new LoginPage();
});
