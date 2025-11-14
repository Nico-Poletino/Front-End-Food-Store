import { AuthService } from '../../../utils/auth';
import { NavigationService } from '../../../utils/navigate';
import { ordersAPI } from '../../../utils/api';
import { IOrder, OrderStatus, IOrderFilters } from '../../../types/IOrders';

class AdminOrdersPage {
  private loading: HTMLElement;
  private ordersContainer: HTMLElement;
  private noOrdersMessage: HTMLElement;
  private statusFilter: HTMLSelectElement;
  private dateFromFilter: HTMLInputElement;
  private dateToFilter: HTMLInputElement;
  private orderModal: HTMLElement;
  private modalTitle: HTMLElement;
  private closeModal: HTMLElement;
  private orderDetails: HTMLElement;
  private logoutBtn: HTMLButtonElement;

  private orders: IOrder[] = [];
  private filteredOrders: IOrder[] = [];

  constructor() {
    this.loading = document.getElementById('loading') as HTMLElement;
    this.ordersContainer = document.getElementById('ordersContainer') as HTMLElement;
    this.noOrdersMessage = document.getElementById('noOrdersMessage') as HTMLElement;
    this.statusFilter = document.getElementById('statusFilter') as HTMLSelectElement;
    this.dateFromFilter = document.getElementById('dateFromFilter') as HTMLInputElement;
    this.dateToFilter = document.getElementById('dateToFilter') as HTMLInputElement;
    this.orderModal = document.getElementById('orderModal') as HTMLElement;
    this.modalTitle = document.getElementById('modalTitle') as HTMLElement;
    this.closeModal = document.getElementById('closeModal') as HTMLElement;
    this.orderDetails = document.getElementById('orderDetails') as HTMLElement;
    this.logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement;

    this.init();
  }

  private async init(): Promise<void> {
    // Verificar autenticación
    if (!NavigationService.checkPageAccess('admin')) {
      return;
    }

    this.setupEventListeners();
    await this.loadOrders();
  }

