// Autenticación con localStorage y redirección por rol

import { IUser } from '../types/IUser';
import { authAPI } from './api';

export class AuthService {
  private static readonly USER_KEY = 'user';

  // Verificar si hay una sesión activa
  static isAuthenticated(): boolean {
    const user = localStorage.getItem(this.USER_KEY);
    return user !== null;
  }

  // Obtener usuario actual
  static getCurrentUser(): IUser | null {
    const user = localStorage.getItem(this.USER_KEY);
    if (!user) return null;
    
    try {
      return JSON.parse(user);
    } catch (error) {
      console.error('Error parsing user data:', error);
      this.logout();
      return null;
    }
  }

  // Guardar usuario en localStorage
  static saveUser(user: IUser): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  // Iniciar sesión
  static async login(email: string, password: string): Promise<IUser> {
    try {
      const user = await authAPI.login({ email, password });
      this.saveUser(user);
      return user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Registrarse
  static async register(name: string, email: string, password: string): Promise<IUser> {
    try {
      const user = await authAPI.register({ name, email, password });
      this.saveUser(user);
      return user;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  }

  // Cerrar sesión
  static logout(): void {
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem('cart');
  }

  // Verificar si el usuario es administrador
  static isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'admin';
  }

  // Verificar si el usuario es cliente
  static isClient(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'cliente';
  }

  // Obtener ID del usuario actual
  static getCurrentUserId(): number | null {
    const user = this.getCurrentUser();
    return user?.id || null;
  }

  // Verificar permisos de página
  static canAccessPage(requiredRole?: 'admin' | 'cliente'): boolean {
    if (!this.isAuthenticated()) return false;
    
    if (!requiredRole) return true;
    
    const user = this.getCurrentUser();
    return user?.role === requiredRole;
  }

  // Redirigir según el rol
  static redirectByRole(): void {
    const user = this.getCurrentUser();
    if (!user) {
      window.location.href = '/src/pages/auth/login/login.html';
      return;
    }

    if (user.role === 'admin') {
      window.location.href = '/src/pages/admin/adminHome/adminHome.html';
    } else {
      window.location.href = '/src/pages/store/home/home.html';
    }
  }
}
