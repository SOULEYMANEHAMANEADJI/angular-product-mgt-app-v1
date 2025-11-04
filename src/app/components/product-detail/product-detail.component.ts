import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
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
    <div class="product-detail-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>
          <mat-icon>info</mat-icon>
          Détails du Produit
        </h2>
        <button mat-icon-button (click)="onClose()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <div class="product-detail-content">
          <!-- Image du produit -->
          <div class="product-image-section">
            <img [src]="product.image"
                 [alt]="product.name"
                 onerror="this.src='https://via.placeholder.com/300?text=No+Image'">
          </div>

          <mat-divider></mat-divider>

          <!-- Informations principales -->
          <div class="product-info-section">
            <div class="info-row">
              <span class="label">
                <mat-icon>badge</mat-icon>
                Nom
              </span>
              <span class="value">{{ product.name }}</span>
            </div>

            <div class="info-row">
              <span class="label">
                <mat-icon>category</mat-icon>
                Catégorie
              </span>
              <span class="value">
                <mat-chip class="category-chip">{{ product.category }}</mat-chip>
              </span>
            </div>

            <div class="info-row">
              <span class="label">
                <mat-icon>euro</mat-icon>
                Prix
              </span>
              <span class="value price">{{ product.price | number:'1.2-2' }} €</span>
            </div>

            <div class="info-row">
              <span class="label">
                <mat-icon>inventory</mat-icon>
                Quantité
              </span>
              <span class="value" [class.low-stock]="product.quantity < 10">
                {{ product.quantity }} unité(s)
              </span>
            </div>

            <div class="info-row">
              <span class="label">
                <mat-icon>info_outline</mat-icon>
                Statut
              </span>
              <span class="value">
                <mat-chip [ngClass]="'status-' + product.status">
                  {{ getStatusLabel(product.status) }}
                </mat-chip>
              </span>
            </div>
          </div>

          <mat-divider></mat-divider>

          <!-- Informations de date -->
          <div class="product-dates-section">
            <div class="info-row">
              <span class="label">
                <mat-icon>calendar_today</mat-icon>
                Créé le
              </span>
              <span class="value">{{ product.createdAt | date:'dd/MM/yyyy à HH:mm' }}</span>
            </div>

            <div class="info-row">
              <span class="label">
                <mat-icon>update</mat-icon>
                Modifié le
              </span>
              <span class="value">{{ product.updatedAt | date:'dd/MM/yyyy à HH:mm' }}</span>
            </div>

            <div class="info-row">
              <span class="label">
                <mat-icon>fingerprint</mat-icon>
                ID
              </span>
              <span class="value id-value">{{ product.id }}</span>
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
    .product-detail-dialog {
      width: 600px;
      max-width: 90vw;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      margin: -24px -24px 0 -24px;
    }

    h2[mat-dialog-title] {
      display: flex;
      align-items: center;
      gap: 12px;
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

    .product-detail-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .product-image-section {
      display: flex;
      justify-content: center;
      padding: 16px;
      background: #f5f5f5;
      border-radius: 12px;
    }

    .product-image-section img {
      max-width: 100%;
      max-height: 300px;
      object-fit: contain;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .product-info-section,
    .product-dates-section {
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

    .price {
      color: #667eea;
      font-weight: 600;
      font-size: 18px;
    }

    .low-stock {
      color: #f44336;
      font-weight: 600;
    }

    .id-value {
      font-family: monospace;
      font-size: 12px;
      color: #999;
      word-break: break-all;
    }

    .category-chip {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      font-weight: 500;
    }

    mat-chip.status-active {
      background: #e8f5e9;
      color: #2e7d32;
    }

    mat-chip.status-inactive {
      background: #fff3e0;
      color: #ef6c00;
    }

    mat-chip.status-discontinued {
      background: #ffebee;
      color: #c62828;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      gap: 12px;
      border-top: 1px solid #eee;
      margin: 0 -24px -24px -24px;
    }

    @media (max-width: 768px) {
      .product-detail-dialog {
        width: 95vw;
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
    }
  `]
})
export class ProductDetailComponent {
  constructor(
    public dialogRef: MatDialogRef<ProductDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public product: Product
  ) {}

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'active': 'Actif',
      'inactive': 'Inactif',
      'discontinued': 'Discontinué'
    };
    return labels[status] || status;
  }

  onClose(): void {
    this.dialogRef.close();
  }

  onEdit(): void {
    this.dialogRef.close({ action: 'edit', product: this.product });
  }
}
