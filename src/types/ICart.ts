export interface ICartItem {
  productId: number;
  nombre: string;
  precio: number;
  imagen?: string;
  cantidad: number;
  subtotal: number;
}

export interface ICart {
  items: ICartItem[];
  total: number;
  totalItems: number;
}

export interface ICartAddItem {
  productId: number;
  cantidad: number;
}

export interface ICartUpdateItem {
  productId: number;
  cantidad: number;
}
