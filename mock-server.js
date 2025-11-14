// Mock API para Food Store (Express, CORS, datos de prueba)

import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 8080;

// Middleware
app.use(cors());
app.use(express.json());

// Datos de prueba
// Usuarios de prueba
let users = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@foodstore.com",
    password: "admin123",
    role: "admin",
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 2,
    name: "Juan Pérez",
    email: "juan@example.com",
    password: "cliente123",
    role: "cliente",
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 3,
    name: "María García",
    email: "maria@example.com",
    password: "cliente123",
    role: "cliente",
    createdAt: "2024-01-01T00:00:00Z"
  }
];

// Categorías de prueba
let categories = [
  {
    id: 1,
    nombre: "Pizzas",
    descripcion: "Deliciosas pizzas artesanales",
    activa: true,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 2,
    nombre: "Hamburguesas",
    descripcion: "Hamburguesas gourmet con ingredientes frescos",
    activa: true,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 3,
    nombre: "Bebidas",
    descripcion: "Refrescantes bebidas y jugos",
    activa: true,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 4,
    nombre: "Postres",
    descripcion: "Dulces y postres caseros",
    activa: true,
    createdAt: "2024-01-01T00:00:00Z"
  }
];

// Productos de prueba
let products = [
  {
    id: 1,
    nombre: "Pizza Margherita",
    descripcion: "Pizza clásica con tomate, mozzarella y albahaca",
    precio: 12.99,
    imagen: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400",
    categoriaId: 1,
    categoria: { id: 1, nombre: "Pizzas" },
    activo: true,
    stock: 50,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 2,
    nombre: "Pizza Pepperoni",
    descripcion: "Pizza con pepperoni, mozzarella y salsa de tomate",
    precio: 14.99,
    imagen: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400",
    categoriaId: 1,
    categoria: { id: 1, nombre: "Pizzas" },
    activo: true,
    stock: 30,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 3,
    nombre: "Hamburguesa Clásica",
    descripcion: "Hamburguesa con carne, lechuga, tomate y cebolla",
    precio: 9.99,
    imagen: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
    categoriaId: 2,
    categoria: { id: 2, nombre: "Hamburguesas" },
    activo: true,
    stock: 25,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 4,
    nombre: "Hamburguesa BBQ",
    descripcion: "Hamburguesa con salsa BBQ, bacon y cebolla caramelizada",
    precio: 11.99,
    imagen: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400",
    categoriaId: 2,
    categoria: { id: 2, nombre: "Hamburguesas" },
    activo: true,
    stock: 20,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 5,
    nombre: "Coca Cola",
    descripcion: "Refresco de cola 500ml",
    precio: 2.99,
    imagen: "https://images.unsplash.com/photo-1581636625402-29b2e704e6a6?w=400",
    categoriaId: 3,
    categoria: { id: 3, nombre: "Bebidas" },
    activo: true,
    stock: 100,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 6,
    nombre: "Jugo de Naranja",
    descripcion: "Jugo natural de naranja 300ml",
    precio: 3.99,
    imagen: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400",
    categoriaId: 3,
    categoria: { id: 3, nombre: "Bebidas" },
    activo: true,
    stock: 50,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 7,
    nombre: "Tiramisú",
    descripcion: "Postre italiano con café y mascarpone",
    precio: 6.99,
    imagen: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400",
    categoriaId: 4,
    categoria: { id: 4, nombre: "Postres" },
    activo: true,
    stock: 15,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 8,
    nombre: "Cheesecake",
    descripcion: "Tarta de queso con frutos rojos",
    precio: 7.99,
    imagen: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400",
    categoriaId: 4,
    categoria: { id: 4, nombre: "Postres" },
    activo: true,
    stock: 12,
    createdAt: "2024-01-01T00:00:00Z"
  }
];

// Pedidos de prueba
let orders = [
  {
    id: 1,
    clienteId: 2,
    cliente: { id: 2, name: "Juan Pérez", email: "juan@example.com" },
    items: [
      { productId: 1, nombre: "Pizza Margherita", precio: 12.99, cantidad: 1, subtotal: 12.99 },
      { productId: 5, nombre: "Coca Cola", precio: 2.99, cantidad: 2, subtotal: 5.98 }
    ],
    total: 18.97,
    estado: "pendiente",
    direccionEntrega: "Calle Principal 123",
    telefono: "555-0123",
    observaciones: "Sin cebolla",
    fechaCreacion: "2024-01-15T10:30:00Z",
    fechaActualizacion: "2024-01-15T10:30:00Z"
  },
  {
    id: 2,
    clienteId: 3,
    cliente: { id: 3, name: "María García", email: "maria@example.com" },
    items: [
      { productId: 3, nombre: "Hamburguesa Clásica", precio: 9.99, cantidad: 1, subtotal: 9.99 },
      { productId: 7, nombre: "Tiramisú", precio: 6.99, cantidad: 1, subtotal: 6.99 }
    ],
    total: 16.98,
    estado: "confirmado",
    direccionEntrega: "Avenida Central 456",
    telefono: "555-0456",
    observaciones: "",
    fechaCreacion: "2024-01-15T11:15:00Z",
    fechaActualizacion: "2024-01-15T11:20:00Z"
  }
];

