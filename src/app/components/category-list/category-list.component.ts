import { Component, inject, OnInit, computed, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { SelectionModel } from '@angular/cdk/collections';
import { TranslateModule } from '@ngx-translate/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CategoryService } from '../../services/category.service';
import { DuplicateDetectorService } from '../../services/duplicate-detector.service';
import { Category } from '../../models/category.model';
import { CategoryFormComponent } from '../category-form/category-form.component';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { CategoryDetailComponent } from '../category-detail/category-detail.component';
import { DuplicateManagerDialogComponent } from '../duplicate-manager-dialog/duplicate-manager-dialog.component';
import { ImportDuplicatesDialogComponent } from '../import-duplicates-dialog/import-duplicates-dialog.component';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatMenuModule,
    MatSelectModule,
    MatChipsModule,
    MatCheckboxModule,
    MatBadgeModule,
    MatTooltipModule,
    MatDividerModule
  ],
  template: `
    <!-- Input file caché pour l'import CSV -->
    <input #fileInput
           type="file"
           accept=".csv"
           style="display: none"
           (change)="onFileSelected($event)">

    <div class="container">
      <div class="header">
        <div class="title-section">
          <h1>
            <mat-icon>category</mat-icon>
            {{ 'CATEGORIES.TITLE' | translate }}
          </h1>
          <p class="subtitle">{{ 'CATEGORIES.SUBTITLE' | translate:{count: filteredCategories().length} }}</p>
        </div>
        <div class="header-actions">
          <button mat-raised-button
                  color="warn"
                  *ngIf="selection.hasValue()"
                  (click)="deleteSelected()"
                  [matBadge]="selection.selected.length"
                  matBadgeColor="accent">
            <mat-icon>delete_sweep</mat-icon>
            {{ 'CATEGORIES.DELETE_SELECTED' | translate:{count: selection.selected.length} }}
          </button>
          <button mat-raised-button color="primary" (click)="createCategory()">
            <mat-icon>add</mat-icon>
            {{ 'CATEGORIES.NEW_CATEGORY' | translate }}
          </button>
          <button mat-raised-button
                  #actionsMenuTrigger="matMenuTrigger"
                  [matMenuTriggerFor]="actionsMenu"
                  [attr.aria-label]="'COMMON.ACTIONS' | translate">
            <mat-icon>more_vert</mat-icon>
            {{ 'COMMON.ACTIONS' | translate }}
          </button>
          <mat-menu #actionsMenu="matMenu">
            <button mat-menu-item
                    (click)="manageDuplicates()"
                    [attr.aria-label]="'CATEGORIES.MANAGE_DUPLICATES' | translate">
              <mat-icon>content_copy</mat-icon>
              <span>{{ 'CATEGORIES.MANAGE_DUPLICATES' | translate }}</span>
              <span class="badge-text" *ngIf="getDuplicatesCount() > 0">({{ getDuplicatesCount() }})</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item
                    (click)="importCSV()"
                    [attr.aria-label]="'CATEGORIES.IMPORT_CSV' | translate">
              <mat-icon>upload_file</mat-icon>
              <span>{{ 'CATEGORIES.IMPORT_CSV' | translate }}</span>
            </button>
            <button mat-menu-item
                    (click)="exportCSV()"
                    [attr.aria-label]="'CATEGORIES.EXPORT_CSV' | translate">
              <mat-icon>description</mat-icon>
              <span>{{ 'CATEGORIES.EXPORT_CSV' | translate }}</span>
            </button>
            <button mat-menu-item
                    (click)="exportPDF()"
                    [attr.aria-label]="'CATEGORIES.EXPORT_PDF' | translate">
              <mat-icon>picture_as_pdf</mat-icon>
              <span>{{ 'CATEGORIES.EXPORT_PDF' | translate }}</span>
            </button>
          </mat-menu>
        </div>
      </div>

      <!-- Filters Section -->
      <div class="filters-section">
        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>{{ 'COMMON.SEARCH' | translate }}</mat-label>
          <input matInput
                 [placeholder]="'CATEGORIES.FILTERS.SEARCH_PLACEHOLDER' | translate"
                 [ngModel]="searchTerm()"
                 (ngModelChange)="searchTerm.set($event); applyFilters()">
          <mat-icon matPrefix>search</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>{{ 'CATEGORIES.FIELDS.ICONS' | translate }}</mat-label>
          <mat-select multiple [ngModel]="selectedIcons()" (ngModelChange)="selectedIcons.set($event); applyFilters()">
            <mat-option *ngFor="let icon of availableIcons" [value]="icon.value">
              <mat-icon>{{ icon.value }}</mat-icon>
              {{ icon.label }}
            </mat-option>
          </mat-select>
          <mat-icon matPrefix>insert_emoticon</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>{{ 'CATEGORIES.FIELDS.COLORS' | translate }}</mat-label>
          <mat-select multiple [ngModel]="selectedColors()" (ngModelChange)="selectedColors.set($event); applyFilters()">
            <mat-option *ngFor="let color of availableColors" [value]="color.value">
              <span class="color-preview" [style.background]="color.value"></span>
              {{ color.label }}
            </mat-option>
          </mat-select>
          <mat-icon matPrefix>palette</mat-icon>
        </mat-form-field>

        <button mat-stroked-button (click)="clearFilters()" *ngIf="hasActiveFilters()">
          <mat-icon>clear</mat-icon>
          {{ 'COMMON.RESET' | translate }}
        </button>
      </div>

      <!-- Active filters chips -->
      <div class="chips-section" *ngIf="hasActiveFilters()">
        <mat-chip-set>
          <mat-chip *ngIf="searchTerm()" (removed)="searchTerm.set(''); applyFilters()">
            {{ 'CATEGORIES.FILTERS.SEARCH_LABEL' | translate:{term: searchTerm()} }}
            <button matChipRemove><mat-icon>cancel</mat-icon></button>
          </mat-chip>
          <mat-chip *ngFor="let icon of selectedIcons()" (removed)="removeIcon(icon)">
            <mat-icon>{{ icon }}</mat-icon>
            {{ getIconLabel(icon) }}
            <button matChipRemove><mat-icon>cancel</mat-icon></button>
          </mat-chip>
          <mat-chip *ngFor="let color of selectedColors()" (removed)="removeColor(color)">
            <span class="color-chip-preview" [style.background]="color"></span>
            {{ getColorLabel(color) }}
            <button matChipRemove><mat-icon>cancel</mat-icon></button>
          </mat-chip>
        </mat-chip-set>
      </div>

      <div class="loading-overlay" *ngIf="categoryService.loading()">
        <mat-spinner></mat-spinner>
        <p>{{ 'CATEGORIES.LOADING_CATEGORIES' | translate }}</p>
      </div>

      <div class="categories-grid" *ngIf="!categoryService.loading() && paginatedCategories().length > 0">
        <mat-card *ngFor="let category of paginatedCategories()" class="category-card">
          <div class="card-checkbox">
            <mat-checkbox (click)="$event.stopPropagation()"
                          (change)="$event ? selection.toggle(category) : null"
                          [checked]="selection.isSelected(category)">
            </mat-checkbox>
          </div>

          <div class="category-header" [style.background]="category.color">
            <mat-icon>{{ category.icon }}</mat-icon>
            <h3>{{ category.name }}</h3>
          </div>

          <mat-card-content>
            <p class="description">{{ category.description }}</p>
            <div class="metadata">
              <div class="meta-item">
                <mat-icon>event</mat-icon>
                <small>{{ 'CATEGORIES.FIELDS.CREATED' | translate }}: {{ category.createdAt | date:'dd/MM/yyyy' }}</small>
              </div>
              <div class="meta-item">
                <mat-icon>update</mat-icon>
                <small>{{ 'CATEGORIES.FIELDS.UPDATED' | translate }}: {{ category.updatedAt | date:'dd/MM/yyyy' }}</small>
              </div>
            </div>
          </mat-card-content>

          <mat-card-actions>
            <button mat-icon-button [matMenuTriggerFor]="actionsMenu" [matTooltip]="'COMMON.ACTIONS' | translate">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #actionsMenu="matMenu">
              <button mat-menu-item (click)="viewCategory(category)">
                <mat-icon>visibility</mat-icon>
                <span>{{ 'COMMON.VIEW' | translate }}</span>
              </button>
              <button mat-menu-item (click)="editCategory(category)">
                <mat-icon>edit</mat-icon>
                <span>{{ 'COMMON.EDIT' | translate }}</span>
              </button>
              <mat-divider></mat-divider>
              <button mat-menu-item (click)="deleteCategory(category.id)">
                <mat-icon class="warn-icon">delete</mat-icon>
                <span class="warn-text">{{ 'COMMON.DELETE' | translate }}</span>
              </button>
            </mat-menu>
          </mat-card-actions>
        </mat-card>
      </div>

      <!-- Paginator -->
      <div class="paginator-container" *ngIf="!categoryService.loading() && filteredCategories().length > 0">
        <mat-paginator
          [length]="filteredCategories().length"
          [pageSize]="pageSize()"
          [pageSizeOptions]="pageSizeOptions"
          [pageIndex]="pageIndex()"
          (page)="onPageChange($event)"
          showFirstLastButtons>
        </mat-paginator>
      </div>

      <div class="empty-state" *ngIf="!categoryService.loading() && categoryService.categories().length === 0">
        <mat-icon>category</mat-icon>
        <h3>{{ 'CATEGORIES.NO_CATEGORIES' | translate }}</h3>
        <p>{{ 'CATEGORIES.NO_CATEGORIES_MESSAGE' | translate }}</p>
        <button mat-raised-button color="primary" (click)="createCategory()">
          <mat-icon>add</mat-icon>
          {{ 'CATEGORIES.CREATE_CATEGORY' | translate }}
        </button>
      </div>

      <div class="empty-state" *ngIf="!categoryService.loading() && categoryService.categories().length > 0 && filteredCategories().length === 0">
        <mat-icon>search_off</mat-icon>
        <h3>{{ 'CATEGORIES.NO_RESULTS' | translate }}</h3>
        <p>{{ 'CATEGORIES.NO_RESULTS_MESSAGE' | translate }}</p>
        <button mat-stroked-button (click)="clearFilters()">
          <mat-icon>clear</mat-icon>
          {{ 'COMMON.CLEAR_FILTERS' | translate }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .container {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 32px;
    }

    .title-section h1 {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0 0 8px 0;
      font-size: 32px;
      font-weight: 300;
      color: #333;
    }

    .title-section mat-icon {
      font-size: 36px;
      width: 36px;
      height: 36px;
      color: #667eea;
    }

    .subtitle {
      margin: 0;
      color: #666;
      font-size: 14px;
    }

    .header-actions {
      display: flex;
      gap: 12px;
      margin-top: 16px;
    }

    .filters-section {
      display: flex;
      gap: 16px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }

    .filter-field {
      flex: 1;
      min-width: 200px;
    }

    .chips-section {
      margin-bottom: 16px;
    }

    .color-preview {
      display: inline-block;
      width: 20px;
      height: 20px;
      border-radius: 4px;
      margin-right: 8px;
      vertical-align: middle;
      border: 1px solid #ddd;
    }

    .color-chip-preview {
      display: inline-block;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      margin-right: 6px;
      vertical-align: middle;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    mat-chip mat-icon {
      margin-right: 4px;
    }

    .loading-overlay {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 300px;
      gap: 16px;
    }

    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 24px;
      margin-bottom: 24px;
    }

    .category-card {
      transition: all 0.3s ease;
      height: 100%;
      display: flex;
      flex-direction: column;
      position: relative;
    }

    .category-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
    }

    .category-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px;
      margin: -16px -16px 16px -16px;
      color: white;
      border-radius: 4px 4px 0 0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .category-header mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .category-header h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
    }

    mat-card-content {
      padding: 16px;
      flex: 1;
    }

    .description {
      margin: 0 0 16px 0;
      color: #666;
      line-height: 1.6;
      min-height: 60px;
    }

    .metadata {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #999;
      font-size: 12px;
    }

    .meta-item mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .card-checkbox {
      position: absolute;
      top: 12px;
      right: 12px;
      z-index: 10;
      background: white;
      border-radius: 4px;
      padding: 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }

    mat-card-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 8px 16px;
      border-top: 1px solid #f0f0f0;
      margin-top: auto;
    }

    .warn-icon {
      color: #f44336;
    }

    .warn-text {
      color: #f44336;
    }

    .paginator-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 400px;
      text-align: center;
      color: #999;
      background: white;
      border-radius: 8px;
      padding: 40px;
    }

    .empty-state mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      margin-bottom: 16px;
      opacity: 0.3;
    }

    .empty-state h3 {
      margin: 0 0 8px 0;
      font-size: 24px;
      color: #666;
    }

    .empty-state p {
      margin: 0 0 24px 0;
      font-size: 16px;
    }

    @media (max-width: 1200px) {
      .categories-grid {
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      }
    }

    @media (max-width: 768px) {
      .container {
        padding: 16px;
      }

      .title-section h1 {
        font-size: 24px;
      }

      .header-actions {
        width: 100%;

        button {
          flex: 1;
        }
      }

      .categories-grid {
        grid-template-columns: 1fr;
      }

      .filters-section {
        flex-direction: column;
      }

      .filter-field {
        width: 100%;
      }
    }

    @media (max-width: 480px) {
      .category-header {
        padding: 16px;
      }

      .category-header mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
      }

      .category-header h3 {
        font-size: 18px;
      }
    }

    .badge-text {
      margin-left: 8px;
      color: #f44336;
      font-weight: 600;
    }
  `]
})
export class CategoryListComponent implements OnInit {
  @ViewChild('actionsMenuTrigger') actionsMenuTrigger!: MatMenuTrigger;
  @ViewChild('fileInput') fileInput!: any;

