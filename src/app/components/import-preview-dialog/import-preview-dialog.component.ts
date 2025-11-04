import { Component, Inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { FormsModule } from '@angular/forms';

export interface ValidationError {
  field: string;
  message: string;
}

export interface ImportItem<T> {
  data: T;
  isValid: boolean;
  isDuplicate: boolean;
  errors: ValidationError[];
  index: number;
  selected: boolean;  // Nouvelle propriété pour la sélection
  duplicateOf?: string;  // Nom de l'élément dupliqué
}

export interface ImportPreviewData<T> {
  items: ImportItem<T>[];
  type: 'products' | 'categories';
  existingItems: any[];
}

@Component({
  selector: 'app-import-preview-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatCheckboxModule,
    MatChipsModule,
    MatTooltipModule,
    MatDividerModule
  ],
  template: `
    <div class="import-preview-dialog">
      <div class="dialog-header">
        <div class="header-content">
          <mat-icon>preview</mat-icon>
          <h2 mat-dialog-title>
            Prévisualisation de l'Import - {{ getTitle() }}
          </h2>
        </div>
        <button mat-icon-button (click)="onCancel()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <!-- Statistics -->
        <div class="stats-section">
          <h3>
            <mat-icon>analytics</mat-icon>
            Statistiques
          </h3>
          <div class="stats-grid">
            <div class="stat-card">
              <mat-icon>list</mat-icon>
              <div class="stat-info">
                <span class="stat-label">Total</span>
                <span class="stat-value">{{ stats().total }}</span>
              </div>
            </div>
            <div class="stat-card selected">
              <mat-icon>check_circle</mat-icon>
              <div class="stat-info">
                <span class="stat-label">Sélectionnés</span>
                <span class="stat-value">{{ getSelectedCount() }}</span>
              </div>
            </div>
            <div class="stat-card invalid" *ngIf="stats().invalid > 0">
              <mat-icon>error</mat-icon>
              <div class="stat-info">
                <span class="stat-label">Invalides</span>
                <span class="stat-value">{{ stats().invalid }}</span>
              </div>
            </div>
            <div class="stat-card duplicate" *ngIf="stats().duplicates > 0">
              <mat-icon>content_copy</mat-icon>
              <div class="stat-info">
                <span class="stat-label">Doublons</span>
                <span class="stat-value">{{ stats().duplicates }}</span>
              </div>
            </div>
          </div>
        </div>

        <mat-divider></mat-divider>

        <!-- Duplicate Warning -->
        <div class="warning-section" *ngIf="stats().duplicates > 0">
          <mat-icon>warning</mat-icon>
          <div class="warning-content">
            <h4>{{ stats().duplicates }} doublon(s) détecté(s)</h4>
            <p>Ces éléments existent déjà dans la base de données. Vous pouvez les désélectionner ou choisir de les remplacer.</p>
          </div>
        </div>

        <!-- Options -->
        <div class="options-section">
          <h3>
            <mat-icon>settings</mat-icon>
            Actions Rapides
          </h3>
          <div class="options-grid">
            <button mat-stroked-button (click)="selectAll()">
              <mat-icon>check_box</mat-icon>
              Tout sélectionner
            </button>
            <button mat-stroked-button (click)="deselectAll()">
              <mat-icon>check_box_outline_blank</mat-icon>
              Tout désélectionner
            </button>
            <button mat-stroked-button (click)="selectOnlyValid()" color="primary">
              <mat-icon>verified</mat-icon>
              Sélectionner uniquement les valides
            </button>
            <button mat-stroked-button (click)="deselectDuplicates()" color="accent" *ngIf="stats().duplicates > 0">
              <mat-icon>remove_circle_outline</mat-icon>
              Désélectionner les doublons
            </button>
          </div>
          <div class="replace-option" *ngIf="hasDuplicatesSelected()">
            <mat-checkbox [(ngModel)]="replaceExisting">
              <strong>Remplacer les doublons sélectionnés</strong> (mettre à jour au lieu de créer)
            </mat-checkbox>
          </div>
        </div>

        <mat-divider></mat-divider>

        <!-- Data Preview -->
        <div class="preview-section">
          <h3>
            <mat-icon>table_view</mat-icon>
            Aperçu des Données
          </h3>

          <div class="table-container">
            <table mat-table [dataSource]="data.items" class="preview-table">
              <!-- Select Column -->
              <ng-container matColumnDef="select">
                <th mat-header-cell *matHeaderCellDef>
                  <mat-checkbox
                    (change)="$event ? masterToggle() : null"
                    [checked]="isAllSelected()"
                    [indeterminate]="hasSelection() && !isAllSelected()">
                  </mat-checkbox>
                </th>
                <td mat-cell *matCellDef="let item" class="select-cell">
                  <mat-checkbox
                    [(ngModel)]="item.selected"
                    [disabled]="!item.isValid"
                    (change)="onSelectionChange()">
                  </mat-checkbox>
                </td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Statut</th>
                <td mat-cell *matCellDef="let item" class="status-cell">
                  <mat-icon *ngIf="item.isValid && !item.isDuplicate"
                            class="status-icon valid"
                            matTooltip="Valide">
                    check_circle
                  </mat-icon>
                  <mat-icon *ngIf="!item.isValid"
                            class="status-icon invalid"
                            [matTooltip]="getErrorsTooltip(item)">
                    error
                  </mat-icon>
                  <mat-icon *ngIf="item.isDuplicate && item.isValid"
                            class="status-icon duplicate"
                            matTooltip="Doublon détecté">
                    content_copy
                  </mat-icon>
                </td>
              </ng-container>

              <!-- Product/Category specific columns -->
              <ng-container *ngIf="data.type === 'products'">
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Nom</th>
                  <td mat-cell *matCellDef="let item">{{ item.data.name || '-' }}</td>
                </ng-container>

                <ng-container matColumnDef="category">
                  <th mat-header-cell *matHeaderCellDef>Catégorie</th>
                  <td mat-cell *matCellDef="let item">{{ item.data.category || '-' }}</td>
                </ng-container>

                <ng-container matColumnDef="price">
                  <th mat-header-cell *matHeaderCellDef>Prix</th>
                  <td mat-cell *matCellDef="let item">
                    <span [class.error-value]="item.data.price <= 0">
                      {{ item.data.price !== undefined ? (item.data.price | number:'1.2-2') + ' €' : '-' }}
                    </span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="quantity">
                  <th mat-header-cell *matHeaderCellDef>Quantité</th>
                  <td mat-cell *matCellDef="let item">
                    <span [class.error-value]="item.data.quantity < 0">
                      {{ item.data.quantity !== undefined ? item.data.quantity : '-' }}
                    </span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="productStatus">
                  <th mat-header-cell *matHeaderCellDef>État</th>
                  <td mat-cell *matCellDef="let item">
                    <mat-chip *ngIf="item.data.status"
                              [ngClass]="'status-' + item.data.status"
                              class="status-chip">
                      {{ item.data.status }}
                    </mat-chip>
                    <span *ngIf="!item.data.status">-</span>
                  </td>
                </ng-container>
              </ng-container>

              <ng-container *ngIf="data.type === 'categories'">
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Nom</th>
                  <td mat-cell *matCellDef="let item">{{ item.data.name || '-' }}</td>
                </ng-container>

                <ng-container matColumnDef="description">
                  <th mat-header-cell *matHeaderCellDef>Description</th>
                  <td mat-cell *matCellDef="let item" class="description-cell">
                    {{ item.data.description || '-' }}
                  </td>
                </ng-container>

                <ng-container matColumnDef="icon">
                  <th mat-header-cell *matHeaderCellDef>Icône</th>
                  <td mat-cell *matCellDef="let item">
                    <mat-icon *ngIf="item.data.icon">{{ item.data.icon }}</mat-icon>
                    <span *ngIf="!item.data.icon">-</span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="color">
                  <th mat-header-cell *matHeaderCellDef>Couleur</th>
                  <td mat-cell *matCellDef="let item">
                    <div *ngIf="item.data.color"
                         class="color-preview"
                         [style.background]="item.data.color">
                    </div>
                    <span *ngIf="!item.data.color">-</span>
                  </td>
                </ng-container>
              </ng-container>

              <!-- Errors Column -->
              <ng-container matColumnDef="errors">
                <th mat-header-cell *matHeaderCellDef>Informations</th>
                <td mat-cell *matCellDef="let item" class="errors-cell">
                  <div *ngIf="item.errors.length > 0" class="errors-list">
                    <mat-chip *ngFor="let error of item.errors" class="error-chip">
                      <mat-icon>error</mat-icon>
                      {{ error.field }}: {{ error.message }}
                    </mat-chip>
                  </div>
                  <div *ngIf="item.isDuplicate && item.errors.length === 0" class="duplicate-info">
                    <mat-chip class="duplicate-chip">
                      <mat-icon>content_copy</mat-icon>
                      Doublon détecté: "{{ item.duplicateOf }}"
                    </mat-chip>
                    <span class="duplicate-hint">
                      Décochez pour ignorer ou gardez coché et activez "Remplacer" pour mettre à jour
                    </span>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"
                  [class.invalid-row]="!row.isValid"
                  [class.duplicate-row]="row.isDuplicate">
              </tr>
            </table>
          </div>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">
          <mat-icon>close</mat-icon>
          Annuler
        </button>
        <button mat-raised-button
                color="primary"
                [disabled]="getValidItemsCount() === 0"
                (click)="onConfirm()">
          <mat-icon>upload</mat-icon>
          Importer {{ getValidItemsCount() }} élément(s)
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .import-preview-dialog {
      width: 90vw;
      max-width: 1200px;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      margin: -24px -24px 0 -24px;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .header-content mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    h2[mat-dialog-title] {
      margin: 0;
      font-size: 24px;
      font-weight: 500;
      color: white;
    }

    .close-button {
      color: white;
    }

    mat-dialog-content {
      padding: 24px;
      overflow-y: auto;
      flex: 1;
    }

    h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 0 16px 0;
      font-size: 18px;
      font-weight: 500;
      color: #333;
    }

    h3 mat-icon {
      color: #667eea;
    }

    .stats-section {
      margin-bottom: 24px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 16px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: #f5f5f5;
      border-radius: 8px;
      border-left: 4px solid #667eea;
    }

    .stat-card.selected {
      border-left-color: #2196f3;
    }

    .stat-card.invalid {
      border-left-color: #f44336;
    }

    .stat-card.duplicate {
      border-left-color: #ff9800;
    }

    .stat-card mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #667eea;
    }

    .stat-card.selected mat-icon {
      color: #2196f3;
    }

    .stat-card.invalid mat-icon {
      color: #f44336;
    }

    .stat-card.duplicate mat-icon {
      color: #ff9800;
    }

    .stat-info {
      display: flex;
      flex-direction: column;
    }

    .stat-label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      font-weight: 500;
    }

    .stat-value {
      font-size: 24px;
      font-weight: 600;
      color: #333;
    }

    .warning-section {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 16px;
      background: #fff3e0;
      border-left: 4px solid #ff9800;
      border-radius: 8px;
      margin: 24px 0;
    }

    .warning-section mat-icon {
      color: #ff9800;
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .warning-content h4 {
      margin: 0 0 8px 0;
      color: #e65100;
      font-size: 16px;
      font-weight: 600;
    }

    .warning-content p {
      margin: 0;
      color: #666;
      line-height: 1.5;
    }

    .options-section {
      margin: 24px 0;
    }

    .options-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
      margin-bottom: 16px;
    }

    .replace-option {
      padding: 16px;
      background: #e3f2fd;
      border-radius: 8px;
      border-left: 4px solid #2196f3;
    }

    .replace-option mat-checkbox {
      color: #1976d2;
    }

    .preview-section {
      margin-top: 24px;
    }

    .table-container {
      max-height: 400px;
      overflow-y: auto;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      margin-top: 16px;
    }

    .preview-table {
      width: 100%;
    }

    .select-cell {
      text-align: center;
      width: 50px;
    }

    .status-cell {
      text-align: center;
      width: 60px;
    }

    .status-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .status-icon.valid {
      color: #4caf50;
    }

    .status-icon.invalid {
      color: #f44336;
    }

    .status-icon.duplicate {
      color: #ff9800;
    }

    .invalid-row {
      background-color: rgba(244, 67, 54, 0.05);
    }

    .duplicate-row {
      background-color: rgba(255, 152, 0, 0.05);
    }

    .error-value {
      color: #f44336;
      font-weight: 600;
    }

    .errors-cell {
      max-width: 300px;
    }

    .errors-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .error-chip {
      background: #ffebee;
      color: #c62828;
      font-size: 11px;
      min-height: 24px;
      padding: 4px 8px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .error-chip mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .duplicate-info {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .duplicate-chip {
      background: #fff3e0;
      color: #e65100;
      font-size: 11px;
      min-height: 24px;
      padding: 4px 8px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .duplicate-chip mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .duplicate-hint {
      font-size: 11px;
      color: #666;
      font-style: italic;
      line-height: 1.4;
    }

    .status-chip {
      font-size: 11px;
      min-height: 24px;
    }

    .status-chip.status-active {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-chip.status-inactive {
      background: #fff3e0;
      color: #ef6c00;
    }

    .status-chip.status-discontinued {
      background: #ffebee;
      color: #c62828;
    }

    .description-cell {
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .color-preview {
      width: 40px;
      height: 24px;
      border-radius: 4px;
      border: 1px solid #ddd;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      gap: 12px;
      border-top: 1px solid #eee;
      margin: 0 -24px -24px -24px;
    }

    @media (max-width: 768px) {
      .import-preview-dialog {
        width: 95vw;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .table-container {
        max-height: 300px;
      }

      h2[mat-dialog-title] {
        font-size: 18px;
      }
    }
  `]
})
export class ImportPreviewDialogComponent {
  replaceExisting = false;
  selectedCount = signal(0);

