import { Injectable, inject } from '@angular/core';
import { Product } from '../models/product.model';
import { Category } from '../models/category.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ImportItem, ValidationError } from '../components/import-preview-dialog/import-preview-dialog.component';

@Injectable({
  providedIn: 'root'
})
export class ImportExportService {
  private snackBar = inject(MatSnackBar);

  // Export products to CSV
  exportProductsToCSV(products: Product[]): void {
    if (products.length === 0) {
      this.showError('No products to export');
      return;
    }

    const headers = ['ID', 'Name', 'Category', 'Price', 'Quantity', 'Image', 'Status', 'Created At', 'Updated At'];
    const rows = products.map(p => [
      p.id,
      p.name,
      p.category,
      p.price.toString(),
      p.quantity.toString(),
      p.image,
      p.status,
      p.createdAt,
      p.updatedAt
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    this.downloadFile(csvContent, 'products.csv', 'text/csv');
    this.showSuccess(`Exported ${products.length} products successfully`);
  }

  // Export products to JSON
  exportProductsToJSON(products: Product[]): void {
    if (products.length === 0) {
      this.showError('No products to export');
      return;
    }

    const jsonContent = JSON.stringify(products, null, 2);
    this.downloadFile(jsonContent, 'products.json', 'application/json');
    this.showSuccess(`Exported ${products.length} products successfully`);
  }

  // Export categories to CSV
  exportCategoriesToCSV(categories: Category[]): void {
    if (categories.length === 0) {
      this.showError('No categories to export');
      return;
    }

    const headers = ['ID', 'Name', 'Description', 'Icon', 'Color', 'Created At', 'Updated At'];
    const rows = categories.map(c => [
      c.id,
      c.name,
      c.description,
      c.icon,
      c.color,
      c.createdAt,
      c.updatedAt
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    this.downloadFile(csvContent, 'categories.csv', 'text/csv');
    this.showSuccess(`Exported ${categories.length} categories successfully`);
  }

  // Export categories to JSON
  exportCategoriesToJSON(categories: Category[]): void {
    if (categories.length === 0) {
      this.showError('No categories to export');
      return;
    }

    const jsonContent = JSON.stringify(categories, null, 2);
    this.downloadFile(jsonContent, 'categories.json', 'application/json');
    this.showSuccess(`Exported ${categories.length} categories successfully`);
  }

  // Import products from JSON
  importProductsFromJSON(file: File): Promise<Product[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const products = JSON.parse(content) as Product[];

          if (!Array.isArray(products)) {
            throw new Error('Invalid JSON format: expected an array');
          }

          // Validate product structure
          const isValid = products.every(p =>
            p.name && p.price !== undefined && p.quantity !== undefined && p.status
          );

          if (!isValid) {
            throw new Error('Invalid product data: missing required fields');
          }

          this.showSuccess(`Successfully imported ${products.length} products`);
          resolve(products);
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Failed to parse JSON file';
          this.showError(errorMsg);
          reject(error);
        }
      };

      reader.onerror = () => {
        this.showError('Failed to read file');
        reject(new Error('File read error'));
      };

      reader.readAsText(file);
    });
  }

  // Import products from CSV
  importProductsFromCSV(file: File): Promise<Partial<Product>[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const lines = content.split('\n').filter(line => line.trim());

          if (lines.length < 2) {
            throw new Error('CSV file is empty or has no data');
          }

          const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
          const products: Partial<Product>[] = [];

          for (let i = 1; i < lines.length; i++) {
            const values = this.parseCSVLine(lines[i]);
            const product: Partial<Product> = {};

            headers.forEach((header, index) => {
              const value = values[index]?.trim().replace(/"/g, '');
              switch (header.toLowerCase()) {
                case 'name':
                  product.name = value;
                  break;
                case 'category':
                  product.category = value;
                  break;
                case 'price':
                  product.price = parseFloat(value);
                  break;
                case 'quantity':
                  product.quantity = parseInt(value, 10);
                  break;
                case 'image':
                  product.image = value;
                  break;
                case 'status':
                  product.status = value as 'active' | 'inactive' | 'discontinued';
                  break;
              }
            });

            if (product.name && product.price !== undefined && product.quantity !== undefined) {
              products.push(product);
            }
          }

          this.showSuccess(`Successfully parsed ${products.length} products from CSV`);
          resolve(products);
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Failed to parse CSV file';
          this.showError(errorMsg);
          reject(error);
        }
      };

