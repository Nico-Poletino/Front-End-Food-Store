export type OrderStatus = 'pendiente' | 'confirmado' | 'preparando' | 'enviado' | 'entregado' | 'cancelado';

export interface IOrderItem {
  productId: number;
  nombre: string;
  precio: number;
  cantidad: number;
  subtotal: number;
}

export interface IOrder {
  id: number;
  usuarioId?: number;
  nombreCliente: string;
  emailCliente: string;
  items: IOrderItem[];
  total: number;
  estado: OrderStatus;
  direccionEnvio: string;
  telefonoContacto: string;
  metodoPago: string;
  notas?: string;
  fechaCreacion: string;
  fechaActualizacion?: string;
  
  // Campos para compatibilidad con versiones anteriores
  clienteId?: number;
  direccionEntrega?: string;
  telefono?: string;
  observaciones?: string;
  
  // Campos adicionales de la base de datos
  fecha?: string;
  NOMBRE?: string;
  EMAIL?: string;
  TELEFONO?: string;
  DIRECCION?: string;
  METODO_PAGO?: string;
  NOTAS?: string;
}

export interface IOrderCreate {
  items: IOrderItem[];
  nombreCliente: string;
  emailCliente: string;
  direccionEntrega: string;
  telefono: string;
  metodoPago: string;
  observaciones?: string;
}

export interface IOrderUpdate {
  estado?: OrderStatus;
  direccionEntrega?: string;
  telefono?: string;
  observaciones?: string;
}

export interface IOrderFilters {
  estado?: OrderStatus;
  clienteId?: number;
  fechaDesde?: string;
  fechaHasta?: string;
}
