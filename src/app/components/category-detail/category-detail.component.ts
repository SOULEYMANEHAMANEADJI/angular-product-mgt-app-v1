import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-category-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatChipsModule
  ],
  template: `
    <div class="category-detail-dialog">
      <div class="dialog-header" [style.background]="category.color">
        <div class="header-content">
          <mat-icon>{{ category.icon }}</mat-icon>
          <h2 mat-dialog-title>Détails de la Catégorie</h2>
        </div>
        <button mat-icon-button (click)="onClose()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <div class="category-detail-content">
          <!-- Preview de l'icône et couleur -->
          <div class="preview-section">
            <div class="icon-preview" [style.background]="category.color">
              <mat-icon>{{ category.icon }}</mat-icon>
            </div>
            <div class="color-info">
              <span class="label">Couleur</span>
              <div class="color-box" [style.background]="category.color"></div>
            </div>
          </div>

          <mat-divider></mat-divider>

          <!-- Informations principales -->
          <div class="category-info-section">
            <div class="info-row">
              <span class="label">
                <mat-icon>label</mat-icon>
                Nom
              </span>
              <span class="value">{{ category.name }}</span>
            </div>

            <div class="info-row full-width">
              <span class="label">
                <mat-icon>description</mat-icon>
                Description
              </span>
              <span class="value description-text">{{ category.description }}</span>
            </div>

            <div class="info-row">
              <span class="label">
                <mat-icon>widgets</mat-icon>
                Icône
              </span>
              <span class="value">
                <mat-chip class="icon-chip">
                  <mat-icon>{{ category.icon }}</mat-icon>
                  {{ category.icon }}
                </mat-chip>
              </span>
            </div>
          </div>

          <mat-divider></mat-divider>

          <!-- Informations de date -->
          <div class="category-dates-section">
            <div class="info-row">
              <span class="label">
                <mat-icon>calendar_today</mat-icon>
                Créée le
              </span>
              <span class="value">{{ category.createdAt | date:'dd/MM/yyyy à HH:mm' }}</span>
            </div>

            <div class="info-row">
              <span class="label">
                <mat-icon>update</mat-icon>
                Modifiée le
              </span>
              <span class="value">{{ category.updatedAt | date:'dd/MM/yyyy à HH:mm' }}</span>
            </div>

            <div class="info-row">
              <span class="label">
                <mat-icon>fingerprint</mat-icon>
                ID
              </span>
              <span class="value id-value">{{ category.id }}</span>
            </div>
          </div>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onClose()">Fermer</button>
        <button mat-raised-button color="primary" (click)="onEdit()">
          <mat-icon>edit</mat-icon>
          Modifier
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .category-detail-dialog {
      width: 600px;
      max-width: 90vw;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      color: white;
      margin: -24px -24px 0 -24px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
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
      max-height: 70vh;
      overflow-y: auto;
    }

    .category-detail-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .preview-section {
      display: flex;
      align-items: center;
      gap: 24px;
      padding: 16px;
      background: #f9f9f9;
      border-radius: 12px;
    }

    .icon-preview {
      width: 100px;
      height: 100px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .icon-preview mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: white;
    }

    .color-info {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .color-info .label {
      font-size: 14px;
      font-weight: 500;
      color: #666;
    }

    .color-box {
      width: 120px;
      height: 40px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      border: 2px solid white;
    }

    .category-info-section,
    .category-dates-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      background: #f9f9f9;
      border-radius: 8px;
      transition: background 0.2s;
    }

    .info-row:hover {
      background: #f0f0f0;
    }

    .info-row.full-width {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }

    .label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
      color: #666;
      font-size: 14px;
    }

    .label mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: #667eea;
    }

    .value {
      font-size: 16px;
      font-weight: 500;
      color: #333;
      text-align: right;
    }

    .description-text {
      text-align: left;
      font-weight: 400;
      line-height: 1.6;
      color: #555;
    }

    .id-value {
      font-family: monospace;
      font-size: 12px;
      color: #999;
      word-break: break-all;
    }

    .icon-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      background: #667eea;
      color: white;
      font-weight: 500;
    }

    .icon-chip mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      gap: 12px;
      border-top: 1px solid #eee;
      margin: 0 -24px -24px -24px;
    }

    @media (max-width: 768px) {
      .category-detail-dialog {
        width: 95vw;
      }

      .preview-section {
        flex-direction: column;
      }

      .info-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }

      .value {
        text-align: left;
      }

      h2[mat-dialog-title] {
        font-size: 20px;
      }

      .icon-preview {
        width: 80px;
        height: 80px;
      }

      .icon-preview mat-icon {
        font-size: 36px;
        width: 36px;
        height: 36px;
      }
    }
  `]
})
export class CategoryDetailComponent {
  constructor(
    public dialogRef: MatDialogRef<CategoryDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public category: Category
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  onEdit(): void {
    this.dialogRef.close({ action: 'edit', category: this.category });
  }
}