// Auth mock (token simulado)
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token de acceso requerido' });
  }

  // SIMULACIÓN: En un caso real, verificarías el token JWT
  // Por ahora, asumimos que cualquier token es válido para fines de demostración
  next();
};

// Rutas de autenticación
// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ message: 'Credenciales incorrectas' });
  }

  // Remover password de la respuesta
  const { password: _, ...userWithoutPassword } = user;
  
  res.json({
    ...userWithoutPassword,
    token: 'mock-jwt-token-' + user.id
  });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role = 'cliente' } = req.body;
  
  // Verificar si el usuario ya existe
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'El email ya está registrado' });
  }

  const newUser = {
    id: users.length + 1,
    name,
    email,
    password,
    role,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  
  const { password: _, ...userWithoutPassword } = newUser;
  
  res.status(201).json({
    ...userWithoutPassword,
    token: 'mock-jwt-token-' + newUser.id
  });
});

app.get('/api/auth/profile', authenticateToken, (req, res) => {
  // En un caso real, extraerías el ID del token JWT
  const userId = 1; // Mock
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ message: 'Usuario no encontrado' });
  }

  const { password: _, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

// Rutas de categorías
app.get('/api/categories', (req, res) => {
  res.json(categories);
});

app.get('/api/categories/:id', (req, res) => {
  const category = categories.find(c => c.id === parseInt(req.params.id));
  if (!category) {
    return res.status(404).json({ message: 'Categoría no encontrada' });
  }
  res.json(category);
});

app.post('/api/categories', authenticateToken, (req, res) => {
  const { nombre, descripcion, activa = true } = req.body;
  
  const newCategory = {
    id: categories.length + 1,
    nombre,
    descripcion,
    activa,
    createdAt: new Date().toISOString()
  };

  categories.push(newCategory);
  res.status(201).json(newCategory);
});

app.put('/api/categories/:id', authenticateToken, (req, res) => {
  const categoryId = parseInt(req.params.id);
  const categoryIndex = categories.findIndex(c => c.id === categoryId);
  
  if (categoryIndex === -1) {
    return res.status(404).json({ message: 'Categoría no encontrada' });
  }

  categories[categoryIndex] = {
    ...categories[categoryIndex],
    ...req.body,
    id: categoryId,
    updatedAt: new Date().toISOString()
  };

  res.json(categories[categoryIndex]);
});

app.delete('/api/categories/:id', authenticateToken, (req, res) => {
  const categoryId = parseInt(req.params.id);
  const categoryIndex = categories.findIndex(c => c.id === categoryId);
  
  if (categoryIndex === -1) {
    return res.status(404).json({ message: 'Categoría no encontrada' });
  }

  categories.splice(categoryIndex, 1);
  res.status(204).send();
});

// Rutas de productos
app.get('/api/products', (req, res) => {
  let filteredProducts = [...products];
  
  // Aplicar filtros
  if (req.query.categoriaId) {
    filteredProducts = filteredProducts.filter(p => p.categoriaId === parseInt(req.query.categoriaId));
  }
  
  if (req.query.search) {
    const searchTerm = req.query.search.toLowerCase();
    filteredProducts = filteredProducts.filter(p => 
      p.nombre.toLowerCase().includes(searchTerm) || 
      p.descripcion.toLowerCase().includes(searchTerm)
    );
  }
  
  if (req.query.minPrice) {
    filteredProducts = filteredProducts.filter(p => p.precio >= parseFloat(req.query.minPrice));
  }
  
  if (req.query.maxPrice) {
    filteredProducts = filteredProducts.filter(p => p.precio <= parseFloat(req.query.maxPrice));
  }
  
  if (req.query.activo !== undefined) {
    const activo = req.query.activo === 'true';
    filteredProducts = filteredProducts.filter(p => p.activo === activo);
  }

  res.json(filteredProducts);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ message: 'Producto no encontrado' });
  }
  res.json(product);
});

