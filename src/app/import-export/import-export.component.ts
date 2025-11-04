import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';
import { ImportExportService } from '../services/import-export.service';
import { ProductService } from '../services/product.service';
import { CategoryService } from '../services/category.service';
import { ImportPreviewDialogComponent } from '../components/import-preview-dialog/import-preview-dialog.component';
import { Product } from '../models/product.model';
import { Category } from '../models/category.model';

@Component({
  selector: 'app-import-export',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    TranslateModule
  ],
  template: `
    <div class="import-export-container">
      <mat-card class="header-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>import_export</mat-icon>
            {{ 'IMPORT_EXPORT.TITLE' | translate }}
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p>{{ 'IMPORT_EXPORT.SUBTITLE' | translate }}</p>
        </mat-card-content>
      </mat-card>

      <mat-tab-group>
        <!-- Onglet Produits -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>inventory_2</mat-icon>
            {{ 'IMPORT_EXPORT.TABS.PRODUCTS' | translate }}
          </ng-template>

          <div class="tab-content">
            <!-- Export Produits -->
            <mat-card class="action-card">
              <mat-card-header>
                <mat-card-title>
                  <mat-icon>file_download</mat-icon>
                  {{ 'IMPORT_EXPORT.EXPORT.TITLE_PRODUCTS' | translate }}
                </mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <p>{{ 'IMPORT_EXPORT.EXPORT.DESCRIPTION_PRODUCTS' | translate:{ count: productCount() } }}</p>
                <div class="button-group">
                  <button mat-raised-button color="primary" (click)="exportProductsCSV()">
                    <mat-icon>description</mat-icon>
                    {{ 'IMPORT_EXPORT.EXPORT.BTN_CSV' | translate }}
                  </button>
                  <button mat-raised-button color="accent" (click)="exportProductsJSON()">
                    <mat-icon>code</mat-icon>
                    {{ 'IMPORT_EXPORT.EXPORT.BTN_JSON' | translate }}
                  </button>
                </div>
              </mat-card-content>
            </mat-card>

            <!-- Import Produits -->
            <mat-card class="action-card">
              <mat-card-header>
                <mat-card-title>
                  <mat-icon>file_upload</mat-icon>
                  {{ 'IMPORT_EXPORT.IMPORT.TITLE_PRODUCTS' | translate }}
                </mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <p>{{ 'IMPORT_EXPORT.IMPORT.DESCRIPTION_PRODUCTS' | translate }}</p>
                <div class="upload-area"
                     (dragover)="onDragOver($event)"
                     (drop)="onDrop($event, 'products')"
                     (click)="fileInput.click()">
                  <mat-icon>cloud_upload</mat-icon>
                  <p>{{ 'IMPORT_EXPORT.IMPORT.DRAG_DROP' | translate }}</p>
                  <p class="hint">{{ 'IMPORT_EXPORT.IMPORT.OR_CLICK' | translate }}</p>
                  <input #fileInput
                         type="file"
                         accept=".csv,.json"
                         (change)="onFileSelected($event, 'products')"
                         style="display: none;">
                </div>
                <div class="button-group">
                  <button mat-stroked-button (click)="fileInput.click()">
                    <mat-icon>attach_file</mat-icon>
                    {{ 'IMPORT_EXPORT.IMPORT.BTN_SELECT' | translate }}
                  </button>
                </div>
              </mat-card-content>
            </mat-card>
          </div>
        </mat-tab>

        <!-- Onglet Catégories -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>category</mat-icon>
            {{ 'IMPORT_EXPORT.TABS.CATEGORIES' | translate }}
          </ng-template>

          <div class="tab-content">
            <!-- Export Catégories -->
            <mat-card class="action-card">
              <mat-card-header>
                <mat-card-title>
                  <mat-icon>file_download</mat-icon>
                  {{ 'IMPORT_EXPORT.EXPORT.TITLE_CATEGORIES' | translate }}
                </mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <p>{{ 'IMPORT_EXPORT.EXPORT.DESCRIPTION_CATEGORIES' | translate:{ count: categoryCount() } }}</p>
                <div class="button-group">
                  <button mat-raised-button color="primary" (click)="exportCategoriesCSV()">
                    <mat-icon>description</mat-icon>
                    {{ 'IMPORT_EXPORT.EXPORT.BTN_CSV' | translate }}
                  </button>
                  <button mat-raised-button color="accent" (click)="exportCategoriesJSON()">
                    <mat-icon>code</mat-icon>
                    {{ 'IMPORT_EXPORT.EXPORT.BTN_JSON' | translate }}
                  </button>
                </div>
              </mat-card-content>
            </mat-card>

            <!-- Import Catégories -->
            <mat-card class="action-card">
              <mat-card-header>
                <mat-card-title>
                  <mat-icon>file_upload</mat-icon>
                  {{ 'IMPORT_EXPORT.IMPORT.TITLE_CATEGORIES' | translate }}
                </mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <p>{{ 'IMPORT_EXPORT.IMPORT.DESCRIPTION_CATEGORIES' | translate }}</p>
                <div class="upload-area"
                     (dragover)="onDragOver($event)"
                     (drop)="onDrop($event, 'categories')"
                     (click)="categoryFileInput.click()">
                  <mat-icon>cloud_upload</mat-icon>
                  <p>{{ 'IMPORT_EXPORT.IMPORT.DRAG_DROP' | translate }}</p>
                  <p class="hint">{{ 'IMPORT_EXPORT.IMPORT.OR_CLICK' | translate }}</p>
                  <input #categoryFileInput
                         type="file"
                         accept=".csv,.json"
                         (change)="onFileSelected($event, 'categories')"
                         style="display: none;">
                </div>
                <div class="button-group">
                  <button mat-stroked-button (click)="categoryFileInput.click()">
                    <mat-icon>attach_file</mat-icon>
                    {{ 'IMPORT_EXPORT.IMPORT.BTN_SELECT' | translate }}
                  </button>
                </div>
              </mat-card-content>
            </mat-card>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .import-export-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header-card {
      margin-bottom: 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .header-card mat-card-header {
      margin-bottom: 16px;
    }

    .header-card mat-card-title {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 28px;
      margin: 0;
    }

    .header-card mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .tab-content {
      padding: 24px 0;
      display: grid;
      gap: 24px;
    }

    .action-card {
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .action-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .action-card mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #667eea;
      margin-bottom: 16px;
    }

    .action-card mat-card-content p {
      margin-bottom: 16px;
      color: #666;
    }

    .button-group {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .upload-area {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 40px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s;
      margin-bottom: 16px;
    }

    .upload-area:hover {
      border-color: #667eea;
      background: rgba(102, 126, 234, 0.05);
    }

    .upload-area mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #667eea;
      margin-bottom: 16px;
    }

    .upload-area p {
      margin: 8px 0;
      font-size: 16px;
      color: #333;
    }

    .upload-area .hint {
      font-size: 14px;
      color: #999;
    }

    ::ng-deep .mat-tab-label {
      min-width: 160px !important;
    }

    ::ng-deep .mat-tab-label-content {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    button {
      min-width: 160px;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .import-export-container {
        padding: 12px;
      }

      .header-card mat-card-title {
        font-size: 20px;
        flex-wrap: wrap;
      }

      .header-card mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
      }

      .tab-content {
        padding: 16px 0;
        gap: 16px;
      }

      .upload-area {
        padding: 24px 16px;
      }

      .upload-area mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
      }

      .button-group {
        flex-direction: column;

        button {
          width: 100%;
        }
      }

      ::ng-deep .mat-tab-label {
        min-width: 120px !important;
        font-size: 14px;
      }
    }

    @media (max-width: 480px) {
      .import-export-container {
        padding: 8px;
      }

      .header-card {
        margin-bottom: 16px;
      }

      .header-card mat-card-title {
        font-size: 18px;
      }

      .header-card mat-card-content p {
        font-size: 14px;
      }

      .action-card mat-card-title {
        font-size: 16px;
      }

      .upload-area {
        padding: 20px 12px;
      }

      .upload-area mat-icon {
        font-size: 40px;
        width: 40px;
        height: 40px;
      }

      .upload-area p {
        font-size: 14px;
      }

      .upload-area .hint {
        font-size: 12px;
      }

      button {
        min-width: 100%;
        font-size: 14px;
      }

      ::ng-deep .mat-tab-label {
        min-width: 100px !important;
        font-size: 12px;
        padding: 0 8px;
      }
    }
  `]
})
export class ImportExportComponent {
  private importExportService = inject(ImportExportService);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  productCount = computed(() => this.productService.products().length);
  categoryCount = computed(() => this.categoryService.categories().length);

