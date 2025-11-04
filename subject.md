# 🚀 Guide Complet : Application CRUD avec Angular 18 & Material

## 📋 Architecture de l'Application

```mermaid
%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#f3f9ff',
    'primaryTextColor': '#0d47a1',
    'primaryBorderColor': '#2196f3',
    'lineColor': '#42a5f5',
    'fillType0': '#e3f2fd',
    'fillType1': '#bbdefb',
    'fillType2': '#90caf9'
  }
}}%%
flowchart TD
    A[Angular App v18] --> B[Product Management Module]
    B --> C[Signal-Based Services]
    B --> D[Material Components]
    B --> E[Reactive Forms]
    
    C --> F[Product Signals]
    C --> G[Linked Signals]
    C --> H[Resources API]
    C --> I[Effects]
    
    D --> J[Data Table]
    D --> K[Form Fields]
    D --> L[Snackbar]
    D --> M[Dialog]
    
    E --> N[Validation]
    E --> O[Dynamic Forms]
    
    F --> P[JSON Server]
    G --> P
    H --> P
    
    style A fill:#f3f9ff,stroke:#2196f3,color:#0d47a1
    style B fill:#e3f2fd,stroke:#2196f3,color:#0d47a1
    style C fill:#bbdefb,stroke:#2196f3,color:#0d47a1
    style D fill:#90caf9,stroke:#2196f3,color:#ffffff
```

## 🛠️ Étape 1 : Configuration du Projet

### Installation et Dépendances

```bash
# Créer un nouveau projet Angular 18
ng new product-crud --standalone false --style scss --routing true

# Ajouter Angular Material
ng add @angular/material

# Installer JSON Server
npm install json-server --save-dev

# Autres dépendances utiles
npm install uuid @types/uuid
```

### Configuration de JSON Server

Créez un fichier `db.json` à la racine :

```json
{
  "products": []
}
```

Ajoutez au `package.json` :

```json
"scripts": {
  "json-server": "json-server --watch db.json --port 3000"
}
```

## 📊 Étape 2 : Modèle et Services avec Signals

### Product Model

```typescript
// src/app/models/product.model.ts
export interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number;
  status: 'active' | 'inactive' | 'discontinued';
  createdAt: Date;
  updatedAt: Date;
}
```

### Service avec Signals Avancés

```typescript
// src/app/services/product.service.ts
import { Injectable, signal, computed, resource, linkedSignal, effect, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Product } from '../models/product.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);
  private readonly API_URL = 'http://localhost:3000/products';

  // Signaux de base
  private productsSignal = signal<Product[]>([]);
  private loadingSignal = signal(false);
  private errorSignal = signal<string | null>(null);
  private searchSignal = signal('');
  private paginationSignal = signal({ page: 1, pageSize: 10 });
  private sortSignal = signal({ field: 'name', direction: 'asc' });

  // Linked Signal pour le filtrage 【turn0search7】【turn0search9】
  filteredProducts = linkedSignal({
    source: () => ({
      products: this.productsSignal(),
      search: this.searchSignal()
    }),
    computation: ({ products, search }, previous) => {
      if (!search) return products;
      
      return products.filter(product => 
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.status.toLowerCase().includes(search.toLowerCase())
      );
    }
  });

  // Computed pour le tri
  sortedProducts = computed(() => {
    const products = this.filteredProducts();
    const { field, direction } = this.sortSignal();
    
    return [...products].sort((a, b) => {
      const aValue = a[field as keyof Product];
      const bValue = b[field as keyof Product];
      
      if (direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  });

  // Computed pour la pagination
  paginatedProducts = computed(() => {
    const products = this.sortedProducts();
    const { page, pageSize } = this.paginationSignal();
    
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    return products.slice(startIndex, endIndex);
  });

  // Resource pour les opérations asynchrones 【turn0search9】
  productsResource = resource({
    request: () => ({}),
    loader: () => {
      this.loadingSignal.set(true);
      this.errorSignal.set(null);
      
      return this.http.get<Product[]>(this.API_URL).pipe(
        catchError(error => {
          this.errorSignal.set('Failed to load products');
          this.loadingSignal.set(false);
          return throwError(() => error);
        })
      );
    }
  });

  // Effects pour les effets de bord
  constructor() {
    effect(() => {
      const value = this.productsResource.value();
      if (value) {
        this.productsSignal.set(value);
        this.loadingSignal.set(false);
      }
    });

    effect(() => {
      const error = this.productsResource.error();
      if (error) {
        this.showError('Failed to load products');
        this.loadingSignal.set(false);
      }
    });
  }

  // Opérations CRUD
  createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
    const newProduct: Product = {
      ...product,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return this.http.post<Product>(this.API_URL, newProduct).pipe(
      catchError(error => {
        this.showError('Failed to create product');
        return throwError(() => error);
      })
    );
  }

  updateProduct(id: string, updates: Partial<Product>) {
    return this.http.patch<Product>(`${this.API_URL}/${id}`, {
      ...updates,
      updatedAt: new Date()
    }).pipe(
      catchError(error => {
        this.showError('Failed to update product');
        return throwError(() => error);
      })
    );
  }

  deleteProduct(id: string) {
    return this.http.delete(`${this.API_URL}/${id}`).pipe(
      catchError(error => {
        this.showError('Failed to delete product');
        return throwError(() => error);
      })
    );
  }

  // Méthodes utilitaires
  refreshProducts() {
    this.productsResource.reload();
  }

  private showError(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['error-snackbar']
    });
  }

  // Getters pour les composants
  get products() { return this.productsSignal; }
  get loading() { return this.loadingSignal; }
  get error() { return this.errorSignal; }
  get search() { return this.searchSignal; }
  get pagination() { return this.paginationSignal; }
  get sort() { return this.sortSignal; }
}
```