  categoryService = inject(CategoryService);
  duplicateDetector = inject(DuplicateDetectorService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  // Filtres (signals pour réactivité)
  searchTerm = signal('');
  selectedIcons = signal<string[]>([]);
  selectedColors = signal<string[]>([]);

  // Pagination (signals pour réactivité)
  pageSize = signal(5);
  pageIndex = signal(0);
  pageSizeOptions = [5, 10, 25, 50];

  // Sélection multiple
  selection = new SelectionModel<Category>(true, []);

  // Options disponibles pour les filtres
  availableIcons = [
    { value: 'computer', label: 'Ordinateur' },
    { value: 'headset', label: 'Casque' },
    { value: 'keyboard', label: 'Clavier' },
    { value: 'mouse', label: 'Souris' },
    { value: 'memory', label: 'Mémoire' },
    { value: 'router', label: 'Routeur' },
    { value: 'print', label: 'Imprimante' },
    { value: 'camera', label: 'Caméra' },
    { value: 'storage', label: 'Stockage' },
    { value: 'cable', label: 'Câble' }
  ];

  availableColors = [
    { value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', label: 'Violet' },
    { value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', label: 'Rose' },
    { value: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', label: 'Bleu' },
    { value: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', label: 'Vert' },
    { value: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', label: 'Orange' },
    { value: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)', label: 'Cyan' },
    { value: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', label: 'Pastel' },
    { value: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)', label: 'Rose clair' }
  ];

  // Computed signals
  filteredCategories = computed(() => {
    let categories = this.categoryService.categories();

    // Filtre par recherche
    const term = this.searchTerm();
    if (term) {
      const searchLower = term.toLowerCase();
      categories = categories.filter(c =>
        c.name.toLowerCase().includes(searchLower) ||
        c.description.toLowerCase().includes(searchLower)
      );
    }

    // Filtre par icônes (multi-sélection)
    const icons = this.selectedIcons();
    if (icons.length > 0) {
      categories = categories.filter(c => icons.includes(c.icon));
    }

    // Filtre par couleurs (multi-sélection)
    const colors = this.selectedColors();
    if (colors.length > 0) {
      categories = categories.filter(c => colors.includes(c.color));
    }

    return categories;
  });

  paginatedCategories = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    const end = start + this.pageSize();
    return this.filteredCategories().slice(start, end);
  });

  ngOnInit(): void {
    this.categoryService.loadCategories().subscribe();
  }

  applyFilters(): void {
    this.pageIndex.set(0); // Reset to first page when filters change
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedIcons.set([]);
    this.selectedColors.set([]);
    this.applyFilters();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchTerm() || this.selectedIcons().length > 0 || this.selectedColors().length > 0);
  }

  removeIcon(icon: string): void {
    const current = this.selectedIcons();
    this.selectedIcons.set(current.filter(i => i !== icon));
    this.applyFilters();
  }

  removeColor(color: string): void {
    const current = this.selectedColors();
    this.selectedColors.set(current.filter(c => c !== color));
    this.applyFilters();
  }

  getIconLabel(icon: string): string {
    const found = this.availableIcons.find(i => i.value === icon);
    return found ? found.label : icon;
  }

  getColorLabel(color: string): string {
    const found = this.availableColors.find(c => c.value === color);
    return found ? found.label : 'Couleur';
  }

  onPageChange(event: PageEvent): void {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
  }

  viewCategory(category: Category): void {
    const dialogRef = this.dialog.open(CategoryDetailComponent, {
      width: '700px',
      data: category
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'edit') {
        this.editCategory(result.category);
      }
    });
  }

  createCategory(): void {
    const dialogRef = this.dialog.open(CategoryFormComponent, {
      width: '600px',
      data: { mode: 'create' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.categoryService.createCategory(result).subscribe({
          next: () => {
            this.categoryService.refreshCategories();
          }
        });
      }
    });
  }

  editCategory(category: Category): void {
    const dialogRef = this.dialog.open(CategoryFormComponent, {
      width: '600px',
      data: { mode: 'edit', category }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.categoryService.updateCategory(category.id, result).subscribe({
          next: () => {
            this.categoryService.refreshCategories();
          }
        });
      }
    });
  }

  deleteCategory(id: string): void {
    const category = this.categoryService.categories().find(c => c.id === id);
    if (!category) return;

    // Vérifier si la catégorie a des produits attachés
    this.categoryService.getCategoryProductCount(category.name).subscribe(count => {
      if (count > 0) {
        // Afficher un message d'erreur si des produits sont attachés
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          width: '500px',
          data: {
            title: 'Impossible de supprimer',
            message: `Cette catégorie ne peut pas être supprimée car ${count} produit(s) y sont attachés. Veuillez d'abord supprimer ou réaffecter ces produits.`,
            confirmText: 'Compris',
            cancelText: '',
            type: 'warning'
          }
        });
        return;
      }

      // Aucun produit attaché, procéder à la suppression
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        width: '450px',
        data: {
          title: 'Supprimer la Catégorie',
          message: 'Êtes-vous sûr de vouloir supprimer cette catégorie ?',
          confirmText: 'Supprimer',
          cancelText: 'Annuler',
          type: 'danger'
        }
      });

      dialogRef.afterClosed().subscribe(confirmed => {
        if (confirmed) {
          this.categoryService.deleteCategory(id).subscribe({
            next: () => {
              this.categoryService.refreshCategories();
              this.selection.clear();
            }
          });
        }
      });
    });
  }

  deleteSelected(): void {
    const selectedCategories = this.selection.selected;
    const count = selectedCategories.length;

    // Vérifier quelles catégories ont des produits attachés
    this.categoryService.getCategoriesWithProducts(selectedCategories).subscribe(results => {
      const categoriesWithProducts = results.filter(r => r.count > 0);
      const categoriesToDelete = results.filter(r => r.count === 0);

      if (categoriesWithProducts.length === count) {
        // Toutes les catégories sélectionnées ont des produits
        const totalProducts = categoriesWithProducts.reduce((sum, r) => sum + r.count, 0);
        this.dialog.open(ConfirmDialogComponent, {
          width: '550px',
          data: {
            title: 'Impossible de supprimer',
            message: `Aucune des ${count} catégories sélectionnées ne peut être supprimée car elles ont ${totalProducts} produit(s) attachés au total. Veuillez d'abord supprimer ou réaffecter ces produits.`,
            confirmText: 'Compris',
            cancelText: '',
            type: 'warning'
          }
        });
        return;
      }

      if (categoriesWithProducts.length > 0) {
        // Certaines catégories ont des produits
        const categoryNames = categoriesWithProducts.map(r => `- ${r.category.name} (${r.count} produit(s))`).join('\n');
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          width: '550px',
          data: {
            title: 'Suppression partielle possible',
            message: `${categoriesWithProducts.length} catégorie(s) ne peuvent pas être supprimées car elles ont des produits attachés :\n\n${categoryNames}\n\nVoulez-vous supprimer uniquement les ${categoriesToDelete.length} catégorie(s) sans produits ?`,
            confirmText: 'Supprimer les catégories vides',
            cancelText: 'Annuler',
            type: 'warning'
          }
        });

        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            this.deleteCategoriesBatch(categoriesToDelete.map(r => r.category));
          }
        });
      } else {
        // Aucune catégorie n'a de produits, procéder normalement
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          width: '500px',
          data: {
            title: 'Confirmation de suppression multiple',
            message: `Êtes-vous sûr de vouloir supprimer ${count} catégorie(s) sélectionnée(s) ? Cette action est irréversible.`,
            type: 'danger',
            confirmText: 'Supprimer tout',
            cancelText: 'Annuler'
          }
        });

        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            this.deleteCategoriesBatch(selectedCategories);
          }
        });
      }
    });
  }

  private deleteCategoriesBatch(categories: Category[]): void {
    let deletedCount = 0;
    categories.forEach(category => {
      this.categoryService.deleteCategory(category.id).subscribe({
        next: () => {
          deletedCount++;
          if (deletedCount === categories.length) {
            this.categoryService.refreshCategories();
            this.selection.clear();
          }
        }
      });
    });
  }

  exportCSV(): void {
    const categories = this.filteredCategories();
    const csv = this.generateCSV(categories);
    this.downloadFile(csv, 'categories.csv', 'text/csv');
  }

  exportPDF(): void {
    const doc = new jsPDF();
    const categories = this.filteredCategories();

    // Titre
    doc.setFontSize(18);
    doc.text('Liste des Catégories', 14, 22);

    // Date
    doc.setFontSize(10);
    doc.text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);
    doc.text(`Total: ${categories.length} catégorie(s)`, 14, 36);

    // Table
    const tableData = categories.map(c => [
      c.name,
      c.description,
      new Date(c.createdAt).toLocaleDateString('fr-FR'),
      new Date(c.updatedAt).toLocaleDateString('fr-FR')
    ]);

    autoTable(doc, {
      startY: 42,
      head: [['Nom', 'Description', 'Créée le', 'Modifiée le']],
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: [102, 126, 234],
        textColor: 255,
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 10,
        cellPadding: 5
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 80 },
        2: { cellWidth: 35 },
        3: { cellWidth: 35 }
      }
    });

    doc.save('categories.pdf');
  }

  private generateCSV(categories: Category[]): string {
    const headers = ['Nom', 'Description', 'Icône', 'Couleur', 'Créée le', 'Modifiée le'];
    const rows = categories.map(c => [
      c.name,
      c.description,
      c.icon,
      c.color,
      new Date(c.createdAt).toLocaleDateString('fr-FR'),
      new Date(c.updatedAt).toLocaleDateString('fr-FR')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return csvContent;
  }

  private downloadFile(content: string, filename: string, contentType: string): void {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  // Import CSV
  importCSV(): void {
    // Fermer le menu avant d'ouvrir le sélecteur de fichier
    if (this.actionsMenuTrigger) {
      this.actionsMenuTrigger.closeMenu();
    }

    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      try {
        const csvContent = e.target.result as string;
        this.parseAndImportCSV(csvContent);
      } catch (error) {
        this.dialog.open(ConfirmDialogComponent, {
          width: '400px',
          data: {
            title: 'Erreur d\'import',
            message: 'Le fichier CSV est invalide ou corrompu.',
            confirmText: 'OK',
            cancelText: '',
            type: 'error'
          }
        });
      }
    };
    reader.readAsText(file);

    // Reset input pour permettre de réimporter le même fichier
    event.target.value = '';
  }

  private parseAndImportCSV(csvContent: string): void {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      this.dialog.open(ConfirmDialogComponent, {
        width: '400px',
        data: {
          title: 'Fichier vide',
          message: 'Le fichier CSV ne contient aucune donnée.',
          confirmText: 'OK',
          cancelText: '',
          type: 'warning'
        }
      });
      return;
    }

    // Skip header
    const dataLines = lines.slice(1);
    const importedCategories: Category[] = [];
    const existingCategories = this.categoryService.categories();

    for (const line of dataLines) {
      const values = this.parseCSVLine(line);
      if (values.length >= 4) {
        const category: Category = {
          id: '', // Will be generated by the service
          name: values[0],
          description: values[1],
          icon: values[2],
          color: values[3],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        importedCategories.push(category);
      }
    }

    // Détecter les doublons entre les données importées et existantes
    const duplicates: { imported: Category; existing: Category }[] = [];
    const newCategories: Category[] = [];

    for (const imported of importedCategories) {
      const existing = existingCategories.find(
        c => c.name.toLowerCase().trim() === imported.name.toLowerCase().trim()
      );

      if (existing) {
        duplicates.push({ imported, existing });
      } else {
        newCategories.push(imported);
      }
    }

    // Si des doublons sont détectés, demander confirmation
    if (duplicates.length > 0) {
      this.showImportDuplicatesDialog(duplicates, newCategories);
    } else {
      // Pas de doublons, importer directement
      this.confirmImport(newCategories, []);
    }
  }

  private parseCSVLine(line: string): string[] {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    values.push(current.trim());
    return values;
  }

  private showImportDuplicatesDialog(
    duplicates: { imported: Category; existing: Category }[],
    newCategories: Category[]
  ): void {
    const dialogRef = this.dialog.open(ImportDuplicatesDialogComponent, {
      width: '90vw',
      maxWidth: '900px',
      data: {
        duplicates: duplicates,
        newCategories: newCategories,
        type: 'categories'
      },
      disableClose: true,
      autoFocus: true,
      restoreFocus: true,
      ariaLabel: 'Gestion des doublons lors de l\'import'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result || result.action === 'cancel') {
        return;
      }

      if (result.action === 'import-new') {
        // Importer uniquement les nouvelles catégories
        this.confirmImport(newCategories, []);
      } else if (result.action === 'import-all') {
        // Importer tout en écrasant les doublons
        const toOverwrite = duplicates.map(d => d.imported);
        this.confirmImport(newCategories, toOverwrite);
      }
    });
  }

  private showManualImportDialog(
    duplicates: { imported: Category; existing: Category }[],
    newCategories: Category[]
  ): void {
    // Méthode obsolète - supprimée car remplacée par ImportDuplicatesDialogComponent
  }

  private confirmImport(newCategories: Category[], toOverwrite: Category[]): void {
    let successCount = 0;
    let errorCount = 0;

    // Importer les nouvelles catégories
    for (const category of newCategories) {
      this.categoryService.createCategory(category).subscribe({
        next: () => successCount++,
        error: () => errorCount++
      });
    }

    // Écraser les doublons si demandé
    for (const category of toOverwrite) {
      const existing = this.categoryService.categories().find(
        c => c.name.toLowerCase().trim() === category.name.toLowerCase().trim()
      );

      if (existing) {
        this.categoryService.updateCategory(existing.id, {
          name: category.name,
          description: category.description,
          icon: category.icon,
          color: category.color
        }).subscribe({
          next: () => successCount++,
          error: () => errorCount++
        });
      }
    }

    // Afficher le résultat
    setTimeout(() => {
      const total = successCount + errorCount;
      this.dialog.open(ConfirmDialogComponent, {
        width: '400px',
        data: {
          title: 'Import terminé',
          message: `${successCount} catégorie(s) importée(s) avec succès${errorCount > 0 ? `, ${errorCount} erreur(s)` : ''}.`,
          confirmText: 'OK',
          cancelText: '',
          type: successCount > 0 ? 'success' : 'error'
        }
      });
    }, 500);
  }

  // Gestion des doublons
  getDuplicatesCount(): number {
    const groups = this.duplicateDetector.detectCategoryDuplicates(this.categoryService.categories());
    return this.duplicateDetector.countTotalDuplicates(groups);
  }

  manageDuplicates(): void {
    // Fermer le menu avant d'ouvrir le dialogue pour éviter l'erreur aria-hidden
    if (this.actionsMenuTrigger) {
      this.actionsMenuTrigger.closeMenu();
    }

    const categories = this.categoryService.categories();
    const duplicateGroups = this.duplicateDetector.detectCategoryDuplicates(categories);

    if (duplicateGroups.length === 0) {
      this.dialog.open(ConfirmDialogComponent, {
        width: '400px',
        data: {
          title: 'Aucun doublon détecté',
          message: 'Aucune catégorie en double n\'a été trouvée dans votre base de données.',
          confirmText: 'Compris',
          cancelText: '',
          type: 'info'
        }
      });
      return;
    }

    const dialogRef = this.dialog.open(DuplicateManagerDialogComponent, {
      width: '95vw',
      maxWidth: '1400px',
      data: {
        groups: duplicateGroups,
        type: 'categories'
      },
      disableClose: true,
      autoFocus: true,
      restoreFocus: true,
      ariaLabel: 'Gestion des doublons de catégories'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.confirmed && result.itemsToDelete.length > 0) {
        this.deleteDuplicates(result.itemsToDelete);
      }
    });
  }

  private deleteDuplicates(ids: string[]): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '500px',
      data: {
        title: 'Confirmer la suppression',
        message: `Êtes-vous sûr de vouloir supprimer ${ids.length} doublon(s) ? Cette action est irréversible.`,
        confirmText: 'Supprimer',
        cancelText: 'Annuler',
        type: 'warning'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        // Supprimer tous les doublons sélectionnés
        let deletedCount = 0;
        let errorCount = 0;

        ids.forEach((id) => {
          this.categoryService.deleteCategory(id).subscribe({
            next: () => {
              deletedCount++;
              if (deletedCount + errorCount === ids.length) {
                this.finalizeDelete(deletedCount, errorCount);
              }
            },
            error: (error) => {
              errorCount++;
              console.error(`Erreur lors de la suppression de la catégorie ${id}:`, error);
              if (deletedCount + errorCount === ids.length) {
                this.finalizeDelete(deletedCount, errorCount);
              }
            }
          });
        });
      }
    });
  }

  private finalizeDelete(deletedCount: number, errorCount: number): void {
    this.categoryService.refreshCategories();

    if (errorCount === 0) {
      this.snackBar.open(`${deletedCount} doublon(s) supprimé(s) avec succès`, 'Fermer', {
        duration: 5000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      });
    } else {
      this.snackBar.open(`${deletedCount} doublon(s) supprimé(s), ${errorCount} erreur(s)`, 'Fermer', {
        duration: 5000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
    }
  }
}
