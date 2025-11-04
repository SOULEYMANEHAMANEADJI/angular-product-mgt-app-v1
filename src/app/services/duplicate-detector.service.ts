import { Injectable } from '@angular/core';
import { Product } from '../models/product.model';
import { Category } from '../models/category.model';

export interface DuplicateGroup<T> {
  original: T;
  duplicates: T[];
  key: string; // Le champ qui identifie le doublon (nom)
  count: number; // Nombre total d'éléments (1 original + x duplicates)
}

@Injectable({
  providedIn: 'root'
})
export class DuplicateDetectorService {

  /**
   * Détecte les doublons de produits basés sur le nom (case-insensitive)
   */
  detectProductDuplicates(products: Product[]): DuplicateGroup<Product>[] {
    const groups = new Map<string, Product[]>();

    // Grouper les produits par nom (case-insensitive)
    products.forEach(product => {
      const key = product.name.toLowerCase().trim();
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(product);
    });

    // Ne garder que les groupes avec plus d'un élément (doublons)
    const duplicateGroups: DuplicateGroup<Product>[] = [];

    groups.forEach((groupProducts, key) => {
      if (groupProducts.length > 1) {
        // Trier par date de création (le plus ancien en premier)
        const sorted = groupProducts.sort((a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );

        duplicateGroups.push({
          original: sorted[0], // Le plus ancien est considéré comme l'original
          duplicates: sorted.slice(1), // Les autres sont des doublons
          key: sorted[0].name,
          count: groupProducts.length
        });
      }
    });

    return duplicateGroups;
  }

  /**
   * Détecte les doublons de catégories basés sur le nom (case-insensitive)
   */
  detectCategoryDuplicates(categories: Category[]): DuplicateGroup<Category>[] {
    const groups = new Map<string, Category[]>();

    // Grouper les catégories par nom (case-insensitive)
    categories.forEach(category => {
      const key = category.name.toLowerCase().trim();
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(category);
    });

    // Ne garder que les groupes avec plus d'un élément (doublons)
    const duplicateGroups: DuplicateGroup<Category>[] = [];

    groups.forEach((groupCategories, key) => {
      if (groupCategories.length > 1) {
        // Trier par date de création (le plus ancien en premier)
        const sorted = groupCategories.sort((a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );

        duplicateGroups.push({
          original: sorted[0], // Le plus ancien est considéré comme l'original
          duplicates: sorted.slice(1), // Les autres sont des doublons
          key: sorted[0].name,
          count: groupCategories.length
        });
      }
    });

    return duplicateGroups;
  }

  /**
   * Compte le nombre total de doublons
   */
  countTotalDuplicates<T>(groups: DuplicateGroup<T>[]): number {
    return groups.reduce((total, group) => total + group.duplicates.length, 0);
  }

  /**
   * Obtient tous les IDs des doublons (pas les originaux)
   */
  getDuplicateIds<T extends { id: string }>(groups: DuplicateGroup<T>[]): string[] {
    const ids: string[] = [];
    groups.forEach(group => {
      group.duplicates.forEach(duplicate => ids.push(duplicate.id));
    });
    return ids;
  }
}
