export interface ICategoria {
  id: number;
  nombre: string;
  descripcion?: string;
  activa: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICategoriaCreate {
  nombre: string;
  descripcion?: string;
  activa?: boolean;
}

export interface ICategoriaUpdate {
  nombre?: string;
  descripcion?: string;
  activa?: boolean;
}