      reader.onerror = () => {
        this.showError('Failed to read file');
        reject(new Error('File read error'));
      };

      reader.readAsText(file);
    });
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current);
    return result;
  }

  // Validate products for import
  validateProducts(products: Partial<Product>[], existingProducts: Product[]): ImportItem<Partial<Product>>[] {
    const existingNamesMap = new Map(existingProducts.map(p => [p.name.toLowerCase(), p.name]));
    const importedNames = new Map<string, number>();

    return products.map((product, index) => {
      const errors: ValidationError[] = [];
      let isDuplicate = false;
      let duplicateOf: string | undefined;

      // Check required fields
      if (!product.name || product.name.trim() === '') {
        errors.push({ field: 'Nom', message: 'Requis' });
      } else {
        const nameLower = product.name.toLowerCase();

        // Check for duplicates in existing products
        if (existingNamesMap.has(nameLower)) {
          isDuplicate = true;
          duplicateOf = existingNamesMap.get(nameLower);
        }

        // Check for duplicates within import
        if (importedNames.has(nameLower)) {
          isDuplicate = true;
          if (!duplicateOf) {
            duplicateOf = product.name;
          }
        } else {
          importedNames.set(nameLower, index);
        }
      }

      if (product.price === undefined || product.price === null) {
        errors.push({ field: 'Prix', message: 'Requis' });
      } else if (product.price <= 0) {
        errors.push({ field: 'Prix', message: 'Doit être > 0' });
      }

      if (product.quantity === undefined || product.quantity === null) {
        errors.push({ field: 'Quantité', message: 'Requise' });
      } else if (product.quantity < 0) {
        errors.push({ field: 'Quantité', message: 'Doit être >= 0' });
      } else if (!Number.isInteger(product.quantity)) {
        errors.push({ field: 'Quantité', message: 'Doit être un entier' });
      }

      if (!product.status) {
        errors.push({ field: 'Statut', message: 'Requis' });
      } else if (!['active', 'inactive', 'discontinued'].includes(product.status)) {
        errors.push({ field: 'Statut', message: 'Valeur invalide' });
      }

      if (!product.category || product.category.trim() === '') {
        errors.push({ field: 'Catégorie', message: 'Requise' });
      }

      if (!product.image || product.image.trim() === '') {
        product.image = 'https://via.placeholder.com/300?text=No+Image';
      }

      return {
        data: product,
        isValid: errors.length === 0,
        isDuplicate,
        duplicateOf,
        errors,
        index,
        selected: errors.length === 0  // Par défaut, tous les éléments valides sont sélectionnés
      };
    });
  }

  // Validate categories for import
  validateCategories(categories: Partial<Category>[], existingCategories: Category[]): ImportItem<Partial<Category>>[] {
    const existingNamesMap = new Map(existingCategories.map(c => [c.name.toLowerCase(), c.name]));
    const importedNames = new Map<string, number>();

    return categories.map((category, index) => {
      const errors: ValidationError[] = [];
      let isDuplicate = false;
      let duplicateOf: string | undefined;

      // Check required fields
      if (!category.name || category.name.trim() === '') {
        errors.push({ field: 'Nom', message: 'Requis' });
      } else {
        const nameLower = category.name.toLowerCase();

        // Check for duplicates in existing categories
        if (existingNamesMap.has(nameLower)) {
          isDuplicate = true;
          duplicateOf = existingNamesMap.get(nameLower);
        }

        // Check for duplicates within import
        if (importedNames.has(nameLower)) {
          isDuplicate = true;
          if (!duplicateOf) {
            duplicateOf = category.name;
          }
        } else {
          importedNames.set(nameLower, index);
        }
      }

      if (!category.description || category.description.trim() === '') {
        errors.push({ field: 'Description', message: 'Requise' });
      }

      if (!category.icon || category.icon.trim() === '') {
        errors.push({ field: 'Icône', message: 'Requise' });
      }

      if (!category.color || category.color.trim() === '') {
        errors.push({ field: 'Couleur', message: 'Requise' });
      }

      return {
        data: category,
        isValid: errors.length === 0,
        isDuplicate,
        duplicateOf,
        errors,
        index,
        selected: errors.length === 0  // Par défaut, tous les éléments valides sont sélectionnés
      };
    });
  }

  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }
}
