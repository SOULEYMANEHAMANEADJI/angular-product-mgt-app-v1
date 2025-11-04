import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ImportExportService } from './import-export.service';
import { Product } from '../models/product.model';
import { Category } from '../models/category.model';

describe('ImportExportService', () => {
  let service: ImportExportService;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

  const mockProducts: Product[] = [
    {
      id: '1',
      name: 'Product 1',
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
      name: 'Product 2',
      category: 'Books',
      price: 50,
      quantity: 5,
      image: 'https://via.placeholder.com/150',
      status: 'inactive',
      createdAt: '2025-01-02T00:00:00Z',
      updatedAt: '2025-01-02T00:00:00Z'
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
      name: 'Books',
      description: 'Books and magazines',
      icon: 'menu_book',
      color: '#4caf50',
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    }
  ];

  beforeEach(() => {
    const snackBarSpyObj = jasmine.createSpyObj('MatSnackBar', ['open']);

    TestBed.configureTestingModule({
      providers: [
        ImportExportService,
        { provide: MatSnackBar, useValue: snackBarSpyObj }
      ]
    });

    service = TestBed.inject(ImportExportService);
    snackBarSpy = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('exportProductsToCSV', () => {
    it('should export products to CSV format', () => {
      spyOn<any>(service, 'downloadFile');

      service.exportProductsToCSV(mockProducts);

      expect(service['downloadFile']).toHaveBeenCalledWith(
        jasmine.stringContaining('ID,Name,Category'),
        'products.csv',
        'text/csv'
      );

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Exported 2 products successfully',
        'Close',
        jasmine.any(Object)
      );
    });

    it('should handle empty products array', () => {
      service.exportProductsToCSV([]);

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'No products to export',
        'Close',
        jasmine.any(Object)
      );
    });

    it('should properly escape CSV values', () => {
      const productsWithSpecialChars: Product[] = [{
        ...mockProducts[0],
        name: 'Product, with "quotes"',
        category: 'Category\nwith\nnewlines'
      }];

      spyOn<any>(service, 'downloadFile');

      service.exportProductsToCSV(productsWithSpecialChars);

      const csvContent = (service['downloadFile'] as jasmine.Spy).calls.mostRecent().args[0];
      expect(csvContent).toContain('"Product, with ""quotes"""');
    });
  });

  describe('exportProductsToJSON', () => {
    it('should export products to JSON format', () => {
      spyOn<any>(service, 'downloadFile');

      service.exportProductsToJSON(mockProducts);

      const jsonContent = (service['downloadFile'] as jasmine.Spy).calls.mostRecent().args[0];
      const parsed = JSON.parse(jsonContent);

      expect(parsed).toEqual(mockProducts);
      expect(service['downloadFile']).toHaveBeenCalledWith(
        jasmine.any(String),
        'products.json',
        'application/json'
      );

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Exported 2 products successfully',
        'Close',
        jasmine.any(Object)
      );
    });

    it('should handle empty products array', () => {
      service.exportProductsToJSON([]);

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'No products to export',
        'Close',
        jasmine.any(Object)
      );
    });
  });

  describe('exportCategoriesToCSV', () => {
    it('should export categories to CSV format', () => {
      spyOn<any>(service, 'downloadFile');

      service.exportCategoriesToCSV(mockCategories);

      expect(service['downloadFile']).toHaveBeenCalledWith(
        jasmine.stringContaining('ID,Name,Description'),
        'categories.csv',
        'text/csv'
      );

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Exported 2 categories successfully',
        'Close',
        jasmine.any(Object)
      );
    });

    it('should handle empty categories array', () => {
      service.exportCategoriesToCSV([]);

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'No categories to export',
        'Close',
        jasmine.any(Object)
      );
    });
  });

  describe('exportCategoriesToJSON', () => {
    it('should export categories to JSON format', () => {
      spyOn<any>(service, 'downloadFile');

      service.exportCategoriesToJSON(mockCategories);

      const jsonContent = (service['downloadFile'] as jasmine.Spy).calls.mostRecent().args[0];
      const parsed = JSON.parse(jsonContent);

      expect(parsed).toEqual(mockCategories);

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Exported 2 categories successfully',
        'Close',
        jasmine.any(Object)
      );
    });
  });

  describe('importProductsFromJSON', () => {
    it('should import products from JSON file', async () => {
      const jsonContent = JSON.stringify(mockProducts);
      const file = new File([jsonContent], 'products.json', { type: 'application/json' });

      const result = await service.importProductsFromJSON(file);

      expect(result).toEqual(mockProducts);
    });

    it('should handle invalid JSON', async () => {
      const file = new File(['invalid json'], 'products.json', { type: 'application/json' });

      try {
        await service.importProductsFromJSON(file);
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeTruthy();
      }
    });

    it('should handle file read errors', async () => {
      const file = new File([], 'products.json', { type: 'application/json' });
      spyOn(FileReader.prototype, 'readAsText').and.throwError('Read error');

      try {
        await service.importProductsFromJSON(file);
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeTruthy();
      }
    });
  });

  describe('importProductsFromCSV', () => {
    it('should import products from CSV file', async () => {
      const csvContent = `ID,Name,Category,Price,Quantity,Image,Status,Created At,Updated At
1,"Product 1","Electronics",100,10,"https://via.placeholder.com/150","active","2025-01-01T00:00:00Z","2025-01-01T00:00:00Z"
2,"Product 2","Books",50,5,"https://via.placeholder.com/150","inactive","2025-01-02T00:00:00Z","2025-01-02T00:00:00Z"`;

      const file = new File([csvContent], 'products.csv', { type: 'text/csv' });

      const result = await service.importProductsFromCSV(file);

      expect(result.length).toBe(2);
      expect(result[0].name).toBe('Product 1');
      expect(result[0].price).toBe(100);
      expect(result[1].name).toBe('Product 2');
    });

    it('should handle CSV with different delimiters', async () => {
      const csvContent = `Name;Category;Price
Product 1;Electronics;100
Product 2;Books;50`;

      const file = new File([csvContent], 'products.csv', { type: 'text/csv' });

      const result = await service.importProductsFromCSV(file);

      expect(result.length).toBeGreaterThan(0);
    });

    it('should handle empty CSV file', async () => {
      const file = new File([''], 'products.csv', { type: 'text/csv' });

      const result = await service.importProductsFromCSV(file);

      expect(result).toEqual([]);
    });
  });

  describe('validateProducts', () => {
    it('should validate correct products', () => {
      const products: Partial<Product>[] = [
        {
          name: 'Valid Product',
          category: 'Electronics',
          price: 100,
          quantity: 10,
          status: 'active'
        }
      ];

      const result = service.validateProducts(products, []);

      expect(result.length).toBe(1);
      expect(result[0].isValid).toBe(true);
      expect(result[0].errors.length).toBe(0);
    });

    it('should detect missing required fields', () => {
      const products: Partial<Product>[] = [
        {
          name: '',
          category: 'Electronics',
          price: 100
        } as any
      ];

      const result = service.validateProducts(products, []);

      expect(result[0].isValid).toBe(false);
      expect(result[0].errors.some(e => e.field === 'name')).toBe(true);
    });

    it('should detect invalid price', () => {
      const products: Partial<Product>[] = [
        {
          name: 'Product',
          category: 'Electronics',
          price: -10,
          quantity: 10,
          status: 'active'
        }
      ];

      const result = service.validateProducts(products, []);

      expect(result[0].isValid).toBe(false);
      expect(result[0].errors.some(e => e.field === 'price')).toBe(true);
    });

    it('should detect invalid quantity', () => {
      const products: Partial<Product>[] = [
        {
          name: 'Product',
          category: 'Electronics',
          price: 100,
          quantity: -5,
          status: 'active'
        }
      ];

      const result = service.validateProducts(products, []);

      expect(result[0].isValid).toBe(false);
      expect(result[0].errors.some(e => e.field === 'quantity')).toBe(true);
    });

    it('should detect duplicates', () => {
      const products: Partial<Product>[] = [
        {
          name: 'Product 1',
          category: 'Electronics',
          price: 100,
          quantity: 10,
          status: 'active'
        }
      ];

      const existing: Product[] = [mockProducts[0]];

      const result = service.validateProducts(products, existing);

      expect(result[0].isDuplicate).toBe(true);
    });
  });

  describe('validateCategories', () => {
    it('should validate correct categories', () => {
      const categories: Partial<Category>[] = [
        {
          name: 'Valid Category',
          description: 'Description',
          icon: 'icon',
          color: '#ff0000'
        }
      ];

      const result = service.validateCategories(categories, []);

      expect(result.length).toBe(1);
      expect(result[0].isValid).toBe(true);
      expect(result[0].errors.length).toBe(0);
    });

    it('should detect missing required fields', () => {
      const categories: Partial<Category>[] = [
        {
          name: '',
          description: 'Description'
        } as any
      ];

      const result = service.validateCategories(categories, []);

      expect(result[0].isValid).toBe(false);
      expect(result[0].errors.some(e => e.field === 'name')).toBe(true);
    });

    it('should detect duplicates', () => {
      const categories: Partial<Category>[] = [
        {
          name: 'Electronics',
          description: 'Devices',
          icon: 'devices',
          color: '#2196f3'
        }
      ];

      const result = service.validateCategories(categories, mockCategories);

      expect(result[0].isDuplicate).toBe(true);
    });
  });

  describe('downloadFile', () => {
    it('should create download link and trigger download', () => {
      const createElementSpy = spyOn(document, 'createElement').and.returnValue({
        setAttribute: jasmine.createSpy('setAttribute'),
        click: jasmine.createSpy('click'),
        style: {}
      } as any);

      const appendChildSpy = spyOn(document.body, 'appendChild');
      const removeChildSpy = spyOn(document.body, 'removeChild');

      service['downloadFile']('test content', 'test.txt', 'text/plain');

      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
    });
  });
});
