import { AuthService } from '../../../utils/auth';
import { NavigationService } from '../../../utils/navigate';
import { categoriesAPI } from '../../../utils/api';
import { ICategoria, ICategoriaCreate, ICategoriaUpdate } from '../../../types/ICategoria';

class CategoriesPage {
  private loading: HTMLElement;
  private categoriesTableBody: HTMLElement;
  private addCategoryBtn: HTMLButtonElement;
  private categoryModal: HTMLElement;
  private modalTitle: HTMLElement;
  private closeModal: HTMLElement;
  private cancelBtn: HTMLButtonElement;
  private categoryForm: HTMLFormElement;
  private categoryId: HTMLInputElement;
  private categoryName: HTMLInputElement;
  private categoryDescription: HTMLTextAreaElement;
  private categoryActive: HTMLInputElement;
  private saveBtn: HTMLButtonElement;
  private logoutBtn: HTMLButtonElement;

  private categories: ICategoria[] = [];
  private isEditing: boolean = false;

  constructor() {
    this.loading = document.getElementById('loading') as HTMLElement;
    this.categoriesTableBody = document.getElementById('categoriesTableBody') as HTMLElement;
    this.addCategoryBtn = document.getElementById('addCategoryBtn') as HTMLButtonElement;
    this.categoryModal = document.getElementById('categoryModal') as HTMLElement;
    this.modalTitle = document.getElementById('modalTitle') as HTMLElement;
    this.closeModal = document.getElementById('closeModal') as HTMLElement;
    this.cancelBtn = document.getElementById('cancelBtn') as HTMLButtonElement;
    this.categoryForm = document.getElementById('categoryForm') as HTMLFormElement;
    this.categoryId = document.getElementById('categoryId') as HTMLInputElement;
    this.categoryName = document.getElementById('categoryName') as HTMLInputElement;
    this.categoryDescription = document.getElementById('categoryDescription') as HTMLTextAreaElement;
    this.categoryActive = document.getElementById('categoryActive') as HTMLInputElement;
    this.saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
    this.logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement;

    this.init();
  }

  private async init(): Promise<void> {
    // Verificar autenticación
    if (!NavigationService.checkPageAccess('admin')) {
      return;
    }

    this.setupEventListeners();
    await this.loadCategories();
  }

  private setupEventListeners(): void {
    this.addCategoryBtn.addEventListener('click', () => this.openAddModal());
    this.closeModal.addEventListener('click', () => this.closeModalHandler());
    this.cancelBtn.addEventListener('click', () => this.closeModalHandler());
    this.categoryForm.addEventListener('submit', (e) => this.handleSubmit(e));
    this.logoutBtn.addEventListener('click', () => this.logout());

    // Cerrar modal al hacer clic fuera de él
    this.categoryModal.addEventListener('click', (e) => {
      if (e.target === this.categoryModal) {
        this.closeModalHandler();
      }
    });
  }

  private async loadCategories(): Promise<void> {
    try {
      this.showLoading(true);
      this.categories = await categoriesAPI.getAll();
      this.renderCategories();
    } catch (error) {
      console.error('Error cargando categorías:', error);
      this.showError('Error cargando las categorías. Intenta recargar la página.');
    } finally {
      this.showLoading(false);
    }
  }