## 🎨 Étape 3 : Composants Material Design

### Composant Liste Produits

```typescript
// src/app/components/product-list/product-list.component.ts
import { Component, inject, computed } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';
import { ProductFormComponent } from '../product-form/product-form.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="container">
      <div class="header">
        <h1>Product Management</h1>
        <button mat-raised-button color="primary" (click)="createProduct()">
          <mat-icon>add</mat-icon>
          Add Product
        </button>
      </div>

      <div class="search-section">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Search products</mat-label>
          <input matInput 
                 placeholder="Search by name or status" 
                 [value]="productService.search()"
                 (input)="updateSearch($event)">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
      </div>

      <div class="table-container">
        <table mat-table [dataSource]="paginatedProducts()" matSort (matSortChange)="sortData($event)">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
            <td mat-cell *matCellDef="let product">{{ product.name }}</td>
          </ng-container>

          <ng-container matColumnDef="price">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Price</th>
            <td mat-cell *matCellDef="let product">${{ product.price | number }}</td>
          </ng-container>

          <ng-container matColumnDef="quantity">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Quantity</th>
            <td mat-cell *matCellDef="let product">{{ product.quantity }}</td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
            <td mat-cell *matCellDef="let product">
              <span class="status-badge" [ngClass]="'status-' + product.status">
                {{ product.status }}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let product">
              <button mat-icon-button color="primary" (click)="editProduct(product)">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteProduct(product.id)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>

        <div class="loading-overlay" *ngIf="productService.loading()">
          <mat-spinner></mat-spinner>
        </div>
      </div>

      <mat-paginator 
        [length]="totalItems()"
        [pageSize]="pageSize()"
        [pageSizeOptions]="[5, 10, 20, 50]"
        (page)="updatePagination($event)"
        showFirstLastButtons>
      </mat-paginator>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .search-section {
      margin-bottom: 20px;
    }

    .search-field {
      width: 100%;
      max-width: 400px;
    }

    .table-container {
      position: relative;
      min-height: 400px;
    }

    .loading-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.8);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 10;
    }

    .status-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
    }

    .status-active {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-inactive {
      background: #fff3e0;
      color: #ef6c00;
    }

    .status-discontinued {
      background: #ffebee;
      color: #c62828;
    }

    @media (max-width: 768px) {
      .header {
        flex-direction: column;
        gap: 16px;
        align-items: stretch;
      }

      .search-field {
        max-width: none;
      }

      table {
        font-size: 14px;
      }
    }
  `]
})
export class ProductListComponent {
  private productService = inject(ProductService);
  private dialog = inject(MatDialog);

  displayedColumns = ['name', 'price', 'quantity', 'status', 'actions'];

  paginatedProducts = this.productService.paginatedProducts;
  totalItems = computed(() => this.productService.sortedProducts().length);
  pageSize = computed(() => this.productService.pagination().pageSize);

