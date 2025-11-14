export interface IProduct {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen?: string;
  categoriaId: number;
  categoria?: {
    id: number;
    nombre: string;
  };
  activo: boolean;
  stock: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IProductCreate {
  nombre: string;
  descripcion: string;
  precio: number;
  imagen?: string;
  categoriaId: number;
  activo?: boolean;
  stock: number;
}

export interface IProductUpdate {
  nombre?: string;
  descripcion?: string;
  precio?: number;
  imagen?: string;
  categoriaId?: number;
  activo?: boolean;
  stock?: number;
}

export interface IProductFilters {
  categoriaId?: number;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  activo?: boolean;
}
