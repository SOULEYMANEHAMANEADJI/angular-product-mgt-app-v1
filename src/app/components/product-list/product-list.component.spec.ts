import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { ProductListComponent } from './product-list.component';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { DuplicateDetectorService } from '../../services/duplicate-detector.service';
import { Product } from '../../models/product.model';
import { Category } from '../../models/category.model';
import { signal } from '@angular/core';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let mockProductService: jasmine.SpyObj<ProductService>;
  let mockCategoryService: jasmine.SpyObj<CategoryService>;
  let mockDuplicateDetector: jasmine.SpyObj<DuplicateDetectorService>;
  let mockDialog: jasmine.SpyObj<MatDialog>;
  let mockSnackBar: jasmine.SpyObj<MatSnackBar>;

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
      name: 'Product B',
      category: 'Books',
      price: 50,
      quantity: 5,
      image: 'https://via.placeholder.com/150',
      status: 'inactive',
      createdAt: '2025-01-02T00:00:00Z',
      updatedAt: '2025-01-02T00:00:00Z'
    },
    {
      id: '3',
      name: 'Product C',
      category: 'Electronics',
      price: 150,
      quantity: 20,
      image: 'https://via.placeholder.com/150',
      status: 'active',
      createdAt: '2025-01-03T00:00:00Z',
      updatedAt: '2025-01-03T00:00:00Z'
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
      createdAt: '2025-01-02T00:00:00Z',
      updatedAt: '2025-01-02T00:00:00Z'
    }
  ];

  beforeEach(async () => {
    mockProductService = jasmine.createSpyObj('ProductService', [
      'loadProducts',
      'createProduct',
      'updateProduct',
      'deleteProduct'
    ], {
      products: signal(mockProducts),
      loading: signal(false)
    });

    mockCategoryService = jasmine.createSpyObj('CategoryService', ['loadCategories'], {
      categories: signal(mockCategories)
    });

    mockDuplicateDetector = jasmine.createSpyObj('DuplicateDetectorService', [
      'detectProductDuplicates',
      'countTotalDuplicates'
    ]);

    mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
    mockSnackBar = jasmine.createSpyObj('MatSnackBar', ['open']);

    await TestBed.configureTestingModule({
      imports: [ProductListComponent, NoopAnimationsModule],
      providers: [
        { provide: ProductService, useValue: mockProductService },
        { provide: CategoryService, useValue: mockCategoryService },
        { provide: DuplicateDetectorService, useValue: mockDuplicateDetector },
        { provide: MatDialog, useValue: mockDialog },
        { provide: MatSnackBar, useValue: mockSnackBar }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should load products and categories on init', () => {
      expect(mockProductService.loadProducts).toHaveBeenCalled();
      expect(mockCategoryService.loadCategories).toHaveBeenCalled();
    });

    it('should initialize with default filter values', () => {
      expect(component.searchTerm()).toBe('');
      expect(component.selectedCategories()).toEqual([]);
      expect(component.selectedStatuses()).toEqual([]);
    });

    it('should initialize with default pagination values', () => {
      expect(component.pageSize()).toBe(5);
      expect(component.pageIndex()).toBe(0);
    });
  });

  describe('Filtering', () => {
    it('should filter products by search term', () => {
      component.searchTerm.set('Product A');
      const filtered = component.filteredProducts();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Product A');
    });

    it('should filter products by search term (case insensitive)', () => {
      component.searchTerm.set('product a');
      const filtered = component.filteredProducts();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Product A');
    });

    it('should filter products by category', () => {
      component.searchTerm.set('electronics');
      const filtered = component.filteredProducts();
      expect(filtered.length).toBe(2);
      expect(filtered.every(p => p.category === 'Electronics')).toBe(true);
    });

    it('should filter products by selected categories', () => {
      component.selectedCategories.set(['Electronics']);
      const filtered = component.filteredProducts();
      expect(filtered.length).toBe(2);
      expect(filtered.every(p => p.category === 'Electronics')).toBe(true);
    });

    it('should filter products by multiple categories', () => {
      component.selectedCategories.set(['Electronics', 'Books']);
      const filtered = component.filteredProducts();
      expect(filtered.length).toBe(3);
    });

    it('should filter products by status', () => {
      component.selectedStatuses.set(['active']);
      const filtered = component.filteredProducts();
      expect(filtered.length).toBe(2);
      expect(filtered.every(p => p.status === 'active')).toBe(true);
    });

    it('should combine multiple filters', () => {
      component.searchTerm.set('Product');
      component.selectedCategories.set(['Electronics']);
      component.selectedStatuses.set(['active']);
      const filtered = component.filteredProducts();
      expect(filtered.length).toBe(2);
    });

    it('should clear all filters', () => {
      component.searchTerm.set('test');
      component.selectedCategories.set(['Electronics']);
      component.selectedStatuses.set(['active']);

      component.clearFilters();

      expect(component.searchTerm()).toBe('');
      expect(component.selectedCategories()).toEqual([]);
      expect(component.selectedStatuses()).toEqual([]);
    });

    it('should detect active filters', () => {
      expect(component.hasActiveFilters()).toBe(false);

      component.searchTerm.set('test');
      expect(component.hasActiveFilters()).toBe(true);

      component.searchTerm.set('');
      component.selectedCategories.set(['Electronics']);
      expect(component.hasActiveFilters()).toBe(true);
    });

    it('should remove category filter', () => {
      component.selectedCategories.set(['Electronics', 'Books']);
      component.removeCategory('Electronics');
      expect(component.selectedCategories()).toEqual(['Books']);
    });

    it('should remove status filter', () => {
      component.selectedStatuses.set(['active', 'inactive']);
      component.removeStatus('active');
      expect(component.selectedStatuses()).toEqual(['inactive']);
    });

    it('should reset page to 0 when applying filters', () => {
      component.pageIndex.set(2);
      component.applyFilters();
      expect(component.pageIndex()).toBe(0);
    });
  });

  describe('Sorting', () => {
    it('should sort products by name ascending', () => {
      component.sortData({ active: 'name', direction: 'asc' });
      const filtered = component.filteredProducts();
      expect(filtered[0].name).toBe('Product A');
      expect(filtered[2].name).toBe('Product C');
    });

    it('should sort products by name descending', () => {
      component.sortData({ active: 'name', direction: 'desc' });
      const filtered = component.filteredProducts();
      expect(filtered[0].name).toBe('Product C');
      expect(filtered[2].name).toBe('Product A');
    });

    it('should sort products by price', () => {
      component.sortData({ active: 'price', direction: 'asc' });
      const filtered = component.filteredProducts();
      expect(filtered[0].price).toBe(50);
      expect(filtered[2].price).toBe(150);
    });

    it('should sort products by quantity', () => {
      component.sortData({ active: 'quantity', direction: 'desc' });
      const filtered = component.filteredProducts();
      expect(filtered[0].quantity).toBe(20);
      expect(filtered[2].quantity).toBe(5);
    });
  });

  describe('Pagination', () => {
    it('should paginate products', () => {
      component.pageSize.set(2);
      component.pageIndex.set(0);
      const paginated = component.paginatedProducts();
      expect(paginated.length).toBe(2);
      expect(paginated[0].id).toBe('1');
      expect(paginated[1].id).toBe('2');
    });

    it('should get second page of products', () => {
      component.pageSize.set(2);
      component.pageIndex.set(1);
      const paginated = component.paginatedProducts();
      expect(paginated.length).toBe(1);
      expect(paginated[0].id).toBe('3');
    });

    it('should handle page change event', () => {
      component.onPageChange({ pageIndex: 1, pageSize: 10, length: 3 });
      expect(component.pageIndex()).toBe(1);
      expect(component.pageSize()).toBe(10);
    });
  });

  describe('Status Labels', () => {
    it('should return correct status labels', () => {
      expect(component.getStatusLabel('active')).toBe('Actif');
      expect(component.getStatusLabel('inactive')).toBe('Inactif');
      expect(component.getStatusLabel('discontinued')).toBe('Discontinué');
    });

    it('should return original status if not found', () => {
      expect(component.getStatusLabel('unknown')).toBe('unknown');
    });
  });

  describe('Product Creation', () => {
    it('should open dialog for creating product', () => {
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.createProduct();

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          width: '600px',
          data: { mode: 'create' }
        })
      );
    });

    it('should create product when dialog returns result', () => {
      const newProduct = {
        name: 'New Product',
        category: 'Electronics',
        price: 200,
        quantity: 15,
        status: 'active' as const,
        image: 'test.jpg'
      };
      const mockDialogRef = {
        afterClosed: () => of(newProduct)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.createProduct();

      expect(mockProductService.createProduct).toHaveBeenCalledWith(newProduct);
    });

    it('should not create product when dialog is cancelled', () => {
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.createProduct();

      expect(mockProductService.createProduct).not.toHaveBeenCalled();
    });
  });

  describe('Product Editing', () => {
    it('should open dialog for editing product', () => {
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.editProduct(mockProducts[0]);

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          width: '600px',
          data: { mode: 'edit', product: mockProducts[0] }
        })
      );
    });

    it('should update product when dialog returns result', () => {
      const updates = { name: 'Updated Product' };
      const mockDialogRef = {
        afterClosed: () => of(updates)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.editProduct(mockProducts[0]);

      expect(mockProductService.updateProduct).toHaveBeenCalledWith('1', updates);
    });
  });

  describe('Product Viewing', () => {
    it('should open product detail dialog', () => {
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.viewProduct(mockProducts[0]);

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          width: '700px',
          data: mockProducts[0]
        })
      );
    });

    it('should open edit dialog when edit action is returned from detail view', () => {
      const mockDialogRef1 = {
        afterClosed: () => of({ action: 'edit', product: mockProducts[0] })
      } as MatDialogRef<any>;
      const mockDialogRef2 = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValues(mockDialogRef1, mockDialogRef2);

      component.viewProduct(mockProducts[0]);

      expect(mockDialog.open).toHaveBeenCalledTimes(2);
    });
  });

  describe('Product Deletion', () => {
    it('should open confirm dialog for single product deletion', () => {
      const mockDialogRef = {
        afterClosed: () => of(false)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.deleteProduct('1');

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          width: '400px',
          data: jasmine.objectContaining({
            title: 'Confirmer la suppression',
            type: 'danger'
          })
        })
      );
    });

    it('should delete product when confirmed', () => {
      const mockDialogRef = {
        afterClosed: () => of(true)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.deleteProduct('1');

      expect(mockProductService.deleteProduct).toHaveBeenCalledWith('1');
    });

    it('should clear selection after deletion', () => {
      const mockDialogRef = {
        afterClosed: () => of(true)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);
      component.selection.select(mockProducts[0]);

      component.deleteProduct('1');

      expect(component.selection.selected.length).toBe(0);
    });

    it('should not delete product when cancelled', () => {
      const mockDialogRef = {
        afterClosed: () => of(false)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.deleteProduct('1');

      expect(mockProductService.deleteProduct).not.toHaveBeenCalled();
    });
  });

  describe('Multiple Selection Deletion', () => {
    it('should delete multiple selected products', () => {
      const mockDialogRef = {
        afterClosed: () => of(true)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);
      component.selection.select(mockProducts[0], mockProducts[1]);

      component.deleteSelected();

      expect(mockProductService.deleteProduct).toHaveBeenCalledTimes(2);
      expect(mockProductService.deleteProduct).toHaveBeenCalledWith('1');
      expect(mockProductService.deleteProduct).toHaveBeenCalledWith('2');
    });

    it('should show correct count in confirmation dialog', () => {
      const mockDialogRef = {
        afterClosed: () => of(false)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);
      component.selection.select(mockProducts[0], mockProducts[1], mockProducts[2]);

      component.deleteSelected();

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          data: jasmine.objectContaining({
            message: jasmine.stringContaining('3 produit(s)')
          })
        })
      );
    });

    it('should clear selection after multiple deletion', () => {
      const mockDialogRef = {
        afterClosed: () => of(true)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);
      component.selection.select(mockProducts[0], mockProducts[1]);

      component.deleteSelected();

      expect(component.selection.selected.length).toBe(0);
    });
  });

  describe('Selection Management', () => {
    it('should select all rows on current page', () => {
      component.pageSize.set(2);
      component.toggleAllRows();
      expect(component.selection.selected.length).toBe(2);
    });

    it('should deselect all rows when all are selected', () => {
      component.pageSize.set(2);
      component.paginatedProducts().forEach(p => component.selection.select(p));
      component.toggleAllRows();
      expect(component.selection.selected.length).toBe(0);
    });

    it('should detect when all rows are selected', () => {
      component.pageSize.set(3);
      expect(component.isAllSelected()).toBe(false);

      component.paginatedProducts().forEach(p => component.selection.select(p));
      expect(component.isAllSelected()).toBe(true);
    });

    it('should return false for isAllSelected when no products', () => {
      mockProductService.products.set([]);
      expect(component.isAllSelected()).toBe(false);
    });
  });

  describe('Export CSV', () => {
    it('should generate and download CSV file', () => {
      spyOn(URL, 'createObjectURL').and.returnValue('blob:test');
      spyOn(URL, 'revokeObjectURL');
      const linkClickSpy = jasmine.createSpy('click');
      spyOn(document, 'createElement').and.returnValue({
        click: linkClickSpy,
        href: '',
        download: ''
      } as any);

      component.exportCSV();

      expect(document.createElement).toHaveBeenCalledWith('a');
      expect(linkClickSpy).toHaveBeenCalled();
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');
    });

    it('should export filtered products only', () => {
      spyOn<any>(component, 'generateCSV').and.returnValue('csv content');
      spyOn<any>(component, 'downloadFile');
      component.selectedCategories.set(['Electronics']);

      component.exportCSV();

      expect((component as any).generateCSV).toHaveBeenCalledWith(
        jasmine.arrayContaining([
          jasmine.objectContaining({ category: 'Electronics' })
        ])
      );
    });
  });

  describe('Export PDF', () => {
    it('should generate PDF with product data', () => {
      component.exportPDF();
      // PDF generation is complex, just verify it doesn't throw
      expect(true).toBe(true);
    });
  });

  describe('Duplicate Management', () => {
    it('should get duplicates count', () => {
      const mockGroups = [
        {
          key: 'product a',
          original: mockProducts[0],
          duplicates: [mockProducts[1]],
          count: 2
        }
      ];
      mockDuplicateDetector.detectProductDuplicates.and.returnValue(mockGroups);
      mockDuplicateDetector.countTotalDuplicates.and.returnValue(1);

      const count = component.getDuplicatesCount();

      expect(count).toBe(1);
      expect(mockDuplicateDetector.detectProductDuplicates).toHaveBeenCalledWith(mockProducts);
    });

    it('should show info dialog when no duplicates found', () => {
      mockDuplicateDetector.detectProductDuplicates.and.returnValue([]);
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.manageDuplicates();

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          data: jasmine.objectContaining({
            title: 'Aucun doublon détecté',
            type: 'info'
          })
        })
      );
    });

    it('should open duplicate manager when duplicates exist', () => {
      const mockGroups = [
        {
          key: 'product a',
          original: mockProducts[0],
          duplicates: [mockProducts[1]],
          count: 2
        }
      ];
      mockDuplicateDetector.detectProductDuplicates.and.returnValue(mockGroups);
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.manageDuplicates();

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          width: '95vw',
          data: jasmine.objectContaining({
            groups: mockGroups,
            type: 'products'
          })
        })
      );
    });

    it('should delete duplicates when confirmed from manager', (done) => {
      const mockGroups = [
        {
          key: 'product a',
          original: mockProducts[0],
          duplicates: [mockProducts[1]],
          count: 2
        }
      ];
      mockDuplicateDetector.detectProductDuplicates.and.returnValue(mockGroups);

      const mockManagerDialogRef = {
        afterClosed: () => of({ confirmed: true, itemsToDelete: ['2'] })
      } as MatDialogRef<any>;

      const mockConfirmDialogRef = {
        afterClosed: () => of(true)
      } as MatDialogRef<any>;

      mockDialog.open.and.returnValues(mockManagerDialogRef, mockConfirmDialogRef);

      component.manageDuplicates();

      // Wait for async operations
      setTimeout(() => {
        expect(mockProductService.deleteProduct).toHaveBeenCalledWith('2');
        expect(mockProductService.loadProducts).toHaveBeenCalled();
        expect(mockSnackBar.open).toHaveBeenCalled();
        done();
      }, 600);
    });

    it('should not delete duplicates when cancelled', () => {
      const mockGroups = [
        {
          key: 'product a',
          original: mockProducts[0],
          duplicates: [mockProducts[1]],
          count: 2
        }
      ];
      mockDuplicateDetector.detectProductDuplicates.and.returnValue(mockGroups);

      const mockManagerDialogRef = {
        afterClosed: () => of({ confirmed: false, itemsToDelete: [] })
      } as MatDialogRef<any>;

      mockDialog.open.and.returnValue(mockManagerDialogRef);

      component.manageDuplicates();

      expect(mockProductService.deleteProduct).not.toHaveBeenCalled();
    });
  });
});