  stats = signal({
    total: 0,
    valid: 0,
    invalid: 0,
    duplicates: 0
  });

  displayedColumns: string[] = [];

  constructor(
    public dialogRef: MatDialogRef<ImportPreviewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ImportPreviewData<any>
  ) {
    // Initialiser la sélection : tous les éléments valides sont sélectionnés par défaut
    this.data.items.forEach(item => {
      item.selected = item.isValid;
    });

    this.calculateStats();
    this.setDisplayedColumns();
    this.updateSelectedCount();
  }

  private calculateStats(): void {
    const total = this.data.items.length;
    const valid = this.data.items.filter(item => item.isValid && !item.isDuplicate).length;
    const invalid = this.data.items.filter(item => !item.isValid).length;
    const duplicates = this.data.items.filter(item => item.isDuplicate).length;

    this.stats.set({ total, valid, invalid, duplicates });
  }

  private setDisplayedColumns(): void {
    if (this.data.type === 'products') {
      this.displayedColumns = ['select', 'status', 'name', 'category', 'price', 'quantity', 'productStatus', 'errors'];
    } else {
      this.displayedColumns = ['select', 'status', 'name', 'description', 'icon', 'color', 'errors'];
    }
  }

  private updateSelectedCount(): void {
    const count = this.data.items.filter(item => item.selected).length;
    this.selectedCount.set(count);
  }

