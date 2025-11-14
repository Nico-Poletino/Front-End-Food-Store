import axios from 'axios';
import { IUser, ILoginRequest, IRegisterRequest } from '../types/IUser';
import { ICategoria, ICategoriaCreate, ICategoriaUpdate } from '../types/ICategoria';
import { IProduct, IProductCreate, IProductUpdate, IProductFilters } from '../types/IProduct';
import { IOrder, IOrderCreate, IOrderUpdate, IOrderFilters } from '../types/IOrders';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Agregar token de autenticación
api.interceptors.request.use((config) => {
  const user = localStorage.getItem('user');
  if (user) {
    const userData = JSON.parse(user);
    config.headers.Authorization = `Bearer ${userData.token || 'mock-token'}`;
    if (userData.id) {
      (config.headers as any)['X-User-Id'] = String(userData.id);
    }
  }
  return config;
});

// Manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/src/pages/auth/login/login.html';
    }
    return Promise.reject(error);
  }
);

// API de Autenticación
export const authAPI = {
  login: async (credentials: ILoginRequest): Promise<IUser> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  register: async (userData: IRegisterRequest): Promise<IUser> => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  getProfile: async (): Promise<IUser> => {
    const response = await api.get('/auth/profile');
    return response.data;
  }
};

// API de Categorías
export const categoriesAPI = {
  getAll: async (): Promise<ICategoria[]> => {
    const response = await api.get('/categories');
    return response.data;
  },

  getById: async (id: number): Promise<ICategoria> => {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },

  create: async (category: ICategoriaCreate): Promise<ICategoria> => {
    const response = await api.post('/categories', category);
    return response.data;
  },

  update: async (id: number, category: ICategoriaUpdate): Promise<ICategoria> => {
    const response = await api.put(`/categories/${id}`, category);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/categories/${id}`);
  }
};

// API de Productos
export const productsAPI = {
  getAll: async (filters?: IProductFilters): Promise<IProduct[]> => {
    const params = new URLSearchParams();
    if (filters?.categoriaId) params.append('categoriaId', filters.categoriaId.toString());
    if (filters?.search) params.append('search', filters.search);
    if (filters?.minPrice) params.append('minPrice', filters.minPrice.toString());
    if (filters?.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
    if (filters?.activo !== undefined) params.append('activo', filters.activo.toString());

    const response = await api.get(`/products?${params.toString()}`);
    return response.data;
  },

  getById: async (id: number): Promise<IProduct> => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  create: async (product: IProductCreate): Promise<IProduct> => {
    const response = await api.post('/products', product);
    return response.data;
  },

  update: async (id: number, product: IProductUpdate): Promise<IProduct> => {
    const response = await api.put(`/products/${id}`, product);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/products/${id}`);
  }
};

// API de Pedidos
export const ordersAPI = {
  getAll: async (filters?: IOrderFilters): Promise<IOrder[]> => {
    const params = new URLSearchParams();
    if (filters?.estado) params.append('estado', filters.estado);
    if (filters?.clienteId) params.append('clienteId', filters.clienteId.toString());
    if (filters?.fechaDesde) params.append('fechaDesde', filters.fechaDesde);
    if (filters?.fechaHasta) params.append('fechaHasta', filters.fechaHasta);

    const response = await api.get(`/orders?${params.toString()}`);
    return response.data;
  },

  getById: async (id: number): Promise<IOrder> => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  getByClient: async (clientId: number): Promise<IOrder[]> => {
    const response = await api.get(`/orders/client/${clientId}`);
    return response.data;
  },

  create: async (order: IOrderCreate): Promise<IOrder> => {
    const response = await api.post('/orders', order);
    return response.data;
  },

  update: async (id: number, order: IOrderUpdate): Promise<IOrder> => {
    const response = await api.put(`/orders/${id}`, order);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/orders/${id}`);
  }
};

export default api;
