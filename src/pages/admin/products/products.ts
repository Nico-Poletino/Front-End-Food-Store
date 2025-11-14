import { AuthService } from '../../../utils/auth';
import { NavigationService } from '../../../utils/navigate';
import { productsAPI, categoriesAPI } from '../../../utils/api';
import { IProduct, IProductCreate, IProductUpdate, IProductFilters } from '../../../types/IProduct';
import { ICategoria } from '../../../types/ICategoria';

class ProductsPage {
  private loading: HTMLElement;
  private productsTableBody: HTMLElement;
  private addProductBtn: HTMLButtonElement;
  private productModal: HTMLElement;
  private modalTitle: HTMLElement;
  private closeModal: HTMLElement;
  private cancelBtn: HTMLButtonElement;
  private productForm: HTMLFormElement;
  private productId: HTMLInputElement;
  private productName: HTMLInputElement;
  private productCategory: HTMLSelectElement;
  private productDescription: HTMLTextAreaElement;
  private productPrice: HTMLInputElement;
  private productStock: HTMLInputElement;
  private productImage: HTMLInputElement;
  private productActive: HTMLInputElement;
  private saveBtn: HTMLButtonElement;
  private logoutBtn: HTMLButtonElement;
  private categoryFilter: HTMLSelectElement;
  private searchInput: HTMLInputElement;
  private statusFilter: HTMLSelectElement;
  

  private products: IProduct[] = [];
  private categories: ICategoria[] = [];
  private isEditing: boolean = false;

  constructor() {
    this.loading = document.getElementById('loading') as HTMLElement;
    this.productsTableBody = document.getElementById('productsTableBody') as HTMLElement;
    this.addProductBtn = document.getElementById('addProductBtn') as HTMLButtonElement;
    this.productModal = document.getElementById('productModal') as HTMLElement;
    this.modalTitle = document.getElementById('modalTitle') as HTMLElement;
    this.closeModal = document.getElementById('closeModal') as HTMLElement;
    this.cancelBtn = document.getElementById('cancelBtn') as HTMLButtonElement;
    this.productForm = document.getElementById('productForm') as HTMLFormElement;
    this.productId = document.getElementById('productId') as HTMLInputElement;
    this.productName = document.getElementById('productName') as HTMLInputElement;
    this.productCategory = document.getElementById('productCategory') as HTMLSelectElement;
    this.productDescription = document.getElementById('productDescription') as HTMLTextAreaElement;
    this.productPrice = document.getElementById('productPrice') as HTMLInputElement;
    this.productStock = document.getElementById('productStock') as HTMLInputElement;
    this.productImage = document.getElementById('productImage') as HTMLInputElement;
    this.productActive = document.getElementById('productActive') as HTMLInputElement;
    this.saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
    this.logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement;
    this.categoryFilter = document.getElementById('categoryFilter') as HTMLSelectElement;
    this.searchInput = document.getElementById('searchInput') as HTMLInputElement;
    this.statusFilter = document.getElementById('statusFilter') as HTMLSelectElement;

    this.init();
  }

  private normalizeImagePath(input: string): string {
    if (!input) return '';
    const isHttp = /^https?:\/\//i.test(input);
    if (isHttp) return input;
    return input;
  }

  private async init(): Promise<void> {
    // Verificar autenticación
    if (!NavigationService.checkPageAccess('admin')) {
      return;
    }

    this.setupEventListeners();
    await this.loadData();
  }

  private setupEventListeners(): void {
    this.addProductBtn.addEventListener('click', () => this.openAddModal());
    this.closeModal.addEventListener('click', () => this.closeModalHandler());
    this.cancelBtn.addEventListener('click', () => this.closeModalHandler());
    this.productForm.addEventListener('submit', (e) => this.handleSubmit(e));
    this.logoutBtn.addEventListener('click', () => this.logout());
    this.categoryFilter.addEventListener('change', () => this.applyFilters());
    this.searchInput.addEventListener('input', () => this.applyFilters());
    this.statusFilter.addEventListener('change', () => this.applyFilters());

    // Cerrar modal al hacer clic fuera de él
    this.productModal.addEventListener('click', (e) => {
      if (e.target === this.productModal) {
        this.closeModalHandler();
      }
    });
  }

  private async loadData(): Promise<void> {
    try {
      this.showLoading(true);
      
      // Cargar categorías y productos en paralelo
      const [categoriesData, productsData] = await Promise.all([
        categoriesAPI.getAll(),
        productsAPI.getAll()
      ]);

      this.categories = categoriesData;
      this.products = productsData;

      this.populateCategories();
      this.renderProducts();
      
    } catch (error) {
      console.error('Error cargando datos:', error);
      this.showError('Error cargando los datos. Intenta recargar la página.');
    } finally {
      this.showLoading(false);
    }
  }

