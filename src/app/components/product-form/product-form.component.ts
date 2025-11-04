import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { ImageUploadComponent } from '../image-upload/image-upload.component';

// Validateur personnalisé pour prix positif
function positiveNumberValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (value !== null && value !== undefined && value <= 0) {
    return { positiveNumber: { value } };
  }
  return null;
}

// Validateur personnalisé pour quantité positive ou zéro
function nonNegativeNumberValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (value !== null && value !== undefined && value < 0) {
    return { nonNegative: { value } };
  }
  return null;
}

// Validateur pour nom valide (doit contenir au moins une lettre)
function validNameValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) return null;

  // Doit contenir au moins une lettre
  const hasLetter = /[a-zA-ZÀ-ÿ]/.test(value);
  // Ne peut pas être uniquement des chiffres ou caractères spéciaux
  const isOnlyNumbersOrSpecialChars = /^[^a-zA-ZÀ-ÿ]+$/.test(value);

  if (!hasLetter || isOnlyNumbersOrSpecialChars) {
    return { invalidName: { value } };
  }

  return null;
}

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    ImageUploadComponent
  ],
  template: `
    <form [formGroup]="productForm" (ngSubmit)="onSubmit()">
      <h2 mat-dialog-title>
        {{ data.mode === 'create' ? 'Créer un Nouveau Produit' : 'Modifier le Produit' }}
      </h2>

      <mat-dialog-content>
        <div class="form-grid">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Nom du Produit</mat-label>
            <input matInput formControlName="name" placeholder="Entrez le nom du produit">
            <mat-error *ngIf="productForm.get('name')?.hasError('required')">
              Le nom du produit est requis
            </mat-error>
            <mat-error *ngIf="productForm.get('name')?.hasError('minlength')">
              Le nom doit contenir au moins 3 caractères
            </mat-error>
            <mat-error *ngIf="productForm.get('name')?.hasError('invalidName')">
              Le nom doit contenir au moins une lettre (pas uniquement des chiffres)
            </mat-error>
            <mat-error *ngIf="productForm.get('name')?.hasError('uniqueName')">
              Ce nom de produit existe déjà
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Catégorie</mat-label>
            <mat-select formControlName="category">
              <mat-option value="Electronics">Électronique</mat-option>
              <mat-option value="Accessories">Accessoires</mat-option>
              <mat-option value="Peripherals">Périphériques</mat-option>
              <mat-option value="Storage">Stockage</mat-option>
              <mat-option value="Office">Bureau</mat-option>
              <mat-option value="Other">Autre</mat-option>
            </mat-select>
            <mat-error *ngIf="productForm.get('category')?.hasError('required')">
              La catégorie est requise
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Prix (€)</mat-label>
            <input matInput type="number" step="0.01" formControlName="price" placeholder="0.00">
            <mat-error *ngIf="productForm.get('price')?.hasError('required')">
              Le prix est requis
            </mat-error>
            <mat-error *ngIf="productForm.get('price')?.hasError('min') || productForm.get('price')?.hasError('positiveNumber')">
              Le prix doit être supérieur à 0
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Quantité</mat-label>
            <input matInput type="number" formControlName="quantity" placeholder="0">
            <mat-error *ngIf="productForm.get('quantity')?.hasError('required')">
              La quantité est requise
            </mat-error>
            <mat-error *ngIf="productForm.get('quantity')?.hasError('min') || productForm.get('quantity')?.hasError('nonNegative')">
              La quantité doit être 0 ou plus
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Statut</mat-label>
            <mat-select formControlName="status">
              <mat-option value="active">Actif</mat-option>
              <mat-option value="inactive">Inactif</mat-option>
              <mat-option value="discontinued">Discontinué</mat-option>
            </mat-select>
            <mat-error *ngIf="productForm.get('status')?.hasError('required')">
              Le statut est requis
            </mat-error>
          </mat-form-field>

          <div class="image-upload-section full-width">
            <label class="image-label">Image du Produit *</label>
            <app-image-upload formControlName="image"></app-image-upload>
            <mat-error *ngIf="productForm.get('image')?.hasError('required') && productForm.get('image')?.touched" class="image-error">
              L'image du produit est requise
            </mat-error>
          </div>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="onCancel()">Annuler</button>
        <button mat-raised-button color="primary"
                type="submit"
                [disabled]="productForm.invalid">
          {{ data.mode === 'create' ? 'Créer' : 'Mettre à jour' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    h2[mat-dialog-title] {
      margin: 0 0 16px 0;
      font-size: 24px;
      font-weight: 500;
      color: #333;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 16px;
    }

    mat-form-field {
      width: 100%;
    }

    .full-width {
      grid-column: 1 / -1;
    }

    .image-upload-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .image-label {
      font-size: 14px;
      font-weight: 500;
      color: rgba(0, 0, 0, 0.6);
      margin-bottom: 8px;
    }

    .image-error {
      color: #f44336;
      font-size: 12px;
      margin-top: 8px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    mat-dialog-content {
      width: 600px;
      max-width: 90vw;
      max-height: 80vh;
      overflow-y: auto;
      padding: 0 24px;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      gap: 12px;
    }

    /* Responsive */
    @media (max-width: 768px) {
      mat-dialog-content {
        min-width: 90vw;
        max-width: 90vw;
        padding: 0 16px;
      }

      .form-grid {
        grid-template-columns: 1fr;
        gap: 12px;
      }

      h2[mat-dialog-title] {
        font-size: 20px;
      }
    }

    @media (max-width: 480px) {
      mat-dialog-content {
        min-width: 95vw;
        max-width: 95vw;
        padding: 0 12px;
      }

      h2[mat-dialog-title] {
        font-size: 18px;
      }

      mat-dialog-actions {
        flex-direction: column-reverse;

        button {
          width: 100%;
        }
      }
    }
  `]
})
export class ProductFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ProductFormComponent>);
  private productService = inject(ProductService);

  productForm!: FormGroup;

  data: { mode: 'create' | 'edit'; product?: Product };

  constructor(
    @Inject(MAT_DIALOG_DATA) injectedData: { mode: 'create' | 'edit'; product?: Product } | null
  ) {
    // Assurer que data existe avec des valeurs par défaut
    this.data = injectedData || { mode: 'create' };
  }

  ngOnInit() {
    // Utiliser les valeurs du produit existant si en mode édition
    const product = this.data.product;

    this.productForm = this.fb.group({
      name: [
        product?.name || '',
        [Validators.required, Validators.minLength(3), validNameValidator],
        [this.uniqueNameValidator.bind(this)]
      ],
      category: [product?.category || 'Electronics', Validators.required],
      price: [product?.price || 0, [Validators.required, Validators.min(0.01), positiveNumberValidator]],
      quantity: [product?.quantity || 0, [Validators.required, Validators.min(0), nonNegativeNumberValidator]],
      status: [product?.status || 'active', Validators.required],
      image: [product?.image || '', Validators.required]
    });
  }

  // Validateur async pour nom unique
  uniqueNameValidator(control: AbstractControl): Promise<ValidationErrors | null> {
    return new Promise((resolve) => {
      if (!control.value) {
        resolve(null);
        return;
      }

      const currentProducts = this.productService.products();
      const nameExists = currentProducts.some(product => {
        const isDifferentProduct = this.data.mode === 'edit'
          ? product.id !== this.data.product?.id
          : true;
        return isDifferentProduct && product.name.toLowerCase() === control.value.toLowerCase();
      });

      if (nameExists) {
        resolve({ uniqueName: { value: control.value } });
      } else {
        resolve(null);
      }
    });
  }

  onSubmit() {
    if (this.productForm.valid) {
      this.dialogRef.close(this.productForm.value);
    }
  }

  onCancel() {
    this.dialogRef.close();
  }
}
