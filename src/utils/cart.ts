// Lógica del carrito con persistencia en localStorage

import { ICart, ICartItem, ICartAddItem, ICartUpdateItem } from '../types/ICart';
import { IProduct } from '../types/IProduct';

export class CartService {
  private static readonly CART_KEY = 'cart';

  // Obtener carrito actual
  static getCart(): ICart {
    const cart = localStorage.getItem(this.CART_KEY);
    if (!cart) {
      return { items: [], total: 0, totalItems: 0 };
    }
    
    try {
      return JSON.parse(cart);
    } catch (error) {
      console.error('Error parsing cart data:', error);
      return { items: [], total: 0, totalItems: 0 };
    }
  }

  // Guardar carrito en localStorage
  private static saveCart(cart: ICart): void {
    localStorage.setItem(this.CART_KEY, JSON.stringify(cart));
  }

  // Calcular totales del carrito
  private static calculateTotals(items: ICartItem[]): { total: number; totalItems: number } {
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    const totalItems = items.reduce((sum, item) => sum + item.cantidad, 0);
    return { total, totalItems };
  }

  // Agregar producto al carrito
  static addItem(product: IProduct, cantidad: number = 1): ICart {
    const cart = this.getCart();
    const existingItemIndex = cart.items.findIndex(item => item.productId === product.id);

    if (existingItemIndex >= 0) {
      // Si el producto ya existe, actualizar cantidad
      cart.items[existingItemIndex].cantidad += cantidad;
      cart.items[existingItemIndex].subtotal = cart.items[existingItemIndex].cantidad * cart.items[existingItemIndex].precio;
    } else {
      // Si es un producto nuevo, agregarlo
      const newItem: ICartItem = {
        productId: product.id,
        nombre: product.nombre,
        precio: product.precio,
        imagen: product.imagen,
        cantidad,
        subtotal: product.precio * cantidad
      };
      cart.items.push(newItem);
    }

    // Recalcular totales
    const totals = this.calculateTotals(cart.items);
    cart.total = totals.total;
    cart.totalItems = totals.totalItems;

    this.saveCart(cart);
    return cart;
  }

  // Actualizar cantidad de un producto
  static updateItem(productId: number, cantidad: number): ICart {
    const cart = this.getCart();
    const itemIndex = cart.items.findIndex(item => item.productId === productId);

    if (itemIndex >= 0) {
      if (cantidad <= 0) {
        // Si la cantidad es 0 o menor, eliminar el item
        cart.items.splice(itemIndex, 1);
      } else {
        // Actualizar cantidad y subtotal
        cart.items[itemIndex].cantidad = cantidad;
        cart.items[itemIndex].subtotal = cart.items[itemIndex].cantidad * cart.items[itemIndex].precio;
      }

      // Recalcular totales
      const totals = this.calculateTotals(cart.items);
      cart.total = totals.total;
      cart.totalItems = totals.totalItems;

      this.saveCart(cart);
    }

    return cart;
  }

  // Eliminar producto del carrito
  static removeItem(productId: number): ICart {
    const cart = this.getCart();
    cart.items = cart.items.filter(item => item.productId !== productId);

    // Recalcular totales
    const totals = this.calculateTotals(cart.items);
    cart.total = totals.total;
    cart.totalItems = totals.totalItems;

    this.saveCart(cart);
    return cart;
  }

  // Limpiar carrito
  static clearCart(): void {
    localStorage.removeItem(this.CART_KEY);
  }

  // Obtener cantidad de un producto específico
  static getItemQuantity(productId: number): number {
    const cart = this.getCart();
    const item = cart.items.find(item => item.productId === productId);
    return item ? item.cantidad : 0;
  }

  // Verificar si el carrito está vacío
  static isEmpty(): boolean {
    const cart = this.getCart();
    return cart.items.length === 0;
  }

  // Obtener número total de items
  static getTotalItems(): number {
    const cart = this.getCart();
    return cart.totalItems;
  }

  // Obtener total del carrito
  static getTotal(): number {
    const cart = this.getCart();
    return cart.total;
  }

  // Convertir carrito a formato de pedido
  static toOrderItems(): ICartItem[] {
    const cart = this.getCart();
    return cart.items.map(item => ({
      productId: item.productId,
      nombre: item.nombre,
      precio: item.precio,
      cantidad: item.cantidad,
      subtotal: item.subtotal
    }));
  }
}
