import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of, map, forkJoin } from 'rxjs';
import { Category, CreateCategoryDto, UpdateCategoryDto } from '../models/category.model';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);

  private apiUrl = 'http://localhost:3000/categories';

  // Signals
  categories = signal<Category[]>([]);
  loading = signal(false);

  // Computed signals
  categoryNames = computed(() => this.categories().map(c => c.name.toLowerCase()));

  loadCategories(): Observable<Category[]> {
    this.loading.set(true);
    return this.http.get<Category[]>(this.apiUrl).pipe(
      tap(categories => {
        this.categories.set(categories);
        this.loading.set(false);
      }),
      catchError(error => {
        this.loading.set(false);
        this.showError('Failed to load categories');
        return of([]);
      })
    );
  }

  createCategory(dto: CreateCategoryDto): Observable<Category> {
    const category: Omit<Category, 'id'> = {
      ...dto,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return this.http.post<Category>(this.apiUrl, category).pipe(
      tap(() => {
        this.showSuccess('Category created successfully');
      }),
      catchError(error => {
        this.showError('Failed to create category');
        throw error;
      })
    );
  }

  updateCategory(id: string, dto: UpdateCategoryDto): Observable<Category> {
    const category = {
      ...dto,
      updatedAt: new Date().toISOString()
    };

    return this.http.patch<Category>(`${this.apiUrl}/${id}`, category).pipe(
      tap(() => {
        this.showSuccess('Category updated successfully');
      }),
      catchError(error => {
        this.showError('Failed to update category');
        throw error;
      })
    );
  }

  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.showSuccess('Category deleted successfully');
      }),
      catchError(error => {
        this.showError('Failed to delete category');
        throw error;
      })
    );
  }

  // Check if category name is unique
  isCategoryNameUnique(name: string, excludeId?: string): Observable<boolean> {
    return this.http.get<Category[]>(this.apiUrl).pipe(
      map(categories => {
        const lowerName = name.toLowerCase().trim();
        const isDuplicate = categories.some(c => {
          const isSameName = c.name.toLowerCase().trim() === lowerName;
          const isDifferentId = c.id !== excludeId;
          console.log('Checking category:', c.name, 'ID:', c.id, 'excludeId:', excludeId, 'isSameName:', isSameName, 'isDifferentId:', isDifferentId);
          return isSameName && isDifferentId;
        });
        console.log('Name:', name, 'isDuplicate:', isDuplicate, 'returning isUnique:', !isDuplicate);
        return !isDuplicate;
      })
    );
  }

  // Check if category has associated products
  getCategoryProductCount(categoryName: string): Observable<number> {
    return this.http.get<any[]>('http://localhost:3000/products').pipe(
      map(products => products.filter(p => p.category === categoryName).length),
      catchError(() => of(0))
    );
  }

  // Check multiple categories for associated products
  getCategoriesWithProducts(categories: Category[]): Observable<{ category: Category; count: number }[]> {
    return this.http.get<any[]>('http://localhost:3000/products').pipe(
      map(products => {
        return categories.map(category => ({
          category,
          count: products.filter(p => p.category === category.name).length
        }));
      }),
      catchError(() => of(categories.map(c => ({ category: c, count: 0 }))))
    );
  }

  // Bulk create categories
  bulkCreateCategories(categories: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>[]): Observable<Category[]> {
    const requests = categories.map(category => {
      const newCategory: Category = {
        ...category,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      return this.http.post<Category>(this.apiUrl, newCategory);
    });

    if (requests.length === 0) {
      return of([]);
    }

    return forkJoin(requests).pipe(
      tap((importedCategories) => {
        this.showSuccess(`${importedCategories.length} catégorie(s) importée(s) avec succès`);
        this.loadCategories().subscribe();
      }),
      catchError(error => {
        this.showError('Erreur lors de l\'import de certaines catégories');
        throw error;
      })
    );
  }

  refreshCategories(): void {
    this.loadCategories().subscribe();
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }
}
