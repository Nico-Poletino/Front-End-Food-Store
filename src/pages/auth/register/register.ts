import { AuthService } from '../../../utils/auth';
import { NavigationService } from '../../../utils/navigate';

class RegisterPage {
  private form: HTMLFormElement;
  private loading: HTMLElement;
  private authContainer: HTMLElement;
  private errorAlert: HTMLElement;
  private successAlert: HTMLElement;

  constructor() {
    this.form = document.getElementById('registerForm') as HTMLFormElement;
    this.loading = document.getElementById('loading') as HTMLElement;
    this.authContainer = document.getElementById('authContainer') as HTMLElement;
    this.errorAlert = document.getElementById('errorAlert') as HTMLElement;
    this.successAlert = document.getElementById('successAlert') as HTMLElement;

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
    
    const name = (document.getElementById('name') as HTMLInputElement).value;
    const email = (document.getElementById('email') as HTMLInputElement).value;
    const password = (document.getElementById('password') as HTMLInputElement).value;
    const confirmPassword = (document.getElementById('confirmPassword') as HTMLInputElement).value;

    // Validar campos
    if (!this.validateForm(name, email, password, confirmPassword)) {
      return;
    }

    try {
      this.showLoading(true);
      this.hideAlerts();

      // Intentar registrar usuario
      const user = await AuthService.register(name, email, password);
      
      // Mostrar mensaje de éxito
      this.showSuccess('¡Cuenta creada exitosamente! Redirigiendo...');
      
      // Redirigir después de un breve delay
      setTimeout(() => {
        AuthService.redirectByRole();
      }, 2000);
      
    } catch (error: any) {
      console.error('Error en registro:', error);
      this.showError(this.getErrorMessage(error));
    } finally {
      this.showLoading(false);
    }
  }

  private validateForm(name: string, email: string, password: string, confirmPassword: string): boolean {
    let isValid = true;

    // Validar nombre
    const nameError = document.getElementById('nameError') as HTMLElement;
    const nameInput = document.getElementById('name') as HTMLInputElement;
    
    if (!name || name.trim().length < 2) {
      nameInput.classList.add('is-invalid');
      nameError.textContent = 'El nombre debe tener al menos 2 caracteres';
      isValid = false;
    } else {
      nameInput.classList.remove('is-invalid');
      nameError.textContent = '';
    }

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

    // Validar confirmación de contraseña
    const confirmPasswordError = document.getElementById('confirmPasswordError') as HTMLElement;
    const confirmPasswordInput = document.getElementById('confirmPassword') as HTMLInputElement;
    
    if (!confirmPassword || password !== confirmPassword) {
      confirmPasswordInput.classList.add('is-invalid');
      confirmPasswordError.textContent = 'Las contraseñas no coinciden';
      isValid = false;
    } else {
      confirmPasswordInput.classList.remove('is-invalid');
      confirmPasswordError.textContent = '';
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

  private showSuccess(message: string): void {
    this.successAlert.textContent = message;
    this.successAlert.classList.remove('d-none');
  }

  private hideAlerts(): void {
    this.errorAlert.classList.add('d-none');
    this.successAlert.classList.add('d-none');
  }

  private getErrorMessage(error: any): string {
    if (error.response?.status === 409) {
      return 'Ya existe una cuenta con este email. Intenta con otro email.';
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
  new RegisterPage();
});
