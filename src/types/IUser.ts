export interface IUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'cliente';
  password?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IRegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: 'cliente';
}