  private setupEventListeners(): void {
    this.statusFilter.addEventListener('change', () => this.applyFilters());
    this.dateFromFilter.addEventListener('change', () => this.applyFilters());
    this.dateToFilter.addEventListener('change', () => this.applyFilters());
    this.closeModal.addEventListener('click', () => this.closeModalHandler());
    this.logoutBtn.addEventListener('click', () => this.logout());

    // Cerrar modal al hacer clic fuera de él
    this.orderModal.addEventListener('click', (e) => {
      if (e.target === this.orderModal) {
        this.closeModalHandler();
      }
    });

    // Delegación de eventos para los botones dinámicos
    this.ordersContainer.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      
      // Manejar clic en botón de eliminar
      const deleteBtn = target.closest('.delete-order-btn') as HTMLElement;
      if (deleteBtn) {
        const orderId = parseInt(deleteBtn.dataset.orderId || '0');
        if (orderId) {
          this.deleteOrder(orderId);
        }
      }
    });
  }

  private async loadOrders(): Promise<void> {
    try {
      this.showLoading(true);
      this.orders = await ordersAPI.getAll();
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
    const dateFrom = this.dateFromFilter.value;
    const dateTo = this.dateToFilter.value;

    this.filteredOrders = this.orders.filter(order => {
      const statusMatch = !statusFilter || order.estado === statusFilter;
      const dateFromMatch = !dateFrom || order.fechaCreacion >= dateFrom;
      const dateToMatch = !dateTo || order.fechaCreacion <= dateTo + 'T23:59:59';
      return statusMatch && dateFromMatch && dateToMatch;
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

    // Agregar event listeners a los botones de acción
    this.ordersContainer.querySelectorAll('.view-detail-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const orderId = parseInt((e.target as HTMLElement).dataset.orderId!);
        this.viewOrderDetail(orderId);
      });
    });

    this.ordersContainer.querySelectorAll('.update-status-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const orderId = parseInt((e.target as HTMLElement).dataset.orderId!);
        this.updateOrderStatus(orderId);
      });
    });
  }

  private createOrderCard(order: IOrder): string {
    // Normalizar los datos del pedido
    const normalizedOrder = {
      ...order,
      // Si los campos principales están vacíos, intentamos con los campos en mayúsculas
      nombreCliente: order.nombreCliente || (order as any).NOMBRE || 'No especificado',
      emailCliente: order.emailCliente || (order as any).EMAIL || 'No especificado',
      telefonoContacto: order.telefonoContacto || (order as any).TELEFONO || 'No especificado',
      direccionEnvio: order.direccionEnvio || (order as any).DIRECCION || 'No especificada',
      metodoPago: order.metodoPago || (order as any).METODO_PAGO || 'No especificado',
      notas: order.notas || (order as any).NOTAS || 'Ninguna',
      // Aseguramos que la fecha esté disponible
      fecha: order.fecha || order.fechaCreacion
    };
    
    const statusClass = this.getStatusClass(normalizedOrder.estado);
    const statusText = this.getStatusText(normalizedOrder.estado);
    const orderDate = normalizedOrder.fecha ? new Date(normalizedOrder.fecha).toLocaleDateString('es-ES') : 'No especificada';
    const orderTime = normalizedOrder.fecha ? new Date(normalizedOrder.fecha).toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    }) : '';

    return `
      <div class="card mb-3">
        <div class="card-body">
          <div class="grid grid-2">
            <div>
              <h3>Pedido #${normalizedOrder.id}</h3>
              <p><strong>Cliente:</strong> ${normalizedOrder.nombreCliente}</p>
              <p><strong>Email:</strong> ${normalizedOrder.emailCliente}</p>
              <p><strong>Teléfono:</strong> ${normalizedOrder.telefonoContacto}</p>
              <p><strong>Dirección:</strong> ${normalizedOrder.direccionEnvio}</p>
              <p><strong>Método de pago:</strong> ${normalizedOrder.metodoPago}</p>
              <p><strong>Fecha:</strong> ${orderDate} a las ${orderTime}</p>
              <p><strong>Total:</strong> $${normalizedOrder.total.toFixed(2)}</p>
              <p><strong>Items:</strong> ${normalizedOrder.items?.length || 0} producto(s)</p>
            </div>
            <div class="text-right">
              <span class="status-badge ${statusClass}">${statusText}</span>
              <div class="mt-3 d-flex flex-column gap-2">
                <button class="btn btn-primary view-detail-btn" data-order-id="${order.id}">
                  Ver Detalle
                </button>
                <button class="btn btn-warning update-status-btn" data-order-id="${order.id}">
                  Actualizar Estado
                </button>
                ${order.estado === 'cancelado' || order.estado === 'entregado' ? `
                <button class="btn btn-danger delete-order-btn" data-order-id="${order.id}">
                  Eliminar Pedido
                </button>
                ` : ''}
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

  private async viewOrderDetail(orderId: number): Promise<void> {
    try {
      this.showLoading(true);
      // Obtener los datos más recientes del servidor
      const order = await ordersAPI.getById(orderId);
      
      if (!order) {
        this.showError('No se pudo cargar la información del pedido');
        return;
      }
      
      // Actualizar la orden en la lista local
      const index = this.orders.findIndex(o => o.id === orderId);
      if (index !== -1) {
        this.orders[index] = order;
      }
      
      this.modalTitle.textContent = `Detalle del Pedido #${order.id}`;
      this.orderDetails.innerHTML = this.createOrderDetailHTML(order);
      this.showModal();
    } catch (error) {
      console.error('Error al cargar el detalle del pedido:', error);
      this.showError('Error al cargar la información del pedido');
    } finally {
      this.showLoading(false);
    }
  }

  private createOrderDetailHTML(order: IOrder): string {
    console.log('Datos del pedido recibidos:', order); // Para depuración
    
    // Normalizar los datos del pedido
    const normalizedOrder = {
      ...order,
      // Si los campos principales están vacíos, intentamos con los campos en mayúsculas
      nombreCliente: order.nombreCliente || (order as any).NOMBRE || 'No especificado',
      emailCliente: order.emailCliente || (order as any).EMAIL || 'No especificado',
      telefonoContacto: order.telefonoContacto || (order as any).TELEFONO || 'No especificado',
      direccionEnvio: order.direccionEnvio || (order as any).DIRECCION || 'No especificada',
      metodoPago: order.metodoPago || (order as any).METODO_PAGO || 'No especificado',
      notas: order.notas || (order as any).NOTAS || 'Ninguna',
      // Aseguramos que la fecha esté disponible
      fecha: order.fecha || order.fechaCreacion
    };
    
    const statusClass = this.getStatusClass(normalizedOrder.estado);
    const statusText = this.getStatusText(normalizedOrder.estado);
    const orderDate = normalizedOrder.fecha ? new Date(normalizedOrder.fecha).toLocaleDateString('es-ES') : 'No especificada';
    const orderTime = normalizedOrder.fecha ? new Date(normalizedOrder.fecha).toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    }) : '';
    
    // Verificar si los datos están llegando correctamente
    console.log('Datos del pedido procesados:', {
      orderObject: order,
      normalizedOrder,
      nombreCliente: normalizedOrder.nombreCliente,
      emailCliente: normalizedOrder.emailCliente,
      telefono: normalizedOrder.telefonoContacto,
      direccion: normalizedOrder.direccionEnvio,
      metodoPago: normalizedOrder.metodoPago,
      notas: normalizedOrder.notas
    });

    return `
      <div class="mb-3">
        <div class="grid grid-2 gap-3">
          <div>
            <h4>Información del Pedido</h4>
            <p><strong>Estado:</strong> <span class="status-badge ${statusClass}">${statusText}</span></p>
            <p><strong>Fecha:</strong> ${orderDate} a las ${orderTime}</p>
            <p><strong>Total:</strong> $${normalizedOrder.total.toFixed(2)}</p>
            <p><strong>Método de pago:</strong> ${normalizedOrder.metodoPago}</p>
          </div>
          <div>
            <h4>Información del Cliente</h4>
            <p><strong>Nombre:</strong> ${normalizedOrder.nombreCliente}</p>
            <p><strong>Email:</strong> ${normalizedOrder.emailCliente}</p>
            <p><strong>Teléfono:</strong> ${normalizedOrder.telefonoContacto}</p>
            <p><strong>Dirección:</strong> ${normalizedOrder.direccionEnvio}</p>
            <p><strong>Notas:</strong> ${normalizedOrder.notas}</p>
          </div>
        </div>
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

      <div class="mt-4">
        <h4>Actualizar Estado:</h4>
        <div class="grid grid-2">
          <select id="newStatus" class="form-control">
            <option value="pendiente" ${order.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
            <option value="confirmado" ${order.estado === 'confirmado' ? 'selected' : ''}>Confirmado</option>
            <option value="preparando" ${order.estado === 'preparando' ? 'selected' : ''}>Preparando</option>
            <option value="enviado" ${order.estado === 'enviado' ? 'selected' : ''}>Enviado</option>
            <option value="entregado" ${order.estado === 'entregado' ? 'selected' : ''}>Entregado</option>
            <option value="cancelado" ${order.estado === 'cancelado' ? 'selected' : ''}>Cancelado</option>
          </select>
          <button id="saveStatusBtn" class="btn btn-primary" data-order-id="${order.id}">
            Guardar Estado
          </button>
        </div>
      </div>
    `;
  }

  private showModal(): void {
    this.orderModal.classList.remove('d-none');
    
    // Agregar event listener al botón de guardar estado
    const saveStatusBtn = document.getElementById('saveStatusBtn');
    if (saveStatusBtn) {
      saveStatusBtn.addEventListener('click', () => {
        const orderId = parseInt(saveStatusBtn.dataset.orderId!);
        const newStatus = (document.getElementById('newStatus') as HTMLSelectElement).value as OrderStatus;
        this.saveOrderStatus(orderId, newStatus);
      });
    }
  }

  private closeModalHandler(): void {
    this.orderModal.classList.add('d-none');
  }

  private async saveOrderStatus(orderId: number, newStatus: OrderStatus): Promise<void> {
    try {
      await ordersAPI.update(orderId, { estado: newStatus });
      this.showSuccess('Estado del pedido actualizado exitosamente');
      this.closeModalHandler();
      await this.loadOrders();
    } catch (error: any) {
      console.error('Error actualizando estado:', error);
      this.showError(this.getErrorMessage(error));
    }
  }

  private updateOrderStatus(orderId: number): void {
    this.viewOrderDetail(orderId);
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

  private getErrorMessage(error: any): string {
    if (error.response?.status === 400) {
      return 'Datos inválidos. Verifica la información.';
    } else if (error.response?.status >= 500) {
      return 'Error del servidor. Intenta nuevamente más tarde.';
    } else if (error.message?.includes('Network Error')) {
      return 'Error de conexión. Verifica tu conexión a internet.';
    } else {
      return 'Error inesperado. Intenta nuevamente.';
    }
  }

  private async deleteOrder(orderId: number): Promise<void> {
    if (!confirm('¿Estás seguro de que deseas eliminar este pedido? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      this.showLoading(true);
      await ordersAPI.delete(orderId);
      
      // Eliminar el pedido de la lista local
      this.orders = this.orders.filter(order => order.id !== orderId);
      this.filteredOrders = this.filteredOrders.filter(order => order.id !== orderId);
      
      // Volver a renderizar la lista
      this.renderOrders();
      
      this.showSuccess('Pedido eliminado correctamente');
    } catch (error) {
      console.error('Error eliminando el pedido:', error);
      this.showError('Error al eliminar el pedido: ' + this.getErrorMessage(error));
    } finally {
      this.showLoading(false);
    }
  }

  private logout(): void {
    AuthService.logout();
    NavigationService.navigateTo('/login');
  }
}

// Inicializar la página cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  new AdminOrdersPage();
});
