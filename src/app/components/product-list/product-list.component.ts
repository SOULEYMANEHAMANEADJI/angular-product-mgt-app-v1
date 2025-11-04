import { Component, inject, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { SelectionModel } from '@angular/cdk/collections';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { DuplicateDetectorService } from '../../services/duplicate-detector.service';
import { Product } from '../../models/product.model';
import { ProductFormComponent } from '../product-form/product-form.component';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { ProductDetailComponent } from '../product-detail/product-detail.component';
import { DuplicateManagerDialogComponent } from '../duplicate-manager-dialog/duplicate-manager-dialog.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSelectModule,
    MatChipsModule,
    MatMenuModule,
    MatCheckboxModule,
    MatBadgeModule,
    MatTooltipModule,
    MatDividerModule
  ],
  template: `
    <div class="container">
      <!-- Header avec actions -->
      <div class="header">
        <div class="header-content">
          <div class="title-section">
            <h1>
              <mat-icon>inventory_2</mat-icon>
              {{ 'PRODUCTS.TITLE' | translate }}
            </h1>
            <p class="subtitle">{{ 'PRODUCTS.SUBTITLE' | translate:{count: filteredProducts().length} }}</p>
          </div>
          <div class="header-actions">
            <button mat-raised-button
                    color="warn"
                    *ngIf="selection.hasValue()"
                    (click)="deleteSelected()"
                    [matBadge]="selection.selected.length"
                    matBadgeColor="accent">
              <mat-icon>delete_sweep</mat-icon>
              {{ 'PRODUCTS.DELETE_SELECTED' | translate:{count: selection.selected.length} }}
            </button>
            <button mat-raised-button color="primary" (click)="createProduct()">
              <mat-icon>add</mat-icon>
              {{ 'PRODUCTS.NEW_PRODUCT' | translate }}
            </button>
            <button mat-raised-button [matMenuTriggerFor]="actionsMenu">
              <mat-icon>more_vert</mat-icon>
              {{ 'COMMON.ACTIONS' | translate }}
            </button>
            <mat-menu #actionsMenu="matMenu">
              <button mat-menu-item (click)="manageDuplicates()">
                <mat-icon>content_copy</mat-icon>
                <span>{{ 'PRODUCTS.MANAGE_DUPLICATES' | translate }}</span>
                <span class="badge-text" *ngIf="getDuplicatesCount() > 0">({{ getDuplicatesCount() }})</span>
              </button>
              <mat-divider></mat-divider>
              <button mat-menu-item (click)="exportCSV()">
                <mat-icon>description</mat-icon>
                <span>{{ 'PRODUCTS.EXPORT_CSV' | translate }}</span>
              </button>
              <button mat-menu-item (click)="exportPDF()">
                <mat-icon>picture_as_pdf</mat-icon>
                <span>{{ 'PRODUCTS.EXPORT_PDF' | translate }}</span>
              </button>
            </mat-menu>
          </div>
        </div>
      </div>

      <!-- Filtres avancés -->
      <div class="filters-section">
        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>{{ 'COMMON.SEARCH' | translate }}</mat-label>
          <input matInput
                 [placeholder]="'PRODUCTS.FILTERS.SEARCH_PLACEHOLDER' | translate"
                 [ngModel]="searchTerm()"
                 (ngModelChange)="searchTerm.set($event); applyFilters()">
          <mat-icon matPrefix>search</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>{{ 'PRODUCTS.FIELDS.CATEGORIES' | translate }}</mat-label>
          <mat-select multiple [ngModel]="selectedCategories()" (ngModelChange)="selectedCategories.set($event); applyFilters()">
            <mat-option *ngFor="let cat of categoryService.categories()" [value]="cat.name">
              {{ cat.name }}
            </mat-option>
          </mat-select>
          <mat-icon matPrefix>category</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>{{ 'PRODUCTS.FIELDS.STATUSES' | translate }}</mat-label>
          <mat-select multiple [ngModel]="selectedStatuses()" (ngModelChange)="selectedStatuses.set($event); applyFilters()">
            <mat-option value="active">{{ 'PRODUCTS.STATUS.ACTIVE' | translate }}</mat-option>
            <mat-option value="inactive">{{ 'PRODUCTS.STATUS.INACTIVE' | translate }}</mat-option>
            <mat-option value="discontinued">{{ 'PRODUCTS.STATUS.DISCONTINUED' | translate }}</mat-option>
          </mat-select>
          <mat-icon matPrefix>info</mat-icon>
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
            {{ 'PRODUCTS.FILTERS.SEARCH_LABEL' | translate:{term: searchTerm()} }}
            <button matChipRemove><mat-icon>cancel</mat-icon></button>
          </mat-chip>
          <mat-chip *ngFor="let cat of selectedCategories()" (removed)="removeCategory(cat)">
            {{ 'PRODUCTS.FILTERS.CATEGORY_LABEL' | translate:{category: cat} }}
            <button matChipRemove><mat-icon>cancel</mat-icon></button>
          </mat-chip>
          <mat-chip *ngFor="let status of selectedStatuses()" (removed)="removeStatus(status)">
            {{ 'PRODUCTS.FILTERS.STATUS_LABEL' | translate:{status: getStatusLabel(status)} }}
            <button matChipRemove><mat-icon>cancel</mat-icon></button>
          </mat-chip>
        </mat-chip-set>
      </div>

      <!-- Table -->
      <div class="table-container" *ngIf="!productService.loading(); else loader">
        <table mat-table [dataSource]="paginatedProducts()" matSort (matSortChange)="sortData($event)">
          <ng-container matColumnDef="select">
            <th mat-header-cell *matHeaderCellDef>
              <mat-checkbox (change)="$event ? toggleAllRows() : null"
                            [checked]="selection.hasValue() && isAllSelected()"
                            [indeterminate]="selection.hasValue() && !isAllSelected()">
              </mat-checkbox>
            </th>
            <td mat-cell *matCellDef="let product">
              <mat-checkbox (click)="$event.stopPropagation()"
                            (change)="$event ? selection.toggle(product) : null"
                            [checked]="selection.isSelected(product)">
              </mat-checkbox>
            </td>
          </ng-container>

          <ng-container matColumnDef="image">
            <th mat-header-cell *matHeaderCellDef>{{ 'PRODUCTS.FIELDS.IMAGE' | translate }}</th>
            <td mat-cell *matCellDef="let product">
              <div class="product-image">
                <img [src]="product.image"
                     [alt]="product.name"
                     onerror="this.src='https://via.placeholder.com/60?text=No+Image'">
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ 'PRODUCTS.FIELDS.NAME' | translate }}</th>
            <td mat-cell *matCellDef="let product" class="product-name">{{ product.name }}</td>
          </ng-container>

          <ng-container matColumnDef="category">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ 'PRODUCTS.FIELDS.CATEGORY' | translate }}</th>
            <td mat-cell *matCellDef="let product">
              <span class="category-badge">{{ product.category }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="price">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ 'PRODUCTS.FIELDS.PRICE' | translate }}</th>
            <td mat-cell *matCellDef="let product" class="price">{{ product.price | number:'1.2-2' }} €</td>
          </ng-container>

          <ng-container matColumnDef="quantity">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ 'PRODUCTS.FIELDS.QUANTITY' | translate }}</th>
            <td mat-cell *matCellDef="let product" class="quantity">
              <span [class.low-stock]="product.quantity < 10">{{ product.quantity }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ 'PRODUCTS.FIELDS.STATUS' | translate }}</th>
            <td mat-cell *matCellDef="let product">
              <span class="status-badge" [ngClass]="'status-' + product.status">
                {{ getStatusLabel(product.status) }}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-header">{{ 'COMMON.ACTIONS' | translate }}</th>
            <td mat-cell *matCellDef="let product" class="actions-cell">
              <button mat-icon-button [matMenuTriggerFor]="actionsMenu" [matTooltip]="'COMMON.ACTIONS' | translate">
                <mat-icon>more_vert</mat-icon>
              </button>
              <mat-menu #actionsMenu="matMenu">
                <button mat-menu-item (click)="viewProduct(product)">
                  <mat-icon>visibility</mat-icon>
                  <span>{{ 'COMMON.VIEW' | translate }}</span>
                </button>
                <button mat-menu-item (click)="editProduct(product)">
                  <mat-icon>edit</mat-icon>
                  <span>{{ 'COMMON.EDIT' | translate }}</span>
                </button>
                <mat-divider></mat-divider>
                <button mat-menu-item (click)="deleteProduct(product.id)">
                  <mat-icon class="warn-icon">delete</mat-icon>
                  <span class="warn-text">{{ 'COMMON.DELETE' | translate }}</span>
                </button>
              </mat-menu>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row"></tr>
        </table>

        <!-- Paginator -->
        <mat-paginator
          [length]="filteredProducts().length"
          [pageSize]="pageSize()"
          [pageSizeOptions]="pageSizeOptions"
          [pageIndex]="pageIndex()"
          (page)="onPageChange($event)"
          showFirstLastButtons>
        </mat-paginator>
      </div>

      <ng-template #loader>
        <div class="loader">
          <mat-spinner></mat-spinner>
          <p>{{ 'PRODUCTS.LOADING_PRODUCTS' | translate }}</p>
        </div>
      </ng-template>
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

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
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

    .table-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    table {
      width: 100%;
    }

    .product-image {
      width: 60px;
      height: 60px;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .product-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .product-name {
      font-weight: 500;
      color: #333;
    }

    .price {
      font-weight: 600;
      color: #667eea;
    }

    .quantity {
      font-weight: 500;
    }

    .low-stock {
      color: #f44336;
      font-weight: 600;
    }

    .category-badge {
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .status-badge {
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
      text-transform: capitalize;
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

    .actions-header {
      text-align: center;
    }

    .actions-cell {
      text-align: center;
    }

    .table-row {
      transition: background-color 0.2s;
    }

    .table-row:hover {
      background-color: rgba(102, 126, 234, 0.05);
    }

    .loader {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px;
      gap: 16px;
    }

    mat-checkbox {
      margin: 0;
    }

    ::ng-deep .mat-mdc-checkbox .mdc-checkbox {
      padding: 0;
    }

    .warn-icon {
      color: #f44336;
    }

    .warn-text {
      color: #f44336;
    }

    @media (max-width: 768px) {
      .container {
        padding: 16px;
      }

      .header-content {
        flex-direction: column;
        align-items: flex-start;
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

      .filters-section {
        flex-direction: column;
      }

      .filter-field {
        width: 100%;
      }

      .table-container {
        overflow-x: auto;
      }

      table {
        min-width: 800px;
      }
    }

    .badge-text {
      margin-left: 8px;
      color: #f44336;
      font-weight: 600;
    }
  `]
})
export class ProductListComponent implements OnInit {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  duplicateDetector = inject(DuplicateDetectorService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  // Filtres (signals pour réactivité)
  searchTerm = signal('');
  selectedCategories = signal<string[]>([]);
  selectedStatuses = signal<string[]>([]);

  // Pagination (signals pour réactivité)
  pageSize = signal(5);
  pageIndex = signal(0);
  pageSizeOptions = [5, 10, 25, 50, 100];

  // Sorting (signals pour réactivité)
  private sortField = signal('');
  private sortDirection = signal<'asc' | 'desc'>('asc');

  displayedColumns = ['select', 'image', 'name', 'category', 'price', 'quantity', 'status', 'actions'];
  selection = new SelectionModel<Product>(true, []);

  // Computed signals
  filteredProducts = computed(() => {
    let products = this.productService.products();

    // Filtre par recherche
    const term = this.searchTerm();
    if (term) {
      const searchLower = term.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(searchLower) ||
        p.category.toLowerCase().includes(searchLower)
      );
    }

    // Filtre par catégories (multi-sélection)
    const categories = this.selectedCategories();
    if (categories.length > 0) {
      products = products.filter(p => categories.includes(p.category));
    }

    // Filtre par statuts (multi-sélection)
    const statuses = this.selectedStatuses();
    if (statuses.length > 0) {
      products = products.filter(p => statuses.includes(p.status));
    }

    // Tri
    const field = this.sortField();
    const direction = this.sortDirection();
    if (field) {
      products = [...products].sort((a, b) => {
        const aValue = a[field as keyof Product];
        const bValue = b[field as keyof Product];

        if (aValue < bValue) return direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return products;
  });

  paginatedProducts = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    const end = start + this.pageSize();
    return this.filteredProducts().slice(start, end);
  });

  ngOnInit(): void {
    this.productService.loadProducts();
    this.categoryService.loadCategories();
  }

  applyFilters(): void {
    this.pageIndex.set(0); // Reset to first page when filters change
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategories.set([]);
    this.selectedStatuses.set([]);
    this.applyFilters();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchTerm() || this.selectedCategories().length > 0 || this.selectedStatuses().length > 0);
  }

