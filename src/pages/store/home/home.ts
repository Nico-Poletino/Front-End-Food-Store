import { AuthService } from '../../../utils/auth';
import { NavigationService } from '../../../utils/navigate';
import { CartService } from '../../../utils/cart';
import { productsAPI, categoriesAPI } from '../../../utils/api';
import { IProduct, IProductFilters } from '../../../types/IProduct';
import { ICategoria } from '../../../types/ICategoria';

class HomePage {
  private productsContainer: HTMLElement;
  private loading: HTMLElement;
  private noProductsMessage: HTMLElement;
  private categoryFilter: HTMLSelectElement;
  private searchInput: HTMLInputElement;
  private minPriceInput: HTMLInputElement;
  private maxPriceInput: HTMLInputElement;
  private filterBtn: HTMLButtonElement;
  private clearFiltersBtn: HTMLButtonElement;
  private logoutBtn: HTMLButtonElement;
  private cartCount: HTMLElement;
  private sortSelect: HTMLSelectElement;
  private productCount: HTMLElement;

  private products: IProduct[] = [];
  private categories: ICategoria[] = [];

  constructor() {
    this.productsContainer = document.getElementById('productsContainer') as HTMLElement;
    this.loading = document.getElementById('loading') as HTMLElement;
    this.noProductsMessage = document.getElementById('noProductsMessage') as HTMLElement;
    this.categoryFilter = document.getElementById('categoryFilter') as HTMLSelectElement;
    this.searchInput = document.getElementById('searchInput') as HTMLInputElement;
    this.minPriceInput = document.getElementById('minPrice') as HTMLInputElement;
    this.maxPriceInput = document.getElementById('maxPrice') as HTMLInputElement;
    this.filterBtn = document.getElementById('filterBtn') as HTMLButtonElement;
    this.clearFiltersBtn = document.getElementById('clearFiltersBtn') as HTMLButtonElement;
    this.logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement;
    this.cartCount = document.getElementById('cartCount') as HTMLElement;
    this.sortSelect = document.getElementById('sortSelect') as HTMLSelectElement;
    this.productCount = document.getElementById('productCount') as HTMLElement;

    this.init();
  }

  private async init(): Promise<void> {
    // Verificar autenticación
    if (!NavigationService.checkPageAccess('cliente')) {
      return;
    }

    this.setupEventListeners();
    await this.loadData();
    this.updateCartCount();
  }

