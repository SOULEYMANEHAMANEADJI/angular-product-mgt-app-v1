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
import { MatRadioModule } from '@angular/material/radio';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormsModule } from '@angular/forms';
import { DuplicateGroup } from '../../services/duplicate-detector.service';

export interface DuplicateItem<T> {
  group: DuplicateGroup<T>;
  selected: boolean;
  action: 'keep-original' | 'keep-all' | 'merge'; // Action à effectuer
  itemsToDelete: string[]; // IDs des éléments à supprimer
}

export interface DuplicateManagerData<T> {
  groups: DuplicateGroup<T>[];
  type: 'products' | 'categories';
}

export interface DuplicateManagerResult {
  confirmed: boolean;
  action: 'delete-duplicates' | 'merge' | 'cancel';
  itemsToDelete: string[];
  itemsToMerge?: { originalId: string; duplicateIds: string[] }[];
}

@Component({
  selector: 'app-duplicate-manager-dialog',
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
    MatDividerModule,
    MatRadioModule,
    MatExpansionModule
  ],
  template: `
    <div class="duplicate-manager-dialog">
      <div class="dialog-header">
        <div class="header-content">
          <mat-icon>content_copy</mat-icon>
          <h2 mat-dialog-title>
            Gestion des Doublons - {{ getTitle() }}
          </h2>
        </div>
        <button mat-icon-button
                (click)="onCancel()"
                class="close-button"
                aria-label="Fermer le dialogue">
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
              <mat-icon>layers</mat-icon>
              <div class="stat-info">
                <span class="stat-label">Groupes de doublons</span>
                <span class="stat-value">{{ duplicateItems().length }}</span>
              </div>
            </div>
            <div class="stat-card duplicate">
              <mat-icon>content_copy</mat-icon>
              <div class="stat-info">
                <span class="stat-label">Total doublons</span>
                <span class="stat-value">{{ getTotalDuplicates() }}</span>
              </div>
            </div>
            <div class="stat-card selected">
              <mat-icon>check_circle</mat-icon>
              <div class="stat-info">
                <span class="stat-label">Sélectionnés</span>
                <span class="stat-value">{{ getSelectedCount() }}</span>
              </div>
            </div>
          </div>
        </div>

        <mat-divider></mat-divider>

        <!-- Warning -->
        <div class="warning-section">
          <mat-icon>warning</mat-icon>
          <div class="warning-content">
            <h4>{{ getTotalDuplicates() }} doublon(s) détecté(s) dans votre base de données</h4>
            <p>Sélectionnez les groupes à traiter et choisissez l'action appropriée pour chaque groupe.</p>
          </div>
        </div>

        <!-- Actions globales -->
        <div class="actions-section">
          <h3>
            <mat-icon>settings</mat-icon>
            Actions Globales
          </h3>
          <div class="actions-grid">
            <button mat-stroked-button (click)="selectAll()">
              <mat-icon>check_box</mat-icon>
              Tout sélectionner
            </button>
            <button mat-stroked-button (click)="deselectAll()">
              <mat-icon>check_box_outline_blank</mat-icon>
              Tout désélectionner
            </button>
            <button mat-stroked-button color="primary" (click)="setAllAction('keep-original')">
              <mat-icon>filter_1</mat-icon>
              Garder tous les originaux
            </button>
            <button mat-stroked-button color="warn" (click)="setAllAction('merge')">
              <mat-icon>merge</mat-icon>
              Fusionner tous
            </button>
          </div>
        </div>

        <mat-divider></mat-divider>

        <!-- Liste des groupes de doublons -->
        <div class="groups-section">
          <h3>
            <mat-icon>list</mat-icon>
            Groupes de Doublons ({{ duplicateItems().length }})
          </h3>

          <mat-accordion>
            <mat-expansion-panel *ngFor="let item of duplicateItems(); let i = index" [expanded]="i === 0">
              <mat-expansion-panel-header>
                <mat-panel-title>
                  <mat-checkbox
                    [(ngModel)]="item.selected"
                    (change)="onSelectionChange()"
                    (click)="$event.stopPropagation()">
                  </mat-checkbox>
                  <div class="panel-title-content">
                    <span class="group-name">{{ item.group.key }}</span>
                    <mat-chip class="count-chip">
                      {{ item.group.count }} éléments
                    </mat-chip>
                    <mat-chip class="duplicate-chip">
                      {{ item.group.duplicates.length }} doublon(s)
                    </mat-chip>
                  </div>
                </mat-panel-title>
              </mat-expansion-panel-header>

              <div class="panel-content">
                <!-- Action à effectuer -->
                <div class="action-selector">
                  <h4>Action à effectuer:</h4>
                  <mat-radio-group [(ngModel)]="item.action" (change)="updateItemsToDelete(item)">
                    <mat-radio-button value="keep-original">
                      <mat-icon>filter_1</mat-icon>
                      Garder l'original et supprimer les doublons ({{ item.group.duplicates.length }})
                    </mat-radio-button>
                    <mat-radio-button value="keep-all">
                      <mat-icon>done_all</mat-icon>
                      Garder tous les éléments (ne rien faire)
                    </mat-radio-button>
                    <mat-radio-button value="merge">
                      <mat-icon>merge</mat-icon>
                      Fusionner en un seul élément
                    </mat-radio-button>
                  </mat-radio-group>
                </div>

                <mat-divider></mat-divider>

                <!-- Liste des éléments -->
                <div class="items-list">
                  <h4>Éléments du groupe:</h4>

                  <!-- Original -->
                  <div class="item-card original-item">
                    <div class="item-header">
                      <mat-icon>star</mat-icon>
                      <span class="item-label">ORIGINAL (le plus ancien)</span>
                      <mat-chip class="status-chip">À conserver</mat-chip>
                    </div>
                    <div class="item-details" *ngIf="data.type === 'products'">
                      <div class="detail-row">
                        <span class="label">Nom:</span>
                        <span class="value">{{ item.group.original.name }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">Prix:</span>
                        <span class="value">{{ item.group.original.price | number:'1.2-2' }} €</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">Quantité:</span>
                        <span class="value">{{ item.group.original.quantity }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">Créé le:</span>
                        <span class="value">{{ item.group.original.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">ID:</span>
                        <span class="value id-value">{{ item.group.original.id }}</span>
                      </div>
                    </div>
                    <div class="item-details" *ngIf="data.type === 'categories'">
                      <div class="detail-row">
                        <span class="label">Nom:</span>
                        <span class="value">{{ item.group.original.name }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">Description:</span>
                        <span class="value">{{ item.group.original.description }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">Créé le:</span>
                        <span class="value">{{ item.group.original.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">ID:</span>
                        <span class="value id-value">{{ item.group.original.id }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- Doublons -->
                  <div class="item-card duplicate-item" *ngFor="let duplicate of item.group.duplicates; let j = index">
                    <div class="item-header">
                      <mat-icon>content_copy</mat-icon>
                      <span class="item-label">DOUBLON {{ j + 1 }}</span>
                      <mat-chip class="warning-chip" *ngIf="item.action === 'keep-original'">
                        À supprimer
                      </mat-chip>
                      <mat-chip class="keep-chip" *ngIf="item.action === 'keep-all'">
                        À conserver
                      </mat-chip>
                      <mat-chip class="merge-chip" *ngIf="item.action === 'merge'">
                        À fusionner
                      </mat-chip>
                    </div>
                    <div class="item-details" *ngIf="data.type === 'products'">
                      <div class="detail-row">
                        <span class="label">Nom:</span>
                        <span class="value">{{ duplicate.name }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">Prix:</span>
                        <span class="value">{{ duplicate.price | number:'1.2-2' }} €</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">Quantité:</span>
                        <span class="value">{{ duplicate.quantity }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">Créé le:</span>
                        <span class="value">{{ duplicate.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">ID:</span>
                        <span class="value id-value">{{ duplicate.id }}</span>
                      </div>
                    </div>
                    <div class="item-details" *ngIf="data.type === 'categories'">
                      <div class="detail-row">
                        <span class="label">Nom:</span>
                        <span class="value">{{ duplicate.name }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">Description:</span>
                        <span class="value">{{ duplicate.description }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">Créé le:</span>
                        <span class="value">{{ duplicate.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                      </div>
                      <div class="detail-row">
                        <span class="label">ID:</span>
                        <span class="value id-value">{{ duplicate.id }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </mat-expansion-panel>
          </mat-accordion>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">
          <mat-icon>close</mat-icon>
          Annuler
        </button>
        <button mat-raised-button
                color="warn"
                [disabled]="getItemsToDeleteCount() === 0"
                (click)="onConfirm()">
          <mat-icon>delete</mat-icon>
          Supprimer {{ getItemsToDeleteCount() }} doublon(s)
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .duplicate-manager-dialog {
      width: 95vw;
      max-width: 1400px;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      background: linear-gradient(135deg, #ff9800 0%, #f44336 100%);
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
      color: #ff9800;
    }

    h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      font-weight: 500;
      color: #666;
    }

    .stats-section {
      margin-bottom: 24px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: #f5f5f5;
      border-radius: 8px;
      border-left: 4px solid #2196f3;
    }

    .stat-card.duplicate {
      border-left-color: #ff9800;
    }

    .stat-card.selected {
      border-left-color: #4caf50;
    }

    .stat-card mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #2196f3;
    }

    .stat-card.duplicate mat-icon {
      color: #ff9800;
    }

    .stat-card.selected mat-icon {
      color: #4caf50;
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

    .actions-section {
      margin: 24px 0;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
    }

    .groups-section {
      margin-top: 24px;
    }

    mat-expansion-panel {
      margin-bottom: 12px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .panel-title-content {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
      margin-left: 12px;
    }

    .group-name {
      font-weight: 600;
      color: #333;
      font-size: 16px;
    }

    .count-chip {
      background: #e3f2fd;
      color: #1976d2;
      font-size: 11px;
      min-height: 24px;
    }

    .duplicate-chip {
      background: #fff3e0;
      color: #e65100;
      font-size: 11px;
      min-height: 24px;
    }

    .panel-content {
      padding: 16px 0;
    }

    .action-selector {
      margin-bottom: 16px;
    }

    mat-radio-group {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 12px;
    }

    mat-radio-button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .items-list {
      margin-top: 16px;
    }

    .item-card {
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
      background: white;
    }

    .original-item {
      border-color: #4caf50;
      background: #f1f8f4;
    }

    .duplicate-item {
      border-color: #ff9800;
      background: #fff8f0;
    }

    .item-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
    }

    .item-header mat-icon {
      color: #ff9800;
    }

    .original-item .item-header mat-icon {
      color: #4caf50;
    }

    .item-label {
      font-weight: 600;
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
    }

    .status-chip {
      background: #e8f5e9;
      color: #2e7d32;
      font-size: 11px;
      min-height: 24px;
      margin-left: auto;
    }

    .warning-chip {
      background: #ffebee;
      color: #c62828;
      font-size: 11px;
      min-height: 24px;
      margin-left: auto;
    }

    .keep-chip {
      background: #e3f2fd;
      color: #1976d2;
      font-size: 11px;
      min-height: 24px;
      margin-left: auto;
    }

    .merge-chip {
      background: #f3e5f5;
      color: #7b1fa2;
      font-size: 11px;
      min-height: 24px;
      margin-left: auto;
    }

    .item-details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 8px;
    }

    .detail-row {
      display: flex;
      gap: 8px;
    }

    .detail-row .label {
      font-weight: 600;
      color: #666;
      font-size: 13px;
      min-width: 80px;
    }

    .detail-row .value {
      color: #333;
      font-size: 13px;
    }

    .id-value {
      font-family: monospace;
      font-size: 11px;
      color: #999;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      gap: 12px;
      border-top: 1px solid #eee;
      margin: 0 -24px -24px -24px;
    }

    @media (max-width: 768px) {
      .duplicate-manager-dialog {
        width: 98vw;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .actions-grid {
        grid-template-columns: 1fr;
      }

      .item-details {
        grid-template-columns: 1fr;
      }

      h2[mat-dialog-title] {
        font-size: 18px;
      }
    }
  `]
})
export class DuplicateManagerDialogComponent {
  duplicateItems = signal<DuplicateItem<any>[]>([]);
  selectedCount = signal(0);

