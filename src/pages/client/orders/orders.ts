import { AuthService } from '../../../utils/auth';
import { NavigationService } from '../../../utils/navigate';
import { CartService } from '../../../utils/cart';
import { ordersAPI } from '../../../utils/api';
import { IOrder, OrderStatus } from '../../../types/IOrders';

class OrdersPage {
  private ordersContainer: HTMLElement;
  private loading: HTMLElement;
  private noOrdersMessage: HTMLElement;
  private statusFilter: HTMLSelectElement;
  private dateFilter: HTMLInputElement;
  private logoutBtn: HTMLButtonElement;
  private cartCount: HTMLElement;

  private orders: IOrder[] = [];
  private filteredOrders: IOrder[] = [];

  constructor() {
    this.ordersContainer = document.getElementById('ordersContainer') as HTMLElement;
    this.loading = document.getElementById('loading') as HTMLElement;
    this.noOrdersMessage = document.getElementById('noOrdersMessage') as HTMLElement;
    this.statusFilter = document.getElementById('statusFilter') as HTMLSelectElement;
    this.dateFilter = document.getElementById('dateFilter') as HTMLInputElement;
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
    await this.loadOrders();
    this.updateCartCount();
  }

  private setupEventListeners(): void {
    this.statusFilter.addEventListener('change', () => this.applyFilters());
    this.dateFilter.addEventListener('change', () => this.applyFilters());
    this.logoutBtn.addEventListener('click', () => this.logout());
  }

  private async loadOrders(): Promise<void> {
    try {
      this.showLoading(true);

      const userId = AuthService.getCurrentUserId();
      if (!userId) {
        throw new Error('Usuario no autenticado');
      }

      this.orders = await ordersAPI.getByClient(userId);
      this.filteredOrders = [...this.orders];
      this.renderOrders();
      
    } catch (error) {
      console.error('Error cargando pedidos:', error);
      this.showError('Error cargando los pedidos. Intenta recargar la página.');
    } finally {
      this.showLoading(false);
    }
  }

  private applyFilters(): void {
    const statusFilter = this.statusFilter.value;
    const dateFilter = this.dateFilter.value;

    this.filteredOrders = this.orders.filter(order => {
      const statusMatch = !statusFilter || order.estado === statusFilter;
      const dateMatch = !dateFilter || order.fechaCreacion.startsWith(dateFilter);
      return statusMatch && dateMatch;
    });

    this.renderOrders();
  }

  private renderOrders(): void {
    if (this.filteredOrders.length === 0) {
      this.ordersContainer.innerHTML = '';
      this.noOrdersMessage.classList.remove('d-none');
      return;
    }

    this.noOrdersMessage.classList.add('d-none');
    this.ordersContainer.innerHTML = this.filteredOrders.map(order => this.createOrderCard(order)).join('');

    // Agregar event listeners a los botones de ver detalle
    this.ordersContainer.querySelectorAll('.view-detail-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const orderId = parseInt((e.target as HTMLElement).dataset.orderId!);
        this.viewOrderDetail(orderId);
      });
    });
  }

  private createOrderCard(order: IOrder): string {
    const statusClass = this.getStatusClass(order.estado);
    const statusText = this.getStatusText(order.estado);
    const orderDate = new Date(order.fechaCreacion).toLocaleDateString('es-ES');
    const orderTime = new Date(order.fechaCreacion).toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    return `
      <div class="card mb-3">
        <div class="card-body">
          <div class="grid grid-2">
            <div>
              <h3>Pedido #${order.id}</h3>
              <p><strong>Fecha:</strong> ${orderDate} a las ${orderTime}</p>
              <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
              <p><strong>Items:</strong> ${order.items.length} producto(s)</p>
            </div>
            <div class="text-right">
              <span class="status-badge ${statusClass}">${statusText}</span>
              <div class="mt-3">
                <button class="btn btn-primary view-detail-btn" data-order-id="${order.id}">
                  Ver Detalle
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private getStatusClass(status: OrderStatus): string {
    const statusClasses = {
      'pendiente': 'status-pendiente',
      'confirmado': 'status-confirmado',
      'preparando': 'status-preparando',
      'enviado': 'status-enviado',
      'entregado': 'status-entregado',
      'cancelado': 'status-cancelado'
    };
    return statusClasses[status] || 'status-pendiente';
  }

  private getStatusText(status: OrderStatus): string {
    const statusTexts = {
      'pendiente': 'Pendiente',
      'confirmado': 'Confirmado',
      'preparando': 'Preparando',
      'enviado': 'Enviado',
      'entregado': 'Entregado',
      'cancelado': 'Cancelado'
    };
    return statusTexts[status] || 'Desconocido';
  }

  private viewOrderDetail(orderId: number): void {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;

    // Crear modal con detalles del pedido
    const modal = this.createOrderDetailModal(order);
    document.body.appendChild(modal);
    
    // Mostrar modal
    modal.style.display = 'flex';
    
    // Agregar event listener para cerrar modal
    modal.querySelector('.close-modal')?.addEventListener('click', () => {
      modal.remove();
    });
    
    // Cerrar modal al hacer clic fuera de él
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  private createOrderDetailModal(order: IOrder): HTMLElement {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0,0,0,0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    `;

    const modalContent = document.createElement('div');
    modalContent.className = 'card';
    modalContent.style.cssText = `
      max-width: 600px;
      max-height: 80vh;
      overflow-y: auto;
      margin: 20px;
    `;

    const statusClass = this.getStatusClass(order.estado);
    const statusText = this.getStatusText(order.estado);
    const orderDate = new Date(order.fechaCreacion).toLocaleDateString('es-ES');
    const orderTime = new Date(order.fechaCreacion).toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    modalContent.innerHTML = `
      <div class="card-header">
        <h2>Detalle del Pedido #${order.id}</h2>
        <button class="close-modal" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: white;">&times;</button>
      </div>
      <div class="card-body">
        <div class="mb-3">
          <p><strong>Estado:</strong> <span class="status-badge ${statusClass}">${statusText}</span></p>
          <p><strong>Fecha:</strong> ${orderDate} a las ${orderTime}</p>
          <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
        </div>

        <h4>Productos:</h4>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio Unit.</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.nombre}</td>
                  <td>${item.cantidad}</td>
                  <td>$${item.precio.toFixed(2)}</td>
                  <td>$${item.subtotal.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${order.direccionEntrega ? `
          <div class="mt-3">
            <h4>Dirección de Entrega:</h4>
            <p>${order.direccionEntrega}</p>
          </div>
        ` : ''}

        ${order.telefono ? `
          <div class="mt-3">
            <h4>Teléfono:</h4>
            <p>${order.telefono}</p>
          </div>
        ` : ''}

        ${order.observaciones ? `
          <div class="mt-3">
            <h4>Observaciones:</h4>
            <p>${order.observaciones}</p>
          </div>
        ` : ''}
      </div>
    `;

    modal.appendChild(modalContent);
    return modal;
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

  private logout(): void {
    AuthService.logout();
    NavigationService.goToLogin();
  }
}

// Inicializar la página cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  new OrdersPage();
});