  private setupEventListeners(): void {
    this.filterBtn.addEventListener('click', () => this.applyFilters());
    this.clearFiltersBtn.addEventListener('click', () => this.clearFilters());
    this.searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.applyFilters();
    });
    this.sortSelect.addEventListener('change', () => this.renderProducts());
    this.logoutBtn.addEventListener('click', () => this.logout());
  }

  private async loadData(): Promise<void> {
    try {
      this.showLoading(true);
      
      // Cargar categorías y productos en paralelo
      const [categoriesData, productsData] = await Promise.all([
        categoriesAPI.getAll(),
        productsAPI.getAll({ activo: true })
      ]);

      this.categories = categoriesData;
      this.products = productsData;

      this.populateCategories();
      this.renderProducts();
      
    } catch (error) {
      console.error('Error cargando datos:', error);
      this.showError('Error cargando los datos. Intenta recargar la página.');
    } finally {
      this.showLoading(false);
    }
  }

  private populateCategories(): void {
    this.categoryFilter.innerHTML = '<option value="">Todas las categorías</option>';
    
    this.categories.forEach(category => {
      if (category.activa) {
        const option = document.createElement('option');
        option.value = category.id.toString();
        option.textContent = category.nombre;
        this.categoryFilter.appendChild(option);
      }
    });
  }

  // Sidebar eliminado: filtros permanecen arriba en un card full-width

  private async applyFilters(): Promise<void> {
    try {
      this.showLoading(true);

      const filters: IProductFilters = {
        activo: true,
        search: this.searchInput.value.trim() || undefined,
        categoriaId: this.categoryFilter.value ? parseInt(this.categoryFilter.value) : undefined,
        minPrice: this.minPriceInput.value ? parseFloat(this.minPriceInput.value) : undefined,
        maxPrice: this.maxPriceInput.value ? parseFloat(this.maxPriceInput.value) : undefined
      };

      this.products = await productsAPI.getAll(filters);
      this.renderProducts();
      
    } catch (error) {
      console.error('Error aplicando filtros:', error);
      this.showError('Error aplicando filtros. Intenta nuevamente.');
    } finally {
      this.showLoading(false);
    }
  }

  private clearFilters(): void {
    this.searchInput.value = '';
    this.categoryFilter.value = '';
    this.minPriceInput.value = '';
    this.maxPriceInput.value = '';
    this.applyFilters();
  }

  private renderProducts(): void {
    const sorted = this.getSortedProducts([...this.products]);
    if (sorted.length === 0) {
      this.productsContainer.innerHTML = '';
      this.noProductsMessage.classList.remove('d-none');
      if (this.productCount) this.productCount.textContent = '0';
      return;
    }

    this.noProductsMessage.classList.add('d-none');
    this.productsContainer.innerHTML = sorted.map(product => this.createProductCard(product)).join('');
    if (this.productCount) this.productCount.textContent = String(sorted.length);
    
    // Agregar event listeners a los botones de agregar al carrito
    this.productsContainer.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = parseInt((e.target as HTMLElement).dataset.productId!);
        this.addToCart(productId);
      });
    });
  }

  private getSortedProducts(list: IProduct[]): IProduct[] {
    const sort = this.sortSelect?.value || 'az';
    switch (sort) {
      case 'az':
        return list.sort((a, b) => a.nombre.localeCompare(b.nombre));
      case 'za':
        return list.sort((a, b) => b.nombre.localeCompare(a.nombre));
      case 'priceAsc':
        return list.sort((a, b) => a.precio - b.precio);
      case 'priceDesc':
        return list.sort((a, b) => b.precio - a.precio);
      default:
        return list;
    }
  }

  private createProductCard(product: IProduct): string {
    const PLACEHOLDER = 'https://via.placeholder.com/600x400?text=Food+Item';
    return `
      <div class="product-card">
        <img src="${product.imagen || PLACEHOLDER}" 
             alt="${product.nombre}" 
             class="product-image">
        <div class="product-info">
          <h3 class="product-title">${product.nombre}</h3>
          <p class="product-description">${product.descripcion}</p>
          <div class="product-price">$${product.precio.toFixed(2)}</div>
          <div class="mt-1">
            <span class="status-badge ${product.activo ? 'status-confirmado' : 'status-cancelado'}">
              ${product.activo ? 'Disponible' : 'No disponible'}
            </span>
          </div>
          <div class="product-actions">
            <button class="btn btn-primary add-to-cart-btn" data-product-id="${product.id}">
              Agregar al Carrito
            </button>
            <a href="../productDetail/productDetail.html?id=${product.id}" 
               class="btn btn-secondary">
              Ver Detalle
            </a>
          </div>
        </div>
      </div>
    `;
  }

  private addToCart(productId: number): void {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    CartService.addItem(product, 1);
    this.updateCartCount();
    this.showSuccess(`${product.nombre} agregado al carrito`);
  }

  private updateCartCount(): void {
    this.cartCount.textContent = CartService.getTotalItems().toString();
  }

  private showLoading(show: boolean): void {
    this.loading.style.display = show ? 'flex' : 'none';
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

  private showSuccess(message: string): void {
    // Crear alerta temporal
    const alert = document.createElement('div');
    alert.className = 'alert alert-success';
    alert.textContent = message;
    alert.style.position = 'fixed';
    alert.style.top = '20px';
    alert.style.right = '20px';
    alert.style.zIndex = '1000';
    
    document.body.appendChild(alert);
    
    setTimeout(() => {
      alert.remove();
    }, 3000);
  }

  private logout(): void {
    AuthService.logout();
    NavigationService.goToLogin();
  }
}

// Inicializar la página cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  new HomePage();
});