  constructor(
    public dialogRef: MatDialogRef<DuplicateManagerDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DuplicateManagerData<any>
  ) {
    // Initialiser les items
    const items: DuplicateItem<any>[] = data.groups.map(group => ({
      group,
      selected: true, // Par défaut, tout est sélectionné
      action: 'keep-original', // Par défaut, garder l'original
      itemsToDelete: group.duplicates.map(d => d.id)
    }));

    this.duplicateItems.set(items);
    this.updateSelectedCount();
  }

  getTitle(): string {
    return this.data.type === 'products' ? 'Produits' : 'Catégories';
  }

  getTotalDuplicates(): number {
    return this.data.groups.reduce((total, group) => total + group.duplicates.length, 0);
  }

  getSelectedCount(): number {
    return this.selectedCount();
  }

  getItemsToDeleteCount(): number {
    return this.duplicateItems()
      .filter(item => item.selected)
      .reduce((total, item) => total + item.itemsToDelete.length, 0);
  }

  selectAll(): void {
    this.duplicateItems().forEach(item => {
      item.selected = true;
    });
    this.updateSelectedCount();
  }

  deselectAll(): void {
    this.duplicateItems().forEach(item => {
      item.selected = false;
    });
    this.updateSelectedCount();
  }

  setAllAction(action: 'keep-original' | 'keep-all' | 'merge'): void {
    this.duplicateItems().forEach(item => {
      item.action = action;
      this.updateItemsToDelete(item);
    });
  }

