import { Component, Inject, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { CategoryService } from '../../services/category.service';
import { Category } from '../../models/category.model';
import { Observable, map, of, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

// Validator personnalisé pour s'assurer que le nom contient au moins une lettre
function validNameValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) {
    return null;
  }

  // Vérifie si le nom contient au moins une lettre (y compris les lettres accentuées)
  const hasLetter = /[a-zA-ZÀ-ÿ]/.test(value);

  // Vérifie si le nom ne contient que des chiffres ou caractères spéciaux
  const isOnlyNumbersOrSpecialChars = /^[^a-zA-ZÀ-ÿ]+$/.test(value);

  if (!hasLetter || isOnlyNumbersOrSpecialChars) {
    return { invalidName: { value } };
  }

  return null;
}

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule
  ],
  template: `
    <div class="dialog-header">
      <h2 mat-dialog-title>
        <mat-icon>{{ data.mode === 'create' ? 'add_circle' : 'edit' }}</mat-icon>
        {{ data.mode === 'create' ? 'Créer une Catégorie' : 'Modifier la Catégorie' }}
      </h2>
      <button mat-icon-button mat-dialog-close>
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content>
      <form [formGroup]="categoryForm" class="category-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nom de la Catégorie</mat-label>
          <input matInput
                 formControlName="name"
                 placeholder="ex: Électronique, Bureau"
                 required>
          <mat-icon matPrefix>label</mat-icon>
          <mat-error *ngIf="categoryForm.get('name')?.hasError('required')">
            Le nom est requis
          </mat-error>
          <mat-error *ngIf="categoryForm.get('name')?.hasError('minlength')">
            Le nom doit contenir au moins 2 caractères
          </mat-error>
          <mat-error *ngIf="categoryForm.get('name')?.hasError('invalidName')">
            Le nom doit contenir au moins une lettre (pas uniquement des chiffres)
          </mat-error>
          <mat-error *ngIf="categoryForm.get('name')?.hasError('nameNotUnique')">
            Ce nom de catégorie existe déjà
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea matInput
                    formControlName="description"
                    placeholder="Brève description de la catégorie"
                    rows="3"
                    required></textarea>
          <mat-icon matPrefix>description</mat-icon>
          <mat-error *ngIf="categoryForm.get('description')?.hasError('required')">
            La description est requise
          </mat-error>
        </mat-form-field>

        <div class="form-row">
          <mat-form-field appearance="outline">
            <mat-label>Icône</mat-label>
            <mat-select formControlName="icon" required>
              <mat-option *ngFor="let icon of availableIcons" [value]="icon.value">
                <mat-icon>{{ icon.value }}</mat-icon>
                {{ icon.label }}
              </mat-option>
            </mat-select>
            <mat-icon matPrefix>emoji_symbols</mat-icon>
            <mat-error>L'icône est requise</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Couleur</mat-label>
            <mat-select formControlName="color" required>
              <mat-option *ngFor="let color of availableColors" [value]="color.value">
                <span class="color-preview" [style.background]="color.value"></span>
                {{ color.label }}
              </mat-option>
            </mat-select>
            <mat-icon matPrefix>palette</mat-icon>
            <mat-error>La couleur est requise</mat-error>
          </mat-form-field>
        </div>

        <div class="preview-section">
          <h4>Aperçu :</h4>
          <div class="category-preview"
               [style.background]="categoryForm.get('color')?.value || '#667eea'">
            <mat-icon>{{ categoryForm.get('icon')?.value || 'category' }}</mat-icon>
            <span>{{ categoryForm.get('name')?.value || 'Nom de la Catégorie' }}</span>
          </div>
        </div>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Annuler</button>
      <button mat-raised-button
              color="primary"
              [disabled]="categoryForm.invalid || categoryForm.pending"
              (click)="save()">
        <mat-icon>save</mat-icon>
        {{ data.mode === 'create' ? 'Créer' : 'Modifier' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: -24px -24px 0 -24px;
      padding: 20px 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .dialog-header h2 {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0;
      font-size: 22px;
      font-weight: 500;
    }

    .dialog-header button {
      color: white;
    }

    mat-dialog-content {
      padding: 24px;
      min-width: 500px;
      max-width: 700px;
      max-height: 80vh;
      overflow-y: auto;
    }

    .category-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .color-preview {
      display: inline-block;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      margin-right: 8px;
      vertical-align: middle;
      border: 2px solid #ddd;
    }

    .preview-section {
      margin-top: 8px;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .preview-section h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      color: #666;
      font-weight: 600;
    }

    .category-preview {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      border-radius: 20px;
      color: white;
      font-weight: 600;
      font-size: 14px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }

    .category-preview mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      margin: 0 -24px -24px -24px;
      border-top: 1px solid #e0e0e0;
      gap: 12px;
    }

    mat-dialog-actions button {
      margin-left: 8px;
    }

    /* Responsive */
    @media (max-width: 768px) {
      mat-dialog-content {
        min-width: 90vw;
        max-width: 90vw;
        padding: 16px;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .dialog-header h2 {
        font-size: 18px;
      }
    }

    @media (max-width: 480px) {
      mat-dialog-content {
        min-width: 95vw;
        max-width: 95vw;
        padding: 12px;
      }

      .dialog-header {
        padding: 16px;
      }

      .dialog-header h2 {
        font-size: 16px;
      }

      mat-dialog-actions {
        flex-direction: column-reverse;

        button {
          width: 100%;
          margin-left: 0;
        }
      }
    }
  `]
})
export class CategoryFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  public dialogRef = inject(MatDialogRef<CategoryFormComponent>);

  categoryForm!: FormGroup;

  availableIcons = [
    { value: 'computer', label: 'Ordinateur' },
    { value: 'headphones', label: 'Casques' },
    { value: 'keyboard', label: 'Clavier' },
    { value: 'mouse', label: 'Souris' },
    { value: 'storage', label: 'Stockage' },
    { value: 'business_center', label: 'Bureau' },
    { value: 'devices', label: 'Appareils' },
    { value: 'phone_android', label: 'Mobile' },
    { value: 'extension', label: 'Accessoires' },
    { value: 'category', label: 'Catégorie' }
  ];

  availableColors = [
    { value: '#667eea', label: 'Violet' },
    { value: '#f093fb', label: 'Rose' },
    { value: '#4facfe', label: 'Bleu' },
    { value: '#43e97b', label: 'Vert' },
    { value: '#fa709a', label: 'Rose Vif' },
    { value: '#feca57', label: 'Jaune' },
    { value: '#ff6348', label: 'Rouge' },
    { value: '#48dbfb', label: 'Cyan' },
    { value: '#ff9ff3', label: 'Magenta' },
    { value: '#54a0ff', label: 'Bleu Clair' }
  ];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { mode: 'create' | 'edit', category?: Category }
  ) {}

  ngOnInit(): void {
    this.categoryForm = this.fb.group({
      name: [
        this.data.category?.name || '',
        [Validators.required, Validators.minLength(2), validNameValidator],
        [this.uniqueNameValidator.bind(this)]
      ],
      description: [this.data.category?.description || '', Validators.required],
      icon: [this.data.category?.icon || 'category', Validators.required],
      color: [this.data.category?.color || '#667eea', Validators.required]
    });
  }

  uniqueNameValidator(control: AbstractControl): Observable<ValidationErrors | null> {
    if (!control.value) {
      return of(null);
    }

    const excludeId = this.data.category?.id;

    // Utiliser directement le service sans debounce car c'est déjà un validateur async
    return this.categoryService.isCategoryNameUnique(control.value, excludeId).pipe(
      map(isUnique => {
        console.log('Category name validation:', control.value, 'isUnique:', isUnique, 'excludeId:', excludeId);
        return isUnique ? null : { nameNotUnique: true };
      })
    );
  }

  save(): void {
    if (this.categoryForm.valid) {
      this.dialogRef.close(this.categoryForm.value);
    }
  }
}
