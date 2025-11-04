import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Product } from '../models/product.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError, tap, forkJoin, Observable, of } from 'rxjs';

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
  private sortSignal = signal<{ field: string; direction: 'asc' | 'desc' | '' }>({ 
    field: 'name', 
    direction: 'asc' 
  });

  // Computed pour le filtrage
  filteredProducts = computed(() => {
    const products = this.productsSignal();
    const search = this.searchSignal().toLowerCase();
    
    if (!search) return products;
    
    return products.filter(product => 
      product.name.toLowerCase().includes(search) ||
      product.status.toLowerCase().includes(search)
    );
  });

  // Computed pour le tri
  sortedProducts = computed(() => {
    const products = this.filteredProducts();
    const { field, direction } = this.sortSignal();
    
    if (!direction) return products;
    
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

  // Opérations CRUD
  loadProducts() {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    
    this.http.get<Product[]>(this.API_URL).pipe(
      tap(products => {
        this.productsSignal.set(products);
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        this.errorSignal.set('Failed to load products');
        this.loadingSignal.set(false);
        this.showError('Failed to load products');
        return throwError(() => error);
      })
    ).subscribe();
  }

  createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
    const newProduct: Product = {
      ...product,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.http.post<Product>(this.API_URL, newProduct).pipe(
      tap(() => {
        this.showSuccess('Product created successfully');
        this.loadProducts(); // Recharger la liste
      }),
      catchError(error => {
        this.showError('Failed to create product');
        return throwError(() => error);
      })
    ).subscribe();
  }

  updateProduct(id: string, updates: Partial<Product>) {
    this.http.patch<Product>(`${this.API_URL}/${id}`, {
      ...updates,
      updatedAt: new Date().toISOString()
    }).pipe(
      tap(() => {
        this.showSuccess('Product updated successfully');
        this.loadProducts(); // Recharger la liste
      }),
      catchError(error => {
        this.showError('Failed to update product');
        return throwError(() => error);
      })
    ).subscribe();
  }

  deleteProduct(id: string) {
    this.http.delete(`${this.API_URL}/${id}`).pipe(
      tap(() => {
        this.showSuccess('Product deleted successfully');
        this.loadProducts(); // Recharger la liste
      }),
      catchError(error => {
        this.showError('Failed to delete product');
        return throwError(() => error);
      })
    ).subscribe();
  }

  // Bulk create products
  bulkCreateProducts(products: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]): Observable<Product[]> {
    const requests = products.map(product => {
      const newProduct: Product = {
        ...product,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      return this.http.post<Product>(this.API_URL, newProduct);
    });

    if (requests.length === 0) {
      return of([]);
    }

    return forkJoin(requests).pipe(
      tap((importedProducts) => {
        this.showSuccess(`${importedProducts.length} produit(s) importé(s) avec succès`);
        this.loadProducts();
      }),
      catchError(error => {
        this.showError('Erreur lors de l\'import de certains produits');
        return throwError(() => error);
      })
    );
  }

  // Méthodes utilitaires
  refreshProducts() {
    this.loadProducts();
  }

  private showSuccess(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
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
