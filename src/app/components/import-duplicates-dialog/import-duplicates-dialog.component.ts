import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { Category } from '../../models/category.model';

export interface ImportDuplicatesDialogData {
  duplicates: { imported: Category; existing: Category }[];
  newCategories: Category[];
  type: 'categories' | 'products';
}

export interface ImportDuplicatesDialogResult {
  action: 'import-new' | 'import-all' | 'manual' | 'cancel';
  selectedDuplicates?: Category[];
}

@Component({
  selector: 'app-import-duplicates-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatDividerModule,
    MatCheckboxModule
  ],
  template: `
    <div class="import-duplicates-dialog">
      <div class="dialog-header">
        <mat-icon class="dialog-icon">warning</mat-icon>
        <h2 mat-dialog-title>Doublons détectés lors de l'import</h2>
        <button mat-icon-button
                (click)="onCancel()"
                class="close-button"
                aria-label="Fermer le dialogue">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <div class="summary">
          <div class="summary-card new">
            <mat-icon>add_circle</mat-icon>
            <div class="summary-info">
              <span class="count">{{ data.newCategories.length }}</span>
              <span class="label">Nouvelle(s) {{ data.type === 'categories' ? 'catégorie(s)' : 'produit(s)' }}</span>
            </div>
          </div>

          <div class="summary-card duplicates">
            <mat-icon>content_copy</mat-icon>
            <div class="summary-info">
              <span class="count">{{ data.duplicates.length }}</span>
              <span class="label">Doublon(s) détecté(s)</span>
            </div>
          </div>
        </div>

        <mat-divider></mat-divider>

        <div class="duplicates-list" *ngIf="data.duplicates.length > 0">
          <h3>
            <mat-icon>warning_amber</mat-icon>
            Doublons détectés
          </h3>
          <p class="help-text">
            Les {{ data.type === 'categories' ? 'catégories' : 'produits' }} suivant(e)s existent déjà dans votre base de données :
          </p>
          <mat-list class="compact-list">
            <mat-list-item *ngFor="let dup of data.duplicates">
              <mat-icon matListItemIcon>{{ data.type === 'categories' ? dup.existing.icon : 'inventory_2' }}</mat-icon>
              <div matListItemTitle class="duplicate-item">
                <strong>{{ dup.imported.name }}</strong>
                <span class="exists-label">existe déjà</span>
              </div>
              <div matListItemLine class="item-details">
                Existant: {{ dup.existing.description }}
              </div>
              <div matListItemLine class="item-details">
                À importer: {{ dup.imported.description }}
              </div>
            </mat-list-item>
          </mat-list>
        </div>

        <mat-divider *ngIf="data.newCategories.length > 0"></mat-divider>

        <div class="new-items-list" *ngIf="data.newCategories.length > 0">
          <h3>
            <mat-icon>add_circle</mat-icon>
            Nouvelles entrées
          </h3>
          <p class="help-text">
            Les {{ data.type === 'categories' ? 'catégories' : 'produits' }} suivant(e)s seront ajouté(e)s :
          </p>
          <mat-list class="compact-list">
            <mat-list-item *ngFor="let item of data.newCategories.slice(0, 5)">
              <mat-icon matListItemIcon>{{ data.type === 'categories' ? item.icon : 'inventory_2' }}</mat-icon>
              <div matListItemTitle>
                <strong>{{ item.name }}</strong>
              </div>
              <div matListItemLine class="item-details">
                {{ item.description }}
              </div>
            </mat-list-item>
          </mat-list>
          <p class="more-items" *ngIf="data.newCategories.length > 5">
            ... et {{ data.newCategories.length - 5 }} autre(s)
          </p>
        </div>

        <div class="info-box">
          <mat-icon>info</mat-icon>
          <p>Que voulez-vous faire avec ces doublons ?</p>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">
          <mat-icon>cancel</mat-icon>
          Annuler
        </button>
        <button mat-stroked-button
                color="primary"
                (click)="onImportNew()"
                [disabled]="data.newCategories.length === 0">
          <mat-icon>add</mat-icon>
          Importer uniquement les nouvelles ({{ data.newCategories.length }})
        </button>
        <button mat-raised-button
                color="warn"
                (click)="onImportAll()">
          <mat-icon>cloud_upload</mat-icon>
          Tout importer et écraser ({{ data.newCategories.length + data.duplicates.length }})
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .import-duplicates-dialog {
      min-width: 600px;
      max-width: 900px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px;
      background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
      margin: -24px -24px 0 -24px;
      position: relative;
    }

    .dialog-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #e65100;
    }

    h2 {
      margin: 0;
      flex: 1;
      font-size: 20px;
      font-weight: 500;
      color: #e65100;
    }

    .close-button {
      position: absolute;
      top: 12px;
      right: 12px;
    }

    mat-dialog-content {
      padding: 24px;
      max-height: 70vh;
      overflow-y: auto;
    }

    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .summary-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .summary-card.new {
      background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
      color: #2e7d32;
    }

    .summary-card.duplicates {
      background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
      color: #e65100;
    }

    .summary-card mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
    }

    .summary-info {
      display: flex;
      flex-direction: column;
    }

    .summary-info .count {
      font-size: 32px;
      font-weight: 700;
      line-height: 1;
    }

    .summary-info .label {
      font-size: 14px;
      margin-top: 4px;
      opacity: 0.9;
    }

    .duplicates-list,
    .new-items-list {
      margin: 24px 0;
    }

    h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 500;
      margin: 16px 0 8px 0;
      color: #333;
    }

    h3 mat-icon {
      color: #e65100;
    }

    .help-text {
      color: #666;
      margin: 8px 0 16px 0;
      font-size: 14px;
    }

    .compact-list {
      padding: 0;
      max-height: 300px;
      overflow-y: auto;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
    }

    .compact-list mat-list-item {
      border-bottom: 1px solid #f5f5f5;
    }

    .compact-list mat-list-item:last-child {
      border-bottom: none;
    }

    .duplicate-item {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .exists-label {
      color: #e65100;
      font-size: 12px;
      background: #fff3e0;
      padding: 2px 8px;
      border-radius: 4px;
      font-weight: 500;
    }

    .item-details {
      font-size: 13px;
      color: #666;
      margin-top: 4px;
    }

    .more-items {
      text-align: center;
      color: #666;
      font-style: italic;
      margin-top: 8px;
      font-size: 14px;
    }

    .info-box {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: #e3f2fd;
      border-left: 4px solid #1976d2;
      border-radius: 4px;
      margin-top: 24px;
    }

    .info-box mat-icon {
      color: #1976d2;
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .info-box p {
      margin: 0;
      color: #1565c0;
      font-weight: 500;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      margin: 0 -24px -24px -24px;
      background: #f5f5f5;
      border-top: 1px solid #e0e0e0;
      gap: 8px;
    }

    mat-dialog-actions button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    @media (max-width: 768px) {
      .import-duplicates-dialog {
        min-width: 95vw;
      }

      .summary {
        grid-template-columns: 1fr;
      }

      mat-dialog-actions {
        flex-direction: column;
      }

      mat-dialog-actions button {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class ImportDuplicatesDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ImportDuplicatesDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ImportDuplicatesDialogData
  ) {}

  onImportNew(): void {
    this.dialogRef.close({
      action: 'import-new'
    } as ImportDuplicatesDialogResult);
  }

  onImportAll(): void {
    this.dialogRef.close({
      action: 'import-all'
    } as ImportDuplicatesDialogResult);
  }

  onCancel(): void {
    this.dialogRef.close({
      action: 'cancel'
    } as ImportDuplicatesDialogResult);
  }
}