  updateSearch(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.productService.search.set(value);
  }

  updatePagination(event: any) {
    this.productService.pagination.set({
      page: event.pageIndex + 1,
      pageSize: event.pageSize
    });
  }

  sortData(sort: Sort) {
    this.productService.sort.set({
      field: sort.active,
      direction: sort.direction
    });
  }

  createProduct() {
    const dialogRef = this.dialog.open(ProductFormComponent, {
      width: '600px',
      data: { mode: 'create' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.productService.createProduct(result).subscribe({
          next: () => {
            this.productService.refreshProducts();
          }
        });
      }
    });
  }

  editProduct(product: Product) {
    const dialogRef = this.dialog.open(ProductFormComponent, {
      width: '600px',
      data: { mode: 'edit', product }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.productService.updateProduct(product.id, result).subscribe({
          next: () => {
            this.productService.refreshProducts();
          }
        });
      }
    });
  }

  deleteProduct(id: string) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.productService.refreshProducts();
        }
      });
    }
  }
}
```

### Composant Formulaire avec Validation

```typescript
// src/app/components/product-form/product-form.component.ts
import { Component, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <form [formGroup]="productForm" (ngSubmit)="onSubmit()">
      <h2 mat-dialog-title>
        {{ data.mode === 'create' ? 'Create New Product' : 'Edit Product' }}
      </h2>
      
      <mat-dialog-content>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Product Name</mat-label>
            <input matInput formControlName="name" placeholder="Enter product name">
            <mat-error *ngIf="productForm.get('name')?.hasError('required')">
              Product name is required
            </mat-error>
            <mat-error *ngIf="productForm.get('name')?.hasError('minlength')">
              Name must be at least 3 characters
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Price</mat-label>
            <input matInput type="number" formControlName="price" placeholder="0.00">
            <mat-error *ngIf="productForm.get('price')?.hasError('required')">
              Price is required
            </mat-error>
            <mat-error *ngIf="productForm.get('price')?.hasError('min')">
              Price must be greater than 0
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Quantity</mat-label>
            <input matInput type="number" formControlName="quantity" placeholder="0">
            <mat-error *ngIf="productForm.get('quantity')?.hasError('required')">
              Quantity is required
            </mat-error>
            <mat-error *ngIf="productForm.get('quantity')?.hasError('min')">
              Quantity must be at least 0
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Status</mat-label>
            <mat-select formControlName="status">
              <mat-option value="active">Active</mat-option>
              <mat-option value="inactive">Inactive</mat-option>
              <mat-option value="discontinued">Discontinued</mat-option>
            </mat-select>
            <mat-error *ngIf="productForm.get('status')?.hasError('required')">
              Status is required
            </mat-error>
          </mat-form-field>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary" 
                type="submit" 
                [disabled]="productForm.invalid">
          {{ data.mode === 'create' ? 'Create' : 'Update' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 16px;
    }

    mat-form-field {
      width: 100%;
    }

    @media (max-width: 600px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProductFormComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ProductFormComponent>);

  data = input<{ mode: 'create' | 'edit'; product?: Product }>();

  productForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    quantity: [0, [Validators.required, Validators.min(0)]],
    status: ['active', Validators.required]
  });

  ngOnInit() {
    if (this.data().mode === 'edit' && this.data().product) {
      this.productForm.patchValue(this.data().product!);
    }
  }

  onSubmit() {
    if (this.productForm.valid) {
      this.dialogRef.close(this.productForm.value);
    }
  }

  onCancel() {
    this.dialogRef.close();
  }
}
```

## 🔧 Étape 4 : Gestion des Erreurs et Notifications

### Service de Notification Global

```typescript
// src/app/services/notification.service.ts
import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  constructor(private snackBar: MatSnackBar) {}

  showSuccess(message: string, duration = 3000) {
    this.snackBar.open(message, 'Close', {
      duration,
      panelClass: ['success-snackbar']
    });
  }

  showError(message: string, duration = 5000) {
    this.snackBar.open(message, 'Close', {
      duration,
      panelClass: ['error-snackbar']
    });
  }

  showInfo(message: string, duration = 3000) {
    this.snackBar.open(message, 'Close', {
      duration,
      panelClass: ['info-snackbar']
    });
  }
}
```

### Global Error Handler

```typescript
// src/app/services/error-handler.service.ts
import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
```

## 🎯 Étape 5 : App Component Principal

```typescript
// src/app/app.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { ProductListComponent } from './components/product-list/product-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    BrowserAnimationsModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    ProductListComponent
  ],
  template: `
    <div class="app-container">
      <header class="app-header">
        <h1>Product Management System</h1>
        <p>Angular 18 with Signals & Material Design</p>
      </header>
      
      <main class="app-main">
        <app-product-list></app-product-list>
      </main>
      
      <footer class="app-footer">
        <p>&copy; 2025 Product Management. Built with Angular 18.</p>
      </footer>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .app-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 2rem;
      text-align: center;
    }

    .app-header h1 {
      margin: 0;
      font-size: 2.5rem;
      font-weight: 300;
    }

    .app-header p {
      margin: 0.5rem 0 0 0;
      opacity: 0.9;
    }

    .app-main {
      flex: 1;
      background: #f5f5f5;
    }

    .app-footer {
      background: #333;
      color: white;
      text-align: center;
      padding: 1rem;
    }

    @media (max-width: 768px) {
      .app-header h1 {
        font-size: 2rem;
      }
    }
  `]
})
export class AppComponent {
  title = 'product-management';
}
```

## 📊 Tableau Comparatif des Features Signals

| Feature | Description | Cas d'Usage |
|---------|-------------|-------------|
| **Signal** | État réactif de base | Simple état comme terme de recherche |
| **Computed** | Valeur dérivée en lecture seule | Total count, filtered data |
| **Linked Signal** | Valeur dérivée inscriptible 【turn0search7】【turn0search9】 | Champs de formulaire avec calculs |
| **Resource** | Opérations async avec états | Appels API à JSON Server |
| **Effect** | Gestion des effets de bord | Logging, sync localStorage |
| **Input Signal** | Entrées composant réactives | Passer données aux composants enfants |

## 🚀 Étape 6 : Lancement de l'Application

1. **Démarrer JSON Server** :
   ```bash
   npm run json-server
   ```

2. **Démarrer Angular** :
   ```bash
   ng serve
   ```

3. **Tester l'application** à `http://localhost:4200`