  removeCategory(category: string): void {
    const current = this.selectedCategories();
    this.selectedCategories.set(current.filter(c => c !== category));
    this.applyFilters();
  }

  removeStatus(status: string): void {
    const current = this.selectedStatuses();
    this.selectedStatuses.set(current.filter(s => s !== status));
    this.applyFilters();
  }

  sortData(sort: Sort): void {
    this.sortField.set(sort.active);
    this.sortDirection.set(sort.direction as 'asc' | 'desc');
  }

  onPageChange(event: PageEvent): void {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'active': 'Actif',
      'inactive': 'Inactif',
      'discontinued': 'Discontinué'
    };
    return labels[status] || status;
  }

  createProduct(): void {
    const dialogRef = this.dialog.open(ProductFormComponent, {
      width: '600px',
      data: { mode: 'create' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.productService.createProduct(result);
      }
    });
  }

  editProduct(product: Product): void {
    const dialogRef = this.dialog.open(ProductFormComponent, {
      width: '600px',
      data: { mode: 'edit', product }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.productService.updateProduct(product.id, result);
      }
    });
  }

  viewProduct(product: Product): void {
    const dialogRef = this.dialog.open(ProductDetailComponent, {
      width: '700px',
      data: product
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'edit') {
        this.editProduct(result.product);
      }
    });
  }

  deleteProduct(id: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirmer la suppression',
        message: 'Êtes-vous sûr de vouloir supprimer ce produit ?',
        type: 'danger',
        confirmText: 'Supprimer',
        cancelText: 'Annuler'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.productService.deleteProduct(id);
        this.selection.clear();
      }
    });
  }

  deleteSelected(): void {
    const count = this.selection.selected.length;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      data: {
        title: 'Confirmation de suppression multiple',
        message: `Êtes-vous sûr de vouloir supprimer ${count} produit(s) sélectionné(s) ? Cette action est irréversible.`,
        type: 'danger',
        confirmText: 'Supprimer tout',
        cancelText: 'Annuler'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.selection.selected.forEach(product => {
          this.productService.deleteProduct(product.id);
        });
        this.selection.clear();
      }
    });
  }

  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.paginatedProducts().length;
    return numSelected === numRows && numRows > 0;
  }

  toggleAllRows(): void {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }
    this.paginatedProducts().forEach(product => this.selection.select(product));
  }

  exportCSV(): void {
    const products = this.filteredProducts();
    const csv = this.generateCSV(products);
    this.downloadFile(csv, 'produits.csv', 'text/csv');
  }

  exportPDF(): void {
    const doc = new jsPDF();
    const products = this.filteredProducts();

    // Titre
    doc.setFontSize(18);
    doc.text('Liste des Produits', 14, 22);

    // Date
    doc.setFontSize(10);
    doc.text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);
    doc.text(`Total: ${products.length} produit(s)`, 14, 36);

    // Table
    const tableData = products.map(p => [
      p.name,
      p.category,
      `${p.price.toFixed(2)} €`,
      p.quantity.toString(),
      this.getStatusLabel(p.status)
    ]);

    autoTable(doc, {
      startY: 42,
      head: [['Nom', 'Catégorie', 'Prix', 'Quantité', 'Statut']],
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
      }
    });

    doc.save('produits.pdf');
  }

  private generateCSV(products: Product[]): string {
    const headers = ['Nom', 'Catégorie', 'Prix', 'Quantité', 'Statut', 'Créé le', 'Modifié le'];
    const rows = products.map(p => [
      p.name,
      p.category,
      p.price.toString(),
      p.quantity.toString(),
      this.getStatusLabel(p.status),
      new Date(p.createdAt).toLocaleDateString('fr-FR'),
      new Date(p.updatedAt).toLocaleDateString('fr-FR')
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

  // Gestion des doublons
  getDuplicatesCount(): number {
    const groups = this.duplicateDetector.detectProductDuplicates(this.productService.products());
    return this.duplicateDetector.countTotalDuplicates(groups);
  }

  manageDuplicates(): void {
    const products = this.productService.products();
    const duplicateGroups = this.duplicateDetector.detectProductDuplicates(products);

    if (duplicateGroups.length === 0) {
      this.dialog.open(ConfirmDialogComponent, {
        width: '400px',
        data: {
          title: 'Aucun doublon détecté',
          message: 'Aucun produit en double n\'a été trouvé dans votre base de données.',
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
        type: 'products'
      },
      disableClose: true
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

        ids.forEach((id) => {
          this.productService.deleteProduct(id);
          deletedCount++;
        });

        // Attendre un peu que toutes les suppressions soient terminées
        setTimeout(() => {
          this.productService.loadProducts();
          this.snackBar.open(`${deletedCount} doublon(s) supprimé(s) avec succès`, 'Fermer', {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          });
        }, 500);
      }
    });
  }
}