  private renderCategories(): void {
    this.categoriesTableBody.innerHTML = this.categories.map(category => this.createCategoryRow(category)).join('');

    // Agregar event listeners a los botones de acción
    this.categoriesTableBody.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const categoryId = parseInt((e.target as HTMLElement).dataset.categoryId!);
        this.openEditModal(categoryId);
      });
    });

    this.categoriesTableBody.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const categoryId = parseInt((e.target as HTMLElement).dataset.categoryId!);
        this.deleteCategory(categoryId);
      });
    });
  }

  private createCategoryRow(category: ICategoria): string {
    return `
      <tr>
        <td>${category.id}</td>
        <td>${category.nombre}</td>
        <td>${category.descripcion || '-'}</td>
        <td>
          <span class="status-badge ${category.activa ? 'status-confirmado' : 'status-cancelado'}">
            ${category.activa ? 'Activa' : 'Inactiva'}
          </span>
        </td>
        <td>
          <button class="btn btn-warning btn-sm edit-btn" data-category-id="${category.id}">
            Editar
          </button>
          <button class="btn btn-danger btn-sm delete-btn" data-category-id="${category.id}">
            Eliminar
          </button>
        </td>
      </tr>
    `;
  }

  private openAddModal(): void {
    this.isEditing = false;
    this.modalTitle.textContent = 'Agregar Categoría';
    this.saveBtn.textContent = 'Guardar';
    this.resetForm();
    this.showModal();
  }

  private openEditModal(categoryId: number): void {
    const category = this.categories.find(c => c.id === categoryId);
    if (!category) return;

    this.isEditing = true;
    this.modalTitle.textContent = 'Editar Categoría';
    this.saveBtn.textContent = 'Actualizar';
    
    this.categoryId.value = category.id.toString();
    this.categoryName.value = category.nombre;
    this.categoryDescription.value = category.descripcion || '';
    this.categoryActive.checked = category.activa;
    
    this.showModal();
  }

  private showModal(): void {
    this.categoryModal.classList.remove('d-none');
  }

  private closeModalHandler(): void {
    this.categoryModal.classList.add('d-none');
    this.resetForm();
  }

  private resetForm(): void {
    this.categoryForm.reset();
    this.categoryId.value = '';
    this.categoryActive.checked = true;
    this.clearValidationErrors();
  }

  private async handleSubmit(e: Event): Promise<void> {
    e.preventDefault();
    
    const name = this.categoryName.value.trim();
    const description = this.categoryDescription.value.trim();
    const active = this.categoryActive.checked;

    if (!this.validateForm(name)) {
      return;
    }

    try {
      this.saveBtn.disabled = true;
      this.saveBtn.textContent = 'Guardando...';

      if (this.isEditing) {
        const categoryId = parseInt(this.categoryId.value);
        const updateData: ICategoriaUpdate = {
          nombre: name,
          descripcion: description || undefined,
          activa: active
        };
        await categoriesAPI.update(categoryId, updateData);
        this.showSuccess('Categoría actualizada exitosamente');
      } else {
        const createData: ICategoriaCreate = {
          nombre: name,
          descripcion: description || undefined,
          activa: active
        };
        await categoriesAPI.create(createData);
        this.showSuccess('Categoría creada exitosamente');
      }

      this.closeModalHandler();
      await this.loadCategories();

    } catch (error: any) {
      console.error('Error guardando categoría:', error);
      this.showError(this.getErrorMessage(error));
    } finally {
      this.saveBtn.disabled = false;
      this.saveBtn.textContent = this.isEditing ? 'Actualizar' : 'Guardar';
    }
  }

  private validateForm(name: string): boolean {
    let isValid = true;
    this.clearValidationErrors();

    if (!name || name.length < 2) {
      this.showFieldError('categoryName', 'El nombre debe tener al menos 2 caracteres');
      isValid = false;
    }

    return isValid;
  }

  private showFieldError(fieldId: string, message: string): void {
    const field = document.getElementById(fieldId) as HTMLInputElement;
    const errorElement = document.getElementById(fieldId.replace('category', '') + 'Error') as HTMLElement;
    
    field.classList.add('is-invalid');
    if (errorElement) {
      errorElement.textContent = message;
    }
  }

  private clearValidationErrors(): void {
    this.categoryForm.querySelectorAll('.is-invalid').forEach(field => {
      field.classList.remove('is-invalid');
    });
    this.categoryForm.querySelectorAll('.invalid-feedback').forEach(error => {
      (error as HTMLElement).textContent = '';
    });
  }

  private async deleteCategory(categoryId: number): Promise<void> {
    const category = this.categories.find(c => c.id === categoryId);
    if (!category) return;

    if (!confirm(`¿Estás seguro de que quieres eliminar la categoría "${category.nombre}"?`)) {
      return;
    }

    try {
      await categoriesAPI.delete(categoryId);
      this.showSuccess('Categoría eliminada exitosamente');
      await this.loadCategories();
    } catch (error: any) {
      console.error('Error eliminando categoría:', error);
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
      return 'Ya existe una categoría con ese nombre.';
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
  new CategoriesPage();
});