## 💡 Bonnes Pratiques et Améliorations

### Validation Avancée

```typescript
// src/app/validators/product.validators.ts
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function priceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    
    if (value <= 0) {
      return { invalidPrice: { value } };
    }
    
    if (value > 99999) {
      return { priceTooHigh: { value } };
    }
    
    return null;
  };
}

export function quantityValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    
    if (value < 0) {
      return { invalidQuantity: { value } };
    }
    
    if (!Number.isInteger(value)) {
      return { quantityNotInteger: { value } };
    }
    
    return null;
  };
}
```

### Design Responsive

```scss
// src/app/styles/responsive.scss
@mixin mobile {
  @media (max-width: 599px) {
    @content;
  }
}

@mixin tablet {
  @media (min-width: 600px) and (max-width: 959px) {
    @content;
  }
}

@mixin desktop {
  @media (min-width: 960px) {
    @content;
  }
}

.container {
  padding: 16px;
  
  @include tablet {
    padding: 24px;
  }
  
  @include desktop {
    padding: 32px;
    max-width: 1200px;
    margin: 0 auto;
  }
}
```

## 🎯 Fonctionnalités Avancées Possibles

1. **Optimistic Updates** : Mettre à jour l'UI immédiatement
2. **Advanced Filtering** : Filtrer par plage de prix, quantité
3. **Bulk Operations** : Sélectionner et supprimer plusieurs produits
4. **Export Features** : Exporter vers CSV/Excel
5. **Advanced Search** : Recherche plein texte avec debouncing
6. **Caching Strategy** : Implémenter le support offline
7. **WebSocket Integration** : Mises à jour en temps réel

## 🔍 Conclusion

Cette application CRUD complète démontre :

- ✅ **Signals Modernes** : Utilisation de tous les types de signals
- ✅ **Material Design** : UI professionnelle et responsive
- ✅ **Gestion des Erreurs** : Approche centralisée
- ✅ **Validation Robuste** : Formulaires réactifs validés
- ✅ **Architecture Scalable** : Code organisé et maintenable