  private populateCategories(): void {
    // Limpiar opciones existentes
    this.productCategory.innerHTML = '<option value="">Seleccionar categoría</option>';
    this.categoryFilter.innerHTML = '<option value="">Todas las categorías</option>';
    
    this.categories.forEach(category => {
      const option = document.createElement('option');
      option.value = category.id.toString();
      option.textContent = category.nombre;
      this.productCategory.appendChild(option);

      const filterOption = document.createElement('option');
      filterOption.value = category.id.toString();
      filterOption.textContent = category.nombre;
      this.categoryFilter.appendChild(filterOption);
    });
  }

  private async applyFilters(): Promise<void> {
    try {
      this.showLoading(true);

      const filters: IProductFilters = {
        categoriaId: this.categoryFilter.value ? parseInt(this.categoryFilter.value) : undefined,
        search: this.searchInput.value.trim() || undefined,
        activo: this.statusFilter.value ? this.statusFilter.value === 'true' : undefined
      };

      this.products = await productsAPI.getAll(filters);
      this.renderProducts();
      
    } catch (error) {
      console.error('Error aplicando filtros:', error);
      this.showError('Error aplicando filtros. Intenta nuevamente.');
    } finally {
      this.showLoading(false);
    }
  }

  private renderProducts(): void {
    this.productsTableBody.innerHTML = this.products.map(product => this.createProductRow(product)).join('');

    // Agregar event listeners a los botones de acción
    this.productsTableBody.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = parseInt((e.currentTarget as HTMLElement).getAttribute('data-product-id')!);
        this.openEditModal(productId);
      });
    });

    this.productsTableBody.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = parseInt((e.currentTarget as HTMLElement).getAttribute('data-product-id')!);
        this.deleteProduct(productId);
      });
    });
  }

  private createProductRow(product: IProduct): string {
    const PLACEHOLDER = 'https://via.placeholder.com/50x50?text=Img';
    return `
      <tr>
        <td>${product.id}</td>
        <td>
          <img src="${product.imagen || PLACEHOLDER}" 
               alt="${product.nombre}" 
               style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"
          >
        </td>
        <td>${product.nombre}</td>
        <td>${product.categoria?.nombre || '-'}</td>
        <td>$${product.precio.toFixed(2)}</td>
        <td>${product.stock}</td>
        <td>
          <span class="status-badge ${product.activo ? 'status-confirmado' : 'status-cancelado'}">
            ${product.activo ? 'Activo' : 'Inactivo'}
          </span>
        </td>
        <td>
          <button class="btn btn-warning btn-sm edit-btn" data-product-id="${product.id}">
            Editar
          </button>
          <button class="btn btn-danger btn-sm delete-btn" data-product-id="${product.id}">
            Eliminar
          </button>
        </td>
      </tr>
    `;
  }

  private openAddModal(): void {
    this.isEditing = false;
    this.modalTitle.textContent = 'Agregar Producto';
    this.saveBtn.textContent = 'Guardar';
    this.resetForm();
    this.showModal();
  }

  private openEditModal(productId: number): void {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    this.isEditing = true;
    this.modalTitle.textContent = 'Editar Producto';
    this.saveBtn.textContent = 'Actualizar';
    
    this.productId.value = product.id.toString();
    this.productName.value = product.nombre;
    this.productCategory.value = product.categoriaId.toString();
    this.productDescription.value = product.descripcion;
    this.productPrice.value = product.precio.toString();
    this.productStock.value = product.stock.toString();
    this.productImage.value = product.imagen || '';
    this.productActive.checked = product.activo;
    
    this.showModal();
  }

  private showModal(): void {
    this.productModal.classList.remove('d-none');
  }

  private closeModalHandler(): void {
    this.productModal.classList.add('d-none');
    this.resetForm();
  }

  private resetForm(): void {
    this.productForm.reset();
    this.productId.value = '';
    this.productActive.checked = true;
    this.clearValidationErrors();
  }

  private async handleSubmit(e: Event): Promise<void> {
    e.preventDefault();
    
    const name = this.productName.value.trim();
    const categoryId = parseInt(this.productCategory.value);
    const description = this.productDescription.value.trim();
    const price = parseFloat(this.productPrice.value);
    const stock = parseInt(this.productStock.value);
    const image = this.productImage.value.trim();
    const active = this.productActive.checked;

    if (!this.validateForm(name, categoryId, description, price, stock)) {
      return;
    }

    try {
      this.saveBtn.disabled = true;
      this.saveBtn.textContent = 'Guardando...';

      // Usar directamente la URL http/https provista

      if (this.isEditing) {
        const productId = parseInt(this.productId.value);
        const updateData: IProductUpdate = {
          nombre: name,
          categoriaId: categoryId,
          descripcion: description || undefined,
          precio: price,
          stock: stock,
          imagen: image || undefined,
          activo: active
        };
        await productsAPI.update(productId, updateData);
        this.showSuccess('Producto actualizado exitosamente');
      } else {
        const createData: IProductCreate = {
          nombre: name,
          categoriaId: categoryId,
          descripcion: description,
          precio: price,
          stock: stock,
          imagen: image || undefined,
          activo: active
        };
        await productsAPI.create(createData);
        this.showSuccess('Producto creado exitosamente');
      }

      this.closeModalHandler();
      await this.loadData();

    } catch (error: any) {
      console.error('Error guardando producto:', error);
      this.showError(this.getErrorMessage(error));
    } finally {
      this.saveBtn.disabled = false;
      this.saveBtn.textContent = this.isEditing ? 'Actualizar' : 'Guardar';
    }
  }

  private validateForm(name: string, categoryId: number, description: string, price: number, stock: number): boolean {
    let isValid = true;
    this.clearValidationErrors();

    if (!name || name.length < 2) {
      this.showFieldError('productName', 'El nombre debe tener al menos 2 caracteres');
      isValid = false;
    }

    if (!categoryId || isNaN(categoryId)) {
      this.showFieldError('productCategory', 'Debe seleccionar una categoría');
      isValid = false;
    }

    // Descripción: requerida SOLO para crear; opcional al editar
    if (!this.isEditing) {
      if (!description || description.length < 10) {
        this.showFieldError('productDescription', 'La descripción debe tener al menos 10 caracteres');
        isValid = false;
      }
    }

    if (!price || price <= 0 || isNaN(price)) {
      this.showFieldError('productPrice', 'El precio debe ser mayor a 0');
      isValid = false;
    }

    if (!stock || stock < 0 || isNaN(stock)) {
      this.showFieldError('productStock', 'El stock debe ser mayor o igual a 0');
      isValid = false;
    }

    // Imagen requerida y URL válida
    const imageInput = this.productImage.value.trim();
    const urlRegex = /^(https?:\/\/)[\w.-]+(?:\/[\w\-._~:/?#\[\]@!$&'()*+,;=.]+)?$/i;
    if (!imageInput) {
      this.showFieldError('productImage', 'La URL de imagen es obligatoria');
      isValid = false;
    } else if (!urlRegex.test(imageInput)) {
      this.showFieldError('productImage', 'Ingresa una URL de imagen válida (http/https)');
      isValid = false;
    }

    return isValid;
  }

  private showFieldError(fieldId: string, message: string): void {
    const field = document.getElementById(fieldId) as HTMLInputElement;
    const errorElement = document.getElementById(fieldId.replace('product', '') + 'Error') as HTMLElement;
    
    field.classList.add('is-invalid');
    if (errorElement) {
      errorElement.textContent = message;
    }
  }

  private clearValidationErrors(): void {
    this.productForm.querySelectorAll('.is-invalid').forEach(field => {
      field.classList.remove('is-invalid');
    });
    this.productForm.querySelectorAll('.invalid-feedback').forEach(error => {
      (error as HTMLElement).textContent = '';
    });
  }

  private async deleteProduct(productId: number): Promise<void> {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    if (!confirm(`¿Estás seguro de que quieres eliminar el producto "${product.nombre}"?`)) {
      return;
    }

    try {
      await productsAPI.delete(productId);
      this.showSuccess('Producto eliminado exitosamente');
      await this.loadData();
    } catch (error: any) {
      console.error('Error eliminando producto:', error);
      this.showError(this.getErrorMessage(error));
    }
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
      return 'Datos inválidos. Verifica la información ingresada.';
    } else if (error.response?.status === 409) {
      return 'Ya existe un producto con ese nombre.';
    } else if (error.response?.status >= 500) {
      return 'Error del servidor. Intenta nuevamente más tarde.';
    } else if (error.message?.includes('Network Error')) {
      return 'Error de conexión. Verifica tu conexión a internet.';
    } else {
      return 'Error inesperado. Intenta nuevamente.';
    }
  }

  private logout(): void {
    AuthService.logout();
    NavigationService.goToLogin();
  }
}

// Inicializar la página cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  new ProductsPage();
});
