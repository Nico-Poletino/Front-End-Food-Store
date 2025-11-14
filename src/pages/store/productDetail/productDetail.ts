import { AuthService } from '../../../utils/auth';
import { NavigationService } from '../../../utils/navigate';
import { CartService } from '../../../utils/cart';
import { productsAPI } from '../../../utils/api';
import { IProduct } from '../../../types/IProduct';

class ProductDetailPage {
  private productContainer: HTMLElement;
  private loading: HTMLElement;
  private errorMessage: HTMLElement;
  private productImage: HTMLImageElement;
  private productName: HTMLElement;
  private productDescription: HTMLElement;
  private productPrice: HTMLElement;
  private productCategory: HTMLElement;
  private productStock: HTMLElement;
  private quantityInput: HTMLInputElement;
  private decreaseBtn: HTMLButtonElement;
  private increaseBtn: HTMLButtonElement;
  private addToCartBtn: HTMLButtonElement;
  private logoutBtn: HTMLButtonElement;
  private cartCount: HTMLElement;

  private product: IProduct | null = null;
  private currentQuantity: number = 1;

  constructor() {
    this.productContainer = document.getElementById('productContainer') as HTMLElement;
    this.loading = document.getElementById('loading') as HTMLElement;
    this.errorMessage = document.getElementById('errorMessage') as HTMLElement;
    this.productImage = document.getElementById('productImage') as HTMLImageElement;
    this.productName = document.getElementById('productName') as HTMLElement;
    this.productDescription = document.getElementById('productDescription') as HTMLElement;
    this.productPrice = document.getElementById('productPrice') as HTMLElement;
    this.productCategory = document.getElementById('productCategory') as HTMLElement;
    this.productStock = document.getElementById('productStock') as HTMLElement;
    this.quantityInput = document.getElementById('quantity') as HTMLInputElement;
    this.decreaseBtn = document.getElementById('decreaseBtn') as HTMLButtonElement;
    this.increaseBtn = document.getElementById('increaseBtn') as HTMLButtonElement;
    this.addToCartBtn = document.getElementById('addToCartBtn') as HTMLButtonElement;
    this.logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement;
    this.cartCount = document.getElementById('cartCount') as HTMLElement;

    this.init();
  }

  private async init(): Promise<void> {
    // Verificar autenticación
    if (!NavigationService.checkPageAccess('cliente')) {
      return;
    }

    this.setupEventListeners();
    await this.loadProduct();
    this.updateCartCount();
  }

  private setupEventListeners(): void {
    this.decreaseBtn.addEventListener('click', () => this.decreaseQuantity());
    this.increaseBtn.addEventListener('click', () => this.increaseQuantity());
    this.quantityInput.addEventListener('change', () => this.updateQuantity());
    this.addToCartBtn.addEventListener('click', () => this.addToCart());
    this.logoutBtn.addEventListener('click', () => this.logout());
  }

  private async loadProduct(): Promise<void> {
    try {
      this.showLoading(true);
      this.hideError();

      const productId = NavigationService.getUrlParam('id');
      if (!productId) {
        throw new Error('ID de producto no proporcionado');
      }

      this.product = await productsAPI.getById(parseInt(productId));
      
      if (!this.product.activo) {
        throw new Error('Este producto no está disponible');
      }

      this.renderProduct();
      
    } catch (error: any) {
      console.error('Error cargando producto:', error);
      this.showError(this.getErrorMessage(error));
    } finally {
      this.showLoading(false);
    }
  }

  private renderProduct(): void {
    if (!this.product) return;
    const PLACEHOLDER = 'https://via.placeholder.com/800x500?text=Food+Item';
    this.productImage.src = this.product.imagen || PLACEHOLDER;
    this.productImage.alt = this.product.nombre;

    this.productName.textContent = this.product.nombre;
    this.productDescription.textContent = this.product.descripcion;
    this.productPrice.textContent = `$${this.product.precio.toFixed(2)}`;
    
    this.productCategory.innerHTML = `
      <strong>Categoría:</strong> ${this.product.categoria?.nombre || 'Sin categoría'}
    `;
    
    this.productStock.innerHTML = `
      <strong>Stock disponible:</strong> ${this.product.stock} unidades
    `;

    // Actualizar cantidad máxima
    this.quantityInput.max = this.product.stock.toString();
    this.currentQuantity = Math.min(this.currentQuantity, this.product.stock);
    this.quantityInput.value = this.currentQuantity.toString();

    this.updateQuantityControls();
    this.productContainer.classList.remove('d-none');
  }

  private decreaseQuantity(): void {
    if (this.currentQuantity > 1) {
      this.currentQuantity--;
      this.quantityInput.value = this.currentQuantity.toString();
      this.updateQuantityControls();
    }
  }

  private increaseQuantity(): void {
    if (this.product && this.currentQuantity < this.product.stock) {
      this.currentQuantity++;
      this.quantityInput.value = this.currentQuantity.toString();
      this.updateQuantityControls();
    }
  }

  private updateQuantity(): void {
    const value = parseInt(this.quantityInput.value);
    if (this.product && value >= 1 && value <= this.product.stock) {
      this.currentQuantity = value;
    } else {
      this.quantityInput.value = this.currentQuantity.toString();
    }
    this.updateQuantityControls();
  }

  private updateQuantityControls(): void {
    this.decreaseBtn.disabled = this.currentQuantity <= 1;
    this.increaseBtn.disabled = !this.product || this.currentQuantity >= this.product.stock;
  }

  private addToCart(): void {
    if (!this.product) return;

    CartService.addItem(this.product, this.currentQuantity);
    this.updateCartCount();
    this.showSuccess(`${this.product.nombre} agregado al carrito (${this.currentQuantity} unidades)`);
  }

  private updateCartCount(): void {
    this.cartCount.textContent = CartService.getTotalItems().toString();
  }

  private showLoading(show: boolean): void {
    this.loading.style.display = show ? 'flex' : 'none';
  }

  private showError(message: string): void {
    this.errorMessage.textContent = message;
    this.errorMessage.classList.remove('d-none');
  }

  private hideError(): void {
    this.errorMessage.classList.add('d-none');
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

  private getErrorMessage(error: any): string {
    if (error.response?.status === 404) {
      return 'Producto no encontrado.';
    } else if (error.response?.status >= 500) {
      return 'Error del servidor. Intenta nuevamente más tarde.';
    } else if (error.message?.includes('Network Error')) {
      return 'Error de conexión. Verifica tu conexión a internet.';
    } else {
      return error.message || 'Error inesperado. Intenta nuevamente.';
    }
  }

  private logout(): void {
    AuthService.logout();
    NavigationService.goToLogin();
  }
}

// Inicializar la página cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  new ProductDetailPage();
});
