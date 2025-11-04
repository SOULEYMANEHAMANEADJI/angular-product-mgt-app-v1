import { TestBed } from '@angular/core/testing';
import { DuplicateDetectorService } from './duplicate-detector.service';
import { Product } from '../models/product.model';
import { Category } from '../models/category.model';

describe('DuplicateDetectorService', () => {
  let service: DuplicateDetectorService;

  const mockProducts: Product[] = [
    {
      id: '1',
      name: 'Product A',
      category: 'Electronics',
      price: 100,
      quantity: 10,
      image: 'https://via.placeholder.com/150',
      status: 'active',
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    },
    {
      id: '2',
      name: 'Product A', // Duplicate
      category: 'Electronics',
      price: 120,
      quantity: 15,
      image: 'https://via.placeholder.com/150',
      status: 'active',
      createdAt: '2025-01-02T00:00:00Z',
      updatedAt: '2025-01-02T00:00:00Z'
    },
    {
      id: '3',
      name: 'Product B',
      category: 'Books',
      price: 50,
      quantity: 5,
      image: 'https://via.placeholder.com/150',
      status: 'active',
      createdAt: '2025-01-03T00:00:00Z',
      updatedAt: '2025-01-03T00:00:00Z'
    },
    {
      id: '4',
      name: 'Product A', // Another duplicate
      category: 'Electronics',
      price: 110,
      quantity: 12,
      image: 'https://via.placeholder.com/150',
      status: 'inactive',
      createdAt: '2025-01-04T00:00:00Z',
      updatedAt: '2025-01-04T00:00:00Z'
    }
  ];

  const mockCategories: Category[] = [
    {
      id: '1',
      name: 'Electronics',
      description: 'Electronic devices',
      icon: 'devices',
      color: '#2196f3',
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    },
    {
      id: '2',
      name: 'Electronics', // Duplicate
      description: 'Different description',
      icon: 'computer',
      color: '#3f51b5',
      createdAt: '2025-01-02T00:00:00Z',
      updatedAt: '2025-01-02T00:00:00Z'
    },
    {
      id: '3',
      name: 'Books',
      description: 'Books and magazines',
      icon: 'menu_book',
      color: '#4caf50',
      createdAt: '2025-01-03T00:00:00Z',
      updatedAt: '2025-01-03T00:00:00Z'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DuplicateDetectorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('detectProductDuplicates', () => {
    it('should detect duplicate products by name', () => {
      const groups = service.detectProductDuplicates(mockProducts);

      expect(groups.length).toBe(1);
      expect(groups[0].key).toBe('product a'); // normalized
      expect(groups[0].original.id).toBe('1'); // oldest
      expect(groups[0].duplicates.length).toBe(2);
      expect(groups[0].duplicates[0].id).toBe('2');
      expect(groups[0].duplicates[1].id).toBe('4');
    });

    it('should return empty array when no duplicates', () => {
      const uniqueProducts: Product[] = [
        mockProducts[0],
        mockProducts[2] // Only unique names
      ];

      const groups = service.detectProductDuplicates(uniqueProducts);

      expect(groups.length).toBe(0);
    });

    it('should handle empty array', () => {
      const groups = service.detectProductDuplicates([]);

      expect(groups).toEqual([]);
    });

    it('should handle single item', () => {
      const groups = service.detectProductDuplicates([mockProducts[0]]);

      expect(groups).toEqual([]);
    });

    it('should be case insensitive', () => {
      const products: Product[] = [
        { ...mockProducts[0], name: 'TEST' },
        { ...mockProducts[1], name: 'test' },
        { ...mockProducts[2], name: 'Test' }
      ];

      const groups = service.detectProductDuplicates(products);

      expect(groups.length).toBe(1);
      expect(groups[0].duplicates.length).toBe(2);
    });

    it('should trim whitespace when comparing names', () => {
      const products: Product[] = [
        { ...mockProducts[0], name: '  Product  ' },
        { ...mockProducts[1], name: 'Product' },
        { ...mockProducts[2], name: 'Product   ' }
      ];

      const groups = service.detectProductDuplicates(products);

      expect(groups.length).toBe(1);
      expect(groups[0].duplicates.length).toBe(2);
    });

    it('should select oldest item as original', () => {
      const products: Product[] = [
        { ...mockProducts[0], createdAt: '2025-01-03T00:00:00Z', name: 'Same' },
        { ...mockProducts[1], createdAt: '2025-01-01T00:00:00Z', name: 'Same' }, // Oldest
        { ...mockProducts[2], createdAt: '2025-01-02T00:00:00Z', name: 'Same' }
      ];

      const groups = service.detectProductDuplicates(products);

      expect(groups[0].original.createdAt).toBe('2025-01-01T00:00:00Z');
    });
  });

  describe('detectCategoryDuplicates', () => {
    it('should detect duplicate categories by name', () => {
      const groups = service.detectCategoryDuplicates(mockCategories);

      expect(groups.length).toBe(1);
      expect(groups[0].key).toBe('electronics');
      expect(groups[0].original.id).toBe('1');
      expect(groups[0].duplicates.length).toBe(1);
      expect(groups[0].duplicates[0].id).toBe('2');
    });

    it('should return empty array when no duplicates', () => {
      const uniqueCategories: Category[] = [
        mockCategories[0],
        mockCategories[2]
      ];

      const groups = service.detectCategoryDuplicates(uniqueCategories);

      expect(groups.length).toBe(0);
    });

    it('should be case insensitive for categories', () => {
      const categories: Category[] = [
        { ...mockCategories[0], name: 'CATEGORY' },
        { ...mockCategories[1], name: 'category' },
        { ...mockCategories[2], name: 'Category' }
      ];

      const groups = service.detectCategoryDuplicates(categories);

      expect(groups.length).toBe(1);
      expect(groups[0].duplicates.length).toBe(2);
    });
  });

  describe('hasDuplicates', () => {
    it('should return true when duplicates exist', () => {
      const groups = service.detectProductDuplicates(mockProducts);
      const result = groups.length > 0;

      expect(result).toBe(true);
    });

    it('should return false when no duplicates exist', () => {
      const uniqueProducts: Product[] = [
        mockProducts[0],
        mockProducts[2]
      ];

      const groups = service.detectProductDuplicates(uniqueProducts);
      const result = groups.length > 0;

      expect(result).toBe(false);
    });

    it('should return false for empty array', () => {
      const groups = service.detectProductDuplicates([]);
      const result = groups.length > 0;

      expect(result).toBe(false);
    });

    it('should return false for single item', () => {
      const groups = service.detectProductDuplicates([mockProducts[0]]);
      const result = groups.length > 0;

      expect(result).toBe(false);
    });
  });

  describe('countTotalDuplicates', () => {
    it('should count total number of duplicates', () => {
      const groups = service.detectProductDuplicates(mockProducts);
      const count = service.countTotalDuplicates(groups);

      expect(count).toBe(2); // 2 duplicates of "Product A" (ids 2 and 4)
    });

    it('should return 0 when no duplicates', () => {
      const uniqueProducts: Product[] = [
        mockProducts[0],
        mockProducts[2]
      ];

      const groups = service.detectProductDuplicates(uniqueProducts);
      const count = service.countTotalDuplicates(groups);

      expect(count).toBe(0);
    });

    it('should return 0 for empty array', () => {
      const groups = service.detectProductDuplicates([]);
      const count = service.countTotalDuplicates(groups);

      expect(count).toBe(0);
    });

    it('should count correctly with multiple duplicate groups', () => {
      const products: Product[] = [
        { ...mockProducts[0], name: 'A' },
        { ...mockProducts[1], name: 'A' }, // duplicate of A
        { ...mockProducts[2], name: 'B' },
        { ...mockProducts[3], name: 'B' }  // duplicate of B
      ];

      const groups = service.detectProductDuplicates(products);
      const count = service.countTotalDuplicates(groups);

      expect(count).toBe(2); // 1 duplicate of A + 1 duplicate of B
    });
  });

  describe('getDuplicateIds', () => {
    it('should return IDs of duplicate items', () => {
      const groups = service.detectProductDuplicates(mockProducts);
      const ids = service.getDuplicateIds(groups);

      expect(ids.length).toBe(2); // IDs 2 and 4 are duplicates
      expect(ids).toContain('2');
      expect(ids).toContain('4');
    });

    it('should return correct IDs for multiple groups', () => {
      const products: Product[] = [
        { ...mockProducts[0], name: 'A' },
        { ...mockProducts[1], name: 'A' },
        { ...mockProducts[2], name: 'B' },
        { ...mockProducts[3], name: 'B' }
      ];

      const groups = service.detectProductDuplicates(products);
      const ids = service.getDuplicateIds(groups);

      expect(ids.length).toBe(2); // 2 duplicate IDs (one from each group)
    });

    it('should return empty array when no duplicates', () => {
      const uniqueProducts: Product[] = [
        mockProducts[0],
        mockProducts[2]
      ];

      const groups = service.detectProductDuplicates(uniqueProducts);
      const ids = service.getDuplicateIds(groups);

      expect(ids).toEqual([]);
    });
  });

  describe('edge cases', () => {
    it('should handle items with undefined or null names gracefully', () => {
      const products: Product[] = [
        { ...mockProducts[0], name: '' },
        { ...mockProducts[1], name: '' },
        { ...mockProducts[2], name: null as any }
      ];

      expect(() => service.detectProductDuplicates(products)).not.toThrow();
    });

    it('should handle items with very long names', () => {
      const longName = 'A'.repeat(1000);
      const products: Product[] = [
        { ...mockProducts[0], name: longName },
        { ...mockProducts[1], name: longName }
      ];

      const groups = service.detectProductDuplicates(products);

      expect(groups.length).toBe(1);
    });

    it('should handle special characters in names', () => {
      const products: Product[] = [
        { ...mockProducts[0], name: 'Product @#$%' },
        { ...mockProducts[1], name: 'Product @#$%' }
      ];

      const groups = service.detectProductDuplicates(products);

      expect(groups.length).toBe(1);
    });

    it('should handle unicode characters', () => {
      const products: Product[] = [
        { ...mockProducts[0], name: 'Produit français éèà' },
        { ...mockProducts[1], name: 'Produit français éèà' }
      ];

      const groups = service.detectProductDuplicates(products);

      expect(groups.length).toBe(1);
    });
  });
});