  updateItemsToDelete(item: DuplicateItem<any>): void {
    if (item.action === 'keep-original') {
      item.itemsToDelete = item.group.duplicates.map(d => d.id);
    } else if (item.action === 'keep-all') {
      item.itemsToDelete = [];
    } else if (item.action === 'merge') {
      item.itemsToDelete = item.group.duplicates.map(d => d.id);
    }
  }

  onSelectionChange(): void {
    this.updateSelectedCount();
  }

  updateSelectedCount(): void {
    const count = this.duplicateItems().filter(item => item.selected).length;
    this.selectedCount.set(count);
  }

  onConfirm(): void {
    const selectedItems = this.duplicateItems().filter(item => item.selected);

    if (selectedItems.length === 0) {
      return;
    }

    const itemsToDelete: string[] = [];
    const itemsToMerge: { originalId: string; duplicateIds: string[] }[] = [];

    selectedItems.forEach(item => {
      if (item.action === 'keep-original') {
        itemsToDelete.push(...item.itemsToDelete);
      } else if (item.action === 'merge') {
        itemsToMerge.push({
          originalId: item.group.original.id,
          duplicateIds: item.group.duplicates.map(d => d.id)
        });
        // Pour la fusion, on supprime aussi les doublons après avoir fusionné
        itemsToDelete.push(...item.itemsToDelete);
      }
      // Si 'keep-all', on ne fait rien
    });

    const result: DuplicateManagerResult = {
      confirmed: true,
      action: itemsToMerge.length > 0 ? 'merge' : 'delete-duplicates',
      itemsToDelete,
      itemsToMerge: itemsToMerge.length > 0 ? itemsToMerge : undefined
    };

    this.dialogRef.close(result);
  }

  onCancel(): void {
    this.dialogRef.close({ confirmed: false, action: 'cancel', itemsToDelete: [] });
  }
}
