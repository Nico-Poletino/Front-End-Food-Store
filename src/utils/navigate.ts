// Navegación centralizada y validación de acceso

import { AuthService } from './auth';

export class NavigationService {
  // Navegar a una página específica
  static navigateTo(path: string): void {
    window.location.href = path;
  }

  // Navegar a login
  static goToLogin(): void {
    this.navigateTo('/src/pages/auth/login/login.html');
  }

  // Navegar a registro
  static goToRegister(): void {
    this.navigateTo('/src/pages/auth/register/register.html');
  }

  // Navegar según el rol del usuario
  static navigateByRole(): void {
    if (!AuthService.isAuthenticated()) {
      this.goToLogin();
      return;
    }

    const user = AuthService.getCurrentUser();
    if (user?.role === 'admin') {
      this.goToAdminHome();
    } else {
      this.goToStoreHome();
    }
  }

  // Navegar a home del cliente
  static goToStoreHome(): void {
    this.navigateTo('/src/pages/store/home/home.html');
  }

  // Navegar a home del administrador
  static goToAdminHome(): void {
    this.navigateTo('/src/pages/admin/adminHome/adminHome.html');
  }

  // Navegar a detalle de producto
  static goToProductDetail(productId: number): void {
    this.navigateTo(`/src/pages/store/productDetail/productDetail.html?id=${productId}`);
  }

  // Navegar a carrito
  static goToCart(): void {
    this.navigateTo('/src/pages/store/cart/cart.html');
  }

  // Navegar a pedidos del cliente
  static goToClientOrders(): void {
    this.navigateTo('/src/pages/client/orders/orders.html');
  }

  // Navegar a gestión de categorías
  static goToCategories(): void {
    this.navigateTo('/src/pages/admin/categories/categories.html');
  }

  // Navegar a gestión de productos
  static goToProducts(): void {
    this.navigateTo('/src/pages/admin/products/products.html');
  }

  // Navegar a gestión de pedidos
  static goToOrders(): void {
    this.navigateTo('/src/pages/admin/orders/orders.html');
  }

  // Verificar acceso a página protegida
  static checkPageAccess(requiredRole?: 'admin' | 'cliente'): boolean {
    if (!AuthService.isAuthenticated()) {
      this.goToLogin();
      return false;
    }

    if (requiredRole && !AuthService.canAccessPage(requiredRole)) {
      this.navigateByRole();
      return false;
    }

    return true;
  }

  // Obtener parámetros de URL
  static getUrlParams(): URLSearchParams {
    return new URLSearchParams(window.location.search);
  }

  // Obtener parámetro específico de URL
  static getUrlParam(name: string): string | null {
    return this.getUrlParams().get(name);
  }

  // Volver atrás
  static goBack(): void {
    window.history.back();
  }

  // Recargar página actual
  static reload(): void {
    window.location.reload();
  }
}
