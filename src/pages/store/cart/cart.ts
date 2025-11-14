import { AuthService } from '../../../utils/auth';
import { NavigationService } from '../../../utils/navigate';
import { CartService } from '../../../utils/cart';
import { ordersAPI } from '../../../utils/api';
import { ICartItem } from '../../../types/ICart';

class CartPage {
  private emptyCart: HTMLElement;
  private cartContent: HTMLElement;
  private cartItems: HTMLElement;
  private subtotal: HTMLElement;
  private shipping: HTMLElement;
  private total: HTMLElement;
  private checkoutBtn: HTMLButtonElement;
  private clearCartBtn: HTMLButtonElement;
  private logoutBtn: HTMLButtonElement;
  private cartCount: HTMLElement;

  // Modal elements
  private checkoutModal: HTMLElement;
  private closeCheckoutModal: HTMLElement;
  private cancelCheckoutBtn: HTMLButtonElement;
  private checkoutForm: HTMLFormElement;
  private nombreInput: HTMLInputElement;
  private emailInput: HTMLInputElement;
  private telefonoInput: HTMLInputElement;
  private direccionInput: HTMLInputElement;
  private metodoPagoSelect: HTMLSelectElement;
  private notasInput: HTMLTextAreaElement;

  constructor() {
    this.emptyCart = document.getElementById('emptyCart') as HTMLElement;
    this.cartContent = document.getElementById('cartContent') as HTMLElement;
    this.cartItems = document.getElementById('cartItems') as HTMLElement;
    this.subtotal = document.getElementById('subtotal') as HTMLElement;
    this.shipping = document.getElementById('shipping') as HTMLElement;
    this.total = document.getElementById('total') as HTMLElement;
    this.checkoutBtn = document.getElementById('checkoutBtn') as HTMLButtonElement;
    this.clearCartBtn = document.getElementById('clearCartBtn') as HTMLButtonElement;
    this.logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement;
    this.cartCount = document.getElementById('cartCount') as HTMLElement;

    // Modal elements
    this.checkoutModal = document.getElementById('checkoutModal') as HTMLElement;
    this.closeCheckoutModal = document.getElementById('closeCheckoutModal') as HTMLElement;
    this.cancelCheckoutBtn = document.getElementById('cancelCheckoutBtn') as HTMLButtonElement;
    this.checkoutForm = document.getElementById('checkoutForm') as HTMLFormElement;
    this.nombreInput = document.getElementById('nombre') as HTMLInputElement;
    this.emailInput = document.getElementById('email') as HTMLInputElement;
    this.telefonoInput = document.getElementById('telefono') as HTMLInputElement;
    this.direccionInput = document.getElementById('direccion') as HTMLInputElement;
    this.metodoPagoSelect = document.getElementById('metodoPago') as HTMLSelectElement;
    this.notasInput = document.getElementById('notas') as HTMLTextAreaElement;

    this.init();
  }

  private async init(): Promise<void> {
    // Verificar autenticación
    if (!NavigationService.checkPageAccess('cliente')) {
      return;
    }

    this.setupEventListeners();
    this.renderCart();
  }

  private setupEventListeners(): void {
    this.checkoutBtn.addEventListener('click', () => this.openCheckoutModal());
    this.clearCartBtn.addEventListener('click', () => this.clearCart());
    this.logoutBtn.addEventListener('click', () => this.logout());

    // Modal events
    this.closeCheckoutModal.addEventListener('click', () => this.closeCheckout());
    this.cancelCheckoutBtn.addEventListener('click', () => this.closeCheckout());
    this.checkoutModal.addEventListener('click', (e) => {
      if (e.target === this.checkoutModal) this.closeCheckout();
    });
    this.checkoutForm.addEventListener('submit', (e) => this.onSubmitCheckout(e));
  }

  private renderCart(): void {
    const cart = CartService.getCart();
    this.updateCartCount();

    if (cart.items.length === 0) {
      this.showEmptyCart();
      return;
    }

    this.showCartContent();
    this.renderCartItems(cart.items);
    this.updateTotals(cart);
  }