app.post('/api/products', authenticateToken, (req, res) => {
  const { nombre, descripcion, precio, imagen, categoriaId, activo = true, stock } = req.body;
  
  const newProduct = {
    id: products.length + 1,
    nombre,
    descripcion,
    precio,
    imagen,
    categoriaId,
    categoria: categories.find(c => c.id === categoriaId),
    activo,
    stock,
    createdAt: new Date().toISOString()
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
});

app.put('/api/products/:id', authenticateToken, (req, res) => {
  const productId = parseInt(req.params.id);
  const productIndex = products.findIndex(p => p.id === productId);
  
  if (productIndex === -1) {
    return res.status(404).json({ message: 'Producto no encontrado' });
  }

  products[productIndex] = {
    ...products[productIndex],
    ...req.body,
    id: productId,
    updatedAt: new Date().toISOString()
  };

  res.json(products[productIndex]);
});

app.delete('/api/products/:id', authenticateToken, (req, res) => {
  const productId = parseInt(req.params.id);
  const productIndex = products.findIndex(p => p.id === productId);
  
  if (productIndex === -1) {
    return res.status(404).json({ message: 'Producto no encontrado' });
  }

  products.splice(productIndex, 1);
  res.status(204).send();
});

// Rutas de pedidos
app.get('/api/orders', authenticateToken, (req, res) => {
  let filteredOrders = [...orders];
  
  // Aplicar filtros
  if (req.query.estado) {
    filteredOrders = filteredOrders.filter(o => o.estado === req.query.estado);
  }
  
  if (req.query.clienteId) {
    filteredOrders = filteredOrders.filter(o => o.clienteId === parseInt(req.query.clienteId));
  }

  res.json(filteredOrders);
});

app.get('/api/orders/:id', authenticateToken, (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) {
    return res.status(404).json({ message: 'Pedido no encontrado' });
  }
  res.json(order);
});

app.get('/api/orders/client/:clientId', authenticateToken, (req, res) => {
  const clientId = parseInt(req.params.clientId);
  const clientOrders = orders.filter(o => o.clienteId === clientId);
  res.json(clientOrders);
});

app.post('/api/orders', authenticateToken, (req, res) => {
  const { items, direccionEntrega, telefono, observaciones } = req.body;
  
  // Calcular total
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  
  const newOrder = {
    id: orders.length + 1,
    clienteId: 2, // Mock - en un caso real vendría del token
    cliente: { id: 2, name: "Juan Pérez", email: "juan@example.com" },
    items,
    total,
    estado: "pendiente",
    direccionEntrega,
    telefono,
    observaciones,
    fechaCreacion: new Date().toISOString(),
    fechaActualizacion: new Date().toISOString()
  };

  orders.push(newOrder);
  res.status(201).json(newOrder);
});

app.put('/api/orders/:id', authenticateToken, (req, res) => {
  const orderId = parseInt(req.params.id);
  const orderIndex = orders.findIndex(o => o.id === orderId);
  
  if (orderIndex === -1) {
    return res.status(404).json({ message: 'Pedido no encontrado' });
  }

  orders[orderIndex] = {
    ...orders[orderIndex],
    ...req.body,
    id: orderId,
    fechaActualizacion: new Date().toISOString()
  };

  res.json(orders[orderIndex]);
});

app.delete('/api/orders/:id', authenticateToken, (req, res) => {
  const orderId = parseInt(req.params.id);
  const orderIndex = orders.findIndex(o => o.id === orderId);
  
  if (orderIndex === -1) {
    return res.status(404).json({ message: 'Pedido no encontrado' });
  }

  orders.splice(orderIndex, 1);
  res.status(204).send();
});

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Mock API funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

// ==================== INICIALIZACIÓN DEL SERVIDOR ====================
/**
 * Inicialización del servidor Express en el puerto 8080
 * 
 * Este servidor simula completamente un backend Spring Boot REST API
 * y proporciona todos los endpoints necesarios para el funcionamiento
 * del sistema Food Store.
 * 
 * Características técnicas implementadas:
 * - Servidor HTTP con Express.js
 * - Middleware de CORS para desarrollo frontend
 * - API REST con métodos HTTP estándar (GET, POST, PUT, DELETE)
 * - Sistema de autenticación simulado
 * - Manejo de errores HTTP apropiados
 * - Datos de prueba predefinidos
 * 
 * El servidor está diseñado para ser completamente funcional
 * y demostrar las mejores prácticas de desarrollo de APIs REST.
 */
app.listen(PORT, () => {
  console.log(`🚀 Mock API Server ejecutándose en http://localhost:${PORT}`);
  console.log(`📊 Endpoints disponibles:`);
  console.log(`   - POST /api/auth/login`);
  console.log(`   - POST /api/auth/register`);
  console.log(`   - GET  /api/categories`);
  console.log(`   - GET  /api/products`);
  console.log(`   - GET  /api/orders`);
  console.log(`   - GET  /api/health`);
  console.log(`\n👤 Usuarios de prueba:`);
  console.log(`   Admin: admin@foodstore.com / admin123`);
  console.log(`   Cliente: juan@example.com / cliente123`);
  console.log(`   Cliente: maria@example.com / cliente123`);
  console.log(`\nServidor mock listo.`);
});