  // Export Produits
  exportProductsCSV(): void {
    this.importExportService.exportProductsToCSV(this.productService.products());
  }

  exportProductsJSON(): void {
    this.importExportService.exportProductsToJSON(this.productService.products());
  }

  // Export Catégories
  exportCategoriesCSV(): void {
    this.importExportService.exportCategoriesToCSV(this.categoryService.categories());
  }

  exportCategoriesJSON(): void {
    this.importExportService.exportCategoriesToJSON(this.categoryService.categories());
  }

  // Import
  onFileSelected(event: Event, type: 'products' | 'categories'): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.processFile(input.files[0], type);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onDrop(event: DragEvent, type: 'products' | 'categories'): void {
    event.preventDefault();
    event.stopPropagation();

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFile(files[0], type);
    }
  }

  private async processFile(file: File, type: 'products' | 'categories'): Promise<void> {
    if (type === 'products') {
      try {
        let parsedProducts: Partial<Product>[] = [];

        if (file.name.endsWith('.json')) {
          parsedProducts = await this.importExportService.importProductsFromJSON(file);
        } else if (file.name.endsWith('.csv')) {
          parsedProducts = await this.importExportService.importProductsFromCSV(file);
        }

        if (parsedProducts && parsedProducts.length > 0) {
          // Validate products
          const validatedProducts = this.importExportService.validateProducts(
            parsedProducts,
            this.productService.products()
          );

          // Open preview dialog
          const dialogRef = this.dialog.open(ImportPreviewDialogComponent, {
            width: '90vw',
            maxWidth: '1200px',
            data: {
              items: validatedProducts,
              type: 'products',
              existingItems: this.productService.products()
            },
            disableClose: true
          });

          dialogRef.afterClosed().subscribe(result => {
            if (result && result.confirmed) {
              this.importProducts(result.newItems, result.duplicates, result.replaceExisting);
            }
          });
        }
      } catch (error) {
        console.error('Erreur lors du parsing:', error);
      }
    } else {
      try {
        let parsedCategories: Partial<Category>[] = [];

        if (file.name.endsWith('.json')) {
          const content = await this.readFileAsText(file);
          parsedCategories = JSON.parse(content) as Partial<Category>[];
        } else if (file.name.endsWith('.csv')) {
          // TODO: Implement CSV parsing for categories
          console.log('CSV import for categories not yet implemented');
          return;
        }

        if (parsedCategories && parsedCategories.length > 0) {
          // Validate categories
          const validatedCategories = this.importExportService.validateCategories(
            parsedCategories,
            this.categoryService.categories()
          );

          // Open preview dialog
          const dialogRef = this.dialog.open(ImportPreviewDialogComponent, {
            width: '90vw',
            maxWidth: '1200px',
            data: {
              items: validatedCategories,
              type: 'categories',
              existingItems: this.categoryService.categories()
            },
            disableClose: true
          });

          dialogRef.afterClosed().subscribe(result => {
            if (result && result.confirmed) {
              this.importCategories(result.newItems, result.duplicates, result.replaceExisting);
            }
          });
        }
      } catch (error) {
        console.error('Erreur lors du parsing:', error);
      }
    }
  }

  private readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  }

  private importProducts(newItems: Partial<Product>[], duplicates: Partial<Product>[], replaceExisting: boolean): void {
    let imported = 0;
    let updated = 0;

    // Import new items
    if (newItems.length > 0) {
      this.productService.bulkCreateProducts(newItems as Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]).subscribe({
        next: (createdProducts) => {
          imported = createdProducts.length;

          // Handle duplicates
          if (duplicates.length > 0) {
            if (replaceExisting) {
              // Update existing products
              this.updateDuplicateProducts(duplicates).then(count => {
                updated = count;
                this.finalizeProductImport(imported, updated);
              });
            } else {
              // Force create duplicates (will create new entries with same name)
              this.productService.bulkCreateProducts(duplicates as Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]).subscribe({
                next: (duplicateProducts) => {
                  imported += duplicateProducts.length;
                  this.finalizeProductImport(imported, updated);
                },
                error: (error) => {
                  console.error('Erreur lors de l\'import des doublons:', error);
                  this.finalizeProductImport(imported, updated);
                }
              });
            }
          } else {
            this.finalizeProductImport(imported, updated);
          }
        },
        error: (error) => {
          console.error('Erreur lors de l\'import:', error);
          this.showError('Erreur lors de l\'import des produits');
        }
      });
    } else if (duplicates.length > 0) {
      // Only duplicates selected
      if (replaceExisting) {
        this.updateDuplicateProducts(duplicates).then(count => {
          updated = count;
          this.finalizeProductImport(imported, updated);
        });
      } else {
        // Force create duplicates
        this.productService.bulkCreateProducts(duplicates as Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]).subscribe({
          next: (duplicateProducts) => {
            imported = duplicateProducts.length;
            this.finalizeProductImport(imported, updated);
          },
          error: (error) => {
            console.error('Erreur lors de l\'import des doublons:', error);
            this.showError('Erreur lors de l\'import des doublons');
          }
        });
      }
    } else {
      this.showError('Aucun élément sélectionné pour l\'import');
    }
  }

  private async updateDuplicateProducts(duplicates: Partial<Product>[]): Promise<number> {
    let updated = 0;
    const existingProducts = this.productService.products();

    for (const duplicate of duplicates) {
      const existing = existingProducts.find(p => p.name === duplicate.name);
      if (existing) {
        try {
          await this.updateProductSync(existing.id, duplicate);
          updated++;
        } catch (error) {
          console.error(`Erreur lors de la mise à jour de ${duplicate.name}:`, error);
        }
      }
    }

    return updated;
  }

  // Méthode helper pour mettre à jour un produit de façon synchrone
  private updateProductSync(id: string, updates: Partial<Product>): Promise<void> {
    return new Promise((resolve, reject) => {
      this.productService.updateProduct(id, updates);
      // Attendre un court instant pour que la mise à jour soit effectuée
      setTimeout(() => resolve(), 100);
    });
  }

  private finalizeProductImport(imported: number, updated: number): void {
    this.productService.loadProducts();

    let message = '';
    if (imported > 0 && updated > 0) {
      message = `${imported} produit(s) créé(s) et ${updated} produit(s) mis à jour`;
    } else if (imported > 0) {
      message = `${imported} produit(s) importé(s) avec succès`;
    } else if (updated > 0) {
      message = `${updated} produit(s) mis à jour avec succès`;
    } else {
      message = 'Aucun produit importé';
    }

    this.showSuccess(message);
  }

  private importCategories(newItems: Partial<Category>[], duplicates: Partial<Category>[], replaceExisting: boolean): void {
    let imported = 0;
    let updated = 0;

    // Import new items
    if (newItems.length > 0) {
      this.categoryService.bulkCreateCategories(newItems as Omit<Category, 'id' | 'createdAt' | 'updatedAt'>[]).subscribe({
        next: (createdCategories) => {
          imported = createdCategories.length;

          // Handle duplicates
          if (duplicates.length > 0) {
            if (replaceExisting) {
              // Update existing categories
              this.updateDuplicateCategories(duplicates).then(count => {
                updated = count;
                this.finalizeCategoryImport(imported, updated);
              });
            } else {
              // Force create duplicates (will create new entries with same name)
              this.categoryService.bulkCreateCategories(duplicates as Omit<Category, 'id' | 'createdAt' | 'updatedAt'>[]).subscribe({
                next: (duplicateCategories) => {
                  imported += duplicateCategories.length;
                  this.finalizeCategoryImport(imported, updated);
                },
                error: (error) => {
                  console.error('Erreur lors de l\'import des doublons:', error);
                  this.finalizeCategoryImport(imported, updated);
                }
              });
            }
          } else {
            this.finalizeCategoryImport(imported, updated);
          }
        },
        error: (error) => {
          console.error('Erreur lors de l\'import:', error);
          this.showError('Erreur lors de l\'import des catégories');
        }
      });
    } else if (duplicates.length > 0) {
      // Only duplicates selected
      if (replaceExisting) {
        this.updateDuplicateCategories(duplicates).then(count => {
          updated = count;
          this.finalizeCategoryImport(imported, updated);
        });
      } else {
        // Force create duplicates
        this.categoryService.bulkCreateCategories(duplicates as Omit<Category, 'id' | 'createdAt' | 'updatedAt'>[]).subscribe({
          next: (duplicateCategories) => {
            imported = duplicateCategories.length;
            this.finalizeCategoryImport(imported, updated);
          },
          error: (error) => {
            console.error('Erreur lors de l\'import des doublons:', error);
            this.showError('Erreur lors de l\'import des doublons');
          }
        });
      }
    } else {
      this.showError('Aucun élément sélectionné pour l\'import');
    }
  }

  private async updateDuplicateCategories(duplicates: Partial<Category>[]): Promise<number> {
    let updated = 0;
    const existingCategories = this.categoryService.categories();

    for (const duplicate of duplicates) {
      const existing = existingCategories.find(c => c.name === duplicate.name);
      if (existing) {
        try {
          await this.categoryService.updateCategory(existing.id, duplicate as any).toPromise();
          updated++;
        } catch (error) {
          console.error(`Erreur lors de la mise à jour de ${duplicate.name}:`, error);
        }
      }
    }

    return updated;
  }

  private finalizeCategoryImport(imported: number, updated: number): void {
    this.categoryService.refreshCategories();

    let message = '';
    if (imported > 0 && updated > 0) {
      message = `${imported} catégorie(s) créée(s) et ${updated} catégorie(s) mise(s) à jour`;
    } else if (imported > 0) {
      message = `${imported} catégorie(s) importée(s) avec succès`;
    } else if (updated > 0) {
      message = `${updated} catégorie(s) mise(s) à jour avec succès`;
    } else {
      message = 'Aucune catégorie importée';
    }

    this.showSuccess(message);
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    });
  }
}