  onSelectionChange(): void {
    this.updateSelectedCount();
  }

  getTitle(): string {
    return this.data.type === 'products' ? 'Produits' : 'Catégories';
  }

  getErrorsTooltip(item: ImportItem<any>): string {
    return item.errors.map(e => `${e.field}: ${e.message}`).join('\n');
  }

  getSelectedCount(): number {
    return this.selectedCount();
  }

  selectAll(): void {
    this.data.items.forEach(item => {
      if (item.isValid) {
        item.selected = true;
      }
    });
    this.updateSelectedCount();
  }

  deselectAll(): void {
    this.data.items.forEach(item => {
      item.selected = false;
    });
    this.updateSelectedCount();
  }

  selectOnlyValid(): void {
    this.data.items.forEach(item => {
      item.selected = item.isValid && !item.isDuplicate;
    });
    this.updateSelectedCount();
  }

  deselectDuplicates(): void {
    this.data.items.forEach(item => {
      if (item.isDuplicate) {
        item.selected = false;
      }
    });
    this.updateSelectedCount();
  }

  hasDuplicatesSelected(): boolean {
    return this.data.items.some(item => item.selected && item.isDuplicate);
  }

  isAllSelected(): boolean {
    const validItems = this.data.items.filter(item => item.isValid);
    if (validItems.length === 0) return false;
    return validItems.every(item => item.selected);
  }

  hasSelection(): boolean {
    return this.data.items.some(item => item.selected);
  }

  masterToggle(): void {
    if (this.isAllSelected()) {
      this.deselectAll();
    } else {
      this.selectAll();
    }
  }

  getValidItemsCount(): number {
    return this.data.items.filter(item => item.selected && item.isValid).length;
  }

  onConfirm(): void {
    const selectedItems = this.data.items.filter(item => item.selected);

    if (selectedItems.length === 0) {
      return;
    }

    // Séparer les doublons des nouveaux
    const duplicates = selectedItems.filter(item => item.isDuplicate);
    const newItems = selectedItems.filter(item => !item.isDuplicate);

    this.dialogRef.close({
      confirmed: true,
      newItems: newItems.map(item => item.data),
      duplicates: duplicates.map(item => item.data),
      replaceExisting: this.replaceExisting && duplicates.length > 0
    });
  }

  onCancel(): void {
    this.dialogRef.close({ confirmed: false });
  }
}
