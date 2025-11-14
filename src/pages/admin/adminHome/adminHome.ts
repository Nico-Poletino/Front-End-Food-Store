import { AuthService } from '../../../utils/auth';
import { NavigationService } from '../../../utils/navigate';
import { productsAPI, categoriesAPI, ordersAPI } from '../../../utils/api';

class AdminHomePage {
  private totalProducts: HTMLElement;
  private totalCategories: HTMLElement;
  private totalOrders: HTMLElement;
  private totalRevenue: HTMLElement;
  private logoutBtn: HTMLButtonElement;

  constructor() {
    this.totalProducts = document.getElementById('totalProducts') as HTMLElement;
    this.totalCategories = document.getElementById('totalCategories') as HTMLElement;
    this.totalOrders = document.getElementById('totalOrders') as HTMLElement;
    this.totalRevenue = document.getElementById('totalRevenue') as HTMLElement;
    this.logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement;

    this.init();
  }

  private async init(): Promise<void> {
    // Verificar autenticación
    if (!NavigationService.checkPageAccess('admin')) {
      return;
    }

    this.setupEventListeners();
    await this.loadStatistics();
  }

  private setupEventListeners(): void {
    this.logoutBtn.addEventListener('click', () => this.logout());
  }

  private async loadStatistics(): Promise<void> {
    try {
      // Cargar estadísticas en paralelo
      const [products, categories, orders] = await Promise.all([
        productsAPI.getAll(),
        categoriesAPI.getAll(),
        ordersAPI.getAll()
      ]);

      // Actualizar contadores
      this.totalProducts.textContent = products.length.toString();
      this.totalCategories.textContent = categories.length.toString();
      this.totalOrders.textContent = orders.length.toString();

      // Calcular ingresos totales
      const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
      this.totalRevenue.textContent = `$${totalRevenue.toFixed(2)}`;

    } catch (error) {
      console.error('Error cargando estadísticas:', error);
      this.showError('Error cargando las estadísticas del dashboard.');
    }
  }

  private showError(message: string): void {
    // Crear alerta temporal
    const alert = document.createElement('div');
    alert.className = 'alert alert-danger';
    alert.textContent = message;
    alert.style.position = 'fixed';
    alert.style.top = '20px';
    alert.style.right = '20px';
    alert.style.zIndex = '1000';
    
    document.body.appendChild(alert);
    
    setTimeout(() => {
      alert.remove();
    }, 5000);
  }

  private logout(): void {
    AuthService.logout();
    NavigationService.goToLogin();
  }
}

// Inicializar la página cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  new AdminHomePage();
});