  private showEmptyCart(): void {
    this.emptyCart.classList.remove('d-none');
    this.cartContent.classList.add('d-none');
  }

  private showCartContent(): void {
    this.emptyCart.classList.add('d-none');
    this.cartContent.classList.remove('d-none');
  }

  private renderCartItems(items: ICartItem[]): void {
    this.cartItems.innerHTML = items.map(item => this.createCartItemHTML(item)).join('');

    // Agregar event listeners a los controles de cantidad
    this.cartItems.querySelectorAll('.quantity-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = parseInt((e.target as HTMLElement).dataset.productId!);
        const action = (e.target as HTMLElement).dataset.action!;
        this.updateItemQuantity(productId, action);
      });
    });

    // Agregar event listeners a los inputs de cantidad
    this.cartItems.querySelectorAll('.quantity-input').forEach(input => {
      input.addEventListener('change', (e) => {
        const productId = parseInt((e.target as HTMLElement).dataset.productId!);
        const quantity = parseInt((e.target as HTMLInputElement).value);
        this.setItemQuantity(productId, quantity);
      });
    });

    // Agregar event listeners a los botones de eliminar
    this.cartItems.querySelectorAll('.remove-item-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = parseInt((e.target as HTMLElement).dataset.productId!);
        this.removeItem(productId);
      });
    });
  }

  private createCartItemHTML(item: ICartItem): string {
    const PLACEHOLDER = 'https://via.placeholder.com/120x120?text=Food';
    return `
      <div class="cart-item">
        <img src="${item.imagen || PLACEHOLDER}" 
             alt="${item.nombre}" 
             class="cart-item-image"
        >
        <div class="cart-item-info">
          <h4 class="cart-item-title">${item.nombre}</h4>
          <p class="cart-item-price">$${item.precio.toFixed(2)} c/u</p>
          <div class="quantity-controls">
            <button class="quantity-btn" data-product-id="${item.productId}" data-action="decrease">-</button>
            <input type="number" class="quantity-input" value="${item.cantidad}" min="1" data-product-id="${item.productId}">
            <button class="quantity-btn" data-product-id="${item.productId}" data-action="increase">+</button>
          </div>
        </div>
        <div class="text-right">
          <div class="cart-item-price">$${item.subtotal.toFixed(2)}</div>
          <button class="btn btn-danger btn-sm remove-item-btn" data-product-id="${item.productId}">
            Eliminar
          </button>
        </div>
      </div>
    `;
  }

  private updateItemQuantity(productId: number, action: string): void {
    const currentQuantity = CartService.getItemQuantity(productId);
    let newQuantity = currentQuantity;

    if (action === 'increase') {
      newQuantity = currentQuantity + 1;
    } else if (action === 'decrease') {
      newQuantity = Math.max(1, currentQuantity - 1);
    }

    CartService.updateItem(productId, newQuantity);
    this.renderCart();
  }

  private setItemQuantity(productId: number, quantity: number): void {
    if (quantity < 1) {
      this.removeItem(productId);
      return;
    }

    CartService.updateItem(productId, quantity);
    this.renderCart();
  }

  private removeItem(productId: number): void {
    if (confirm('¿Estás seguro de que quieres eliminar este producto del carrito?')) {
      CartService.removeItem(productId);
      this.renderCart();
    }
  }

  private updateTotals(cart: any): void {
    const subtotal = cart.total;
    const shipping = subtotal > 0 ? 500 : 0; // Envío fijo $500 si hay items
    const total = subtotal + shipping;

    this.subtotal.textContent = `$${subtotal.toFixed(2)}`;
    this.shipping.textContent = shipping === 0 ? 'Gratis' : `$${shipping.toFixed(2)}`;
    this.total.textContent = `$${total.toFixed(2)}`;
  }

  private updateCartCount(): void {
    this.cartCount.textContent = CartService.getTotalItems().toString();
  }

  private openCheckoutModal(): void {
    const cart = CartService.getCart();
    if (cart.items.length === 0) {
      this.showError('Tu carrito está vacío');
      return;
    }
    this.checkoutModal.classList.remove('d-none');
  }

  private closeCheckout(): void {
    this.checkoutModal.classList.add('d-none');
    this.checkoutForm.reset();
    this.clearFormErrors();
  }

  private onSubmitCheckout(e: Event): void {
    e.preventDefault();
    const valid = this.validateCheckout();
    if (!valid) return;
    this.checkout();
  }

  private validateCheckout(): boolean {
    this.clearFormErrors();
    let ok = true;
    const nombre = this.nombreInput.value.trim();
    const email = this.emailInput.value.trim();
    const tel = this.telefonoInput.value.trim();
    const dir = this.direccionInput.value.trim();
    const mp = this.metodoPagoSelect.value;

    // Validar nombre
    if (nombre.length < 3) {
      ok = false;
      this.markError('nombre', 'El nombre es obligatorio');
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      ok = false;
      this.markError('email', 'Ingresa un correo electrónico válido');
    }

    // Validar teléfono
    if (tel.length < 6) {
      ok = false;
      this.markError('telefono', 'Ingresa un teléfono válido');
    }

    // Validar dirección
    if (dir.length < 5) {
      ok = false;
      this.markError('direccion', 'La dirección es obligatoria');
    }

    // Validar método de pago
    if (!mp) {
      ok = false;
      this.markError('metodoPago', 'Selecciona un método de pago');
    }

    return ok;
  }

  private markError(fieldBaseId: string, msg: string): void {
    const input = document.getElementById(fieldBaseId) as HTMLElement;
    const error = document.getElementById(fieldBaseId + 'Error') as HTMLElement;
    if (input) input.classList.add('is-invalid');
    if (error) error.textContent = msg;
  }

  private clearFormErrors(): void {
    this.checkoutForm.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    ['telefonoError','direccionError','metodoPagoError'].forEach(id => {
      const e = document.getElementById(id);
      if (e) e.textContent = '';
    });
  }

  private async checkout(): Promise<void> {
    try {
      const cart = CartService.getCart();
      
      const orderData = {
        items: cart.items.map(item => ({
          productId: item.productId,
          nombre: item.nombre,
          cantidad: item.cantidad,
          precio: item.precio,
          subtotal: item.precio * item.cantidad
        })),
        nombreCliente: this.nombreInput.value.trim(),
        emailCliente: this.emailInput.value.trim(),
        direccionEntrega: this.direccionInput.value.trim(),
        telefono: this.telefonoInput.value.trim(),
        metodoPago: this.metodoPagoSelect.value,
        observaciones: this.notasInput.value.trim()
      };

      await ordersAPI.create(orderData);

      CartService.clearCart();
      this.closeCheckout();
      this.showSuccess('¡Pedido realizado exitosamente!');
      setTimeout(() => {
        NavigationService.goToClientOrders();
      }, 1500);

    } catch (error: any) {
      console.error('Error en checkout:', error);
      this.showError(this.getErrorMessage(error));
    }
  }

  private clearCart(): void {
    if (confirm('¿Vaciar todo el carrito?')) {
      CartService.clearCart();
      this.renderCart();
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
    }, 5000);
  }

  private getErrorMessage(error: any): string {
    if (error.response?.status === 400) {
      return 'Datos del pedido inválidos. Verifica tu carrito.';
    } else if (error.response?.status >= 500) {
      return 'Error del servidor. Intenta nuevamente más tarde.';
    } else if (error.message?.includes('Network Error')) {
      return 'Error de conexión. Verifica tu conexión a internet.';
    } else {
      return 'Error inesperado. Intenta nuevamente.';
    }
  }

  private logout(): void {
    AuthService.logout();
    NavigationService.goToLogin();
  }
}

// Inicializar la página cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  new CartPage();
});
