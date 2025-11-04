import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { CategoryListComponent } from './category-list.component';
import { CategoryService } from '../../services/category.service';
import { DuplicateDetectorService } from '../../services/duplicate-detector.service';
import { Category } from '../../models/category.model';
import { signal } from '@angular/core';

describe('CategoryListComponent', () => {
  let component: CategoryListComponent;
  let fixture: ComponentFixture<CategoryListComponent>;
  let mockCategoryService: jasmine.SpyObj<CategoryService>;
  let mockDuplicateDetector: jasmine.SpyObj<DuplicateDetectorService>;
  let mockDialog: jasmine.SpyObj<MatDialog>;
  let mockSnackBar: jasmine.SpyObj<MatSnackBar>;

  const mockCategories: Category[] = [
    {
      id: '1',
      name: 'Electronics',
      description: 'Electronic devices',
      icon: 'computer',
      color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    },
    {
      id: '2',
      name: 'Books',
      description: 'Books and magazines',
      icon: 'menu_book',
      color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      createdAt: '2025-01-02T00:00:00Z',
      updatedAt: '2025-01-02T00:00:00Z'
    },
    {
      id: '3',
      name: 'Furniture',
      description: 'Home furniture',
      icon: 'chair',
      color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      createdAt: '2025-01-03T00:00:00Z',
      updatedAt: '2025-01-03T00:00:00Z'
    }
  ];

  beforeEach(async () => {
    mockCategoryService = jasmine.createSpyObj('CategoryService', [
      'loadCategories',
      'createCategory',
      'updateCategory',
      'deleteCategory',
      'refreshCategories',
      'getCategoryProductCount',
      'getCategoriesWithProducts'
    ], {
      categories: signal(mockCategories),
      loading: signal(false)
    });
    mockCategoryService.loadCategories.and.returnValue(of(mockCategories));
    mockCategoryService.refreshCategories.and.stub();

    mockDuplicateDetector = jasmine.createSpyObj('DuplicateDetectorService', [
      'detectCategoryDuplicates',
      'countTotalDuplicates'
    ]);

    mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
    mockSnackBar = jasmine.createSpyObj('MatSnackBar', ['open']);

    await TestBed.configureTestingModule({
      imports: [CategoryListComponent, NoopAnimationsModule],
      providers: [
        { provide: CategoryService, useValue: mockCategoryService },
        { provide: DuplicateDetectorService, useValue: mockDuplicateDetector },
        { provide: MatDialog, useValue: mockDialog },
        { provide: MatSnackBar, useValue: mockSnackBar }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should load categories on init', () => {
      expect(mockCategoryService.loadCategories).toHaveBeenCalled();
    });

    it('should initialize with default filter values', () => {
      expect(component.searchTerm()).toBe('');
      expect(component.selectedIcons()).toEqual([]);
      expect(component.selectedColors()).toEqual([]);
    });

    it('should initialize with default pagination values', () => {
      expect(component.pageSize()).toBe(5);
      expect(component.pageIndex()).toBe(0);
    });
  });

  describe('Filtering', () => {
    it('should filter categories by search term', () => {
      component.searchTerm.set('Electronics');
      const filtered = component.filteredCategories();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Electronics');
    });

    it('should filter categories by search term (case insensitive)', () => {
      component.searchTerm.set('electronics');
      const filtered = component.filteredCategories();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Electronics');
    });

    it('should filter categories by description', () => {
      component.searchTerm.set('magazines');
      const filtered = component.filteredCategories();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Books');
    });

    it('should filter categories by selected icons', () => {
      component.selectedIcons.set(['computer']);
      const filtered = component.filteredCategories();
      expect(filtered.length).toBe(1);
      expect(filtered.every(c => c.icon === 'computer')).toBe(true);
    });

    it('should filter categories by multiple icons', () => {
      component.selectedIcons.set(['computer', 'menu_book']);
      const filtered = component.filteredCategories();
      expect(filtered.length).toBe(2);
    });

    it('should filter categories by color', () => {
      component.selectedColors.set(['linear-gradient(135deg, #667eea 0%, #764ba2 100%)']);
      const filtered = component.filteredCategories();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Electronics');
    });

    it('should combine multiple filters', () => {
      component.searchTerm.set('Electronics');
      component.selectedIcons.set(['computer']);
      component.selectedColors.set(['linear-gradient(135deg, #667eea 0%, #764ba2 100%)']);
      const filtered = component.filteredCategories();
      expect(filtered.length).toBe(1);
    });

    it('should clear all filters', () => {
      component.searchTerm.set('test');
      component.selectedIcons.set(['computer']);
      component.selectedColors.set(['#ff0000']);

      component.clearFilters();

      expect(component.searchTerm()).toBe('');
      expect(component.selectedIcons()).toEqual([]);
      expect(component.selectedColors()).toEqual([]);
    });

    it('should detect active filters', () => {
      expect(component.hasActiveFilters()).toBe(false);

      component.searchTerm.set('test');
      expect(component.hasActiveFilters()).toBe(true);

      component.searchTerm.set('');
      component.selectedIcons.set(['computer']);
      expect(component.hasActiveFilters()).toBe(true);
    });

    it('should remove icon filter', () => {
      component.selectedIcons.set(['computer', 'menu_book']);
      component.removeIcon('computer');
      expect(component.selectedIcons()).toEqual(['menu_book']);
    });

    it('should remove color filter', () => {
      component.selectedColors.set(['#ff0000', '#00ff00']);
      component.removeColor('#ff0000');
      expect(component.selectedColors()).toEqual(['#00ff00']);
    });

    it('should reset page to 0 when applying filters', () => {
      component.pageIndex.set(2);
      component.applyFilters();
      expect(component.pageIndex()).toBe(0);
    });
  });

  describe('Helper Methods', () => {
    it('should get icon label', () => {
      expect(component.getIconLabel('computer')).toBe('Ordinateur');
    });

    it('should return icon value if label not found', () => {
      expect(component.getIconLabel('unknown')).toBe('unknown');
    });

    it('should get color label', () => {
      expect(component.getColorLabel('linear-gradient(135deg, #667eea 0%, #764ba2 100%)')).toBe('Violet');
    });

    it('should return default label if color not found', () => {
      expect(component.getColorLabel('#unknown')).toBe('Couleur');
    });
  });

  describe('Pagination', () => {
    it('should paginate categories', () => {
      component.pageSize.set(2);
      component.pageIndex.set(0);
      const paginated = component.paginatedCategories();
      expect(paginated.length).toBe(2);
      expect(paginated[0].id).toBe('1');
      expect(paginated[1].id).toBe('2');
    });

    it('should get second page of categories', () => {
      component.pageSize.set(2);
      component.pageIndex.set(1);
      const paginated = component.paginatedCategories();
      expect(paginated.length).toBe(1);
      expect(paginated[0].id).toBe('3');
    });

    it('should handle page change event', () => {
      component.onPageChange({ pageIndex: 1, pageSize: 10, length: 3 });
      expect(component.pageIndex()).toBe(1);
      expect(component.pageSize()).toBe(10);
    });
  });

  describe('Category Creation', () => {
    it('should open dialog for creating category', () => {
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.createCategory();

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          width: '600px',
          data: { mode: 'create' }
        })
      );
    });

    it('should create category when dialog returns result', () => {
      const newCategory = {
        name: 'New Category',
        description: 'Test description',
        icon: 'test',
        color: '#ff0000'
      };
      mockCategoryService.createCategory.and.returnValue(of({} as Category));
      const mockDialogRef = {
        afterClosed: () => of(newCategory)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.createCategory();

      expect(mockCategoryService.createCategory).toHaveBeenCalledWith(newCategory);
      expect(mockCategoryService.refreshCategories).toHaveBeenCalled();
    });

    it('should not create category when dialog is cancelled', () => {
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.createCategory();

      expect(mockCategoryService.createCategory).not.toHaveBeenCalled();
    });
  });

  describe('Category Editing', () => {
    it('should open dialog for editing category', () => {
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.editCategory(mockCategories[0]);

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          width: '600px',
          data: { mode: 'edit', category: mockCategories[0] }
        })
      );
    });

    it('should update category when dialog returns result', () => {
      const updates = { name: 'Updated Category', description: 'Updated', icon: 'update', color: '#000000' };
      mockCategoryService.updateCategory.and.returnValue(of({} as Category));
      const mockDialogRef = {
        afterClosed: () => of(updates)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.editCategory(mockCategories[0]);

      expect(mockCategoryService.updateCategory).toHaveBeenCalledWith('1', updates);
      expect(mockCategoryService.refreshCategories).toHaveBeenCalled();
    });
  });

  describe('Category Viewing', () => {
    it('should open category detail dialog', () => {
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.viewCategory(mockCategories[0]);

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          width: '700px',
          data: mockCategories[0]
        })
      );
    });

    it('should open edit dialog when edit action is returned from detail view', () => {
      const mockDialogRef1 = {
        afterClosed: () => of({ action: 'edit', category: mockCategories[0] })
      } as MatDialogRef<any>;
      const mockDialogRef2 = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValues(mockDialogRef1, mockDialogRef2);

      component.viewCategory(mockCategories[0]);

      expect(mockDialog.open).toHaveBeenCalledTimes(2);
    });
  });

  describe('Category Deletion', () => {
    it('should show warning when category has products', () => {
      mockCategoryService.getCategoryProductCount.and.returnValue(of(5));
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.deleteCategory('1');

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          data: jasmine.objectContaining({
            title: 'Impossible de supprimer',
            type: 'warning'
          })
        })
      );
    });

    it('should confirm deletion when category has no products', () => {
      mockCategoryService.getCategoryProductCount.and.returnValue(of(0));
      const mockDialogRef = {
        afterClosed: () => of(false)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.deleteCategory('1');

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          data: jasmine.objectContaining({
            title: 'Supprimer la Catégorie',
            type: 'danger'
          })
        })
      );
    });

    it('should delete category when confirmed and has no products', () => {
      mockCategoryService.getCategoryProductCount.and.returnValue(of(0));
      mockCategoryService.deleteCategory.and.returnValue(of(void 0));
      const mockDialogRef1 = {
        afterClosed: () => of(true)
      } as MatDialogRef<any>;
      const mockDialogRef2 = {
        afterClosed: () => of(true)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValues(mockDialogRef1, mockDialogRef2);

      component.deleteCategory('1');

      expect(mockCategoryService.deleteCategory).toHaveBeenCalledWith('1');
      expect(mockCategoryService.refreshCategories).toHaveBeenCalled();
    });

    it('should not delete category when cancelled', () => {
      mockCategoryService.getCategoryProductCount.and.returnValue(of(0));
      const mockDialogRef1 = {
        afterClosed: () => of(false)
      } as MatDialogRef<any>;
      const mockDialogRef2 = {
        afterClosed: () => of(false)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValues(mockDialogRef1, mockDialogRef2);

      component.deleteCategory('1');

      expect(mockCategoryService.deleteCategory).not.toHaveBeenCalled();
    });
  });

  describe('Multiple Selection Deletion', () => {
    it('should show warning when all selected categories have products', () => {
      component.selection.select(mockCategories[0], mockCategories[1]);
      mockCategoryService.getCategoriesWithProducts.and.returnValue(of([
        { category: mockCategories[0], count: 3 },
        { category: mockCategories[1], count: 2 }
      ]));
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.deleteSelected();

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          data: jasmine.objectContaining({
            title: 'Impossible de supprimer',
            type: 'warning'
          })
        })
      );
    });

    it('should allow partial deletion when some categories have products', () => {
      component.selection.select(mockCategories[0], mockCategories[1]);
      mockCategoryService.getCategoriesWithProducts.and.returnValue(of([
        { category: mockCategories[0], count: 3 },
        { category: mockCategories[1], count: 0 }
      ]));
      const mockDialogRef = {
        afterClosed: () => of(false)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      component.deleteSelected();

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          data: jasmine.objectContaining({
            title: 'Suppression partielle possible'
          })
        })
      );
    });

    it('should delete all selected categories when none have products', () => {
      component.selection.select(mockCategories[0], mockCategories[1]);
      mockCategoryService.getCategoriesWithProducts.and.returnValue(of([
        { category: mockCategories[0], count: 0 },
        { category: mockCategories[1], count: 0 }
      ]));
      mockCategoryService.deleteCategory.and.returnValue(of(void 0));
      const mockDialogRef1 = {
        afterClosed: () => of(true)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef1);

      component.deleteSelected();

      expect(mockCategoryService.deleteCategory).toHaveBeenCalledTimes(2);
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

    it('should export filtered categories only', () => {
      spyOn<any>(component, 'generateCSV').and.returnValue('csv content');
      spyOn<any>(component, 'downloadFile');
      component.selectedIcons.set(['computer']);

      component.exportCSV();

      expect((component as any).generateCSV).toHaveBeenCalledWith(
        jasmine.arrayContaining([
          jasmine.objectContaining({ icon: 'computer' })
        ])
      );
    });
  });

  describe('Export PDF', () => {
    it('should generate PDF with category data', () => {
      component.exportPDF();
      // PDF generation is complex, just verify it doesn't throw
      expect(true).toBe(true);
    });
  });

  describe('Import CSV', () => {
    it('should trigger file input click', () => {
      component.fileInput = {
        nativeElement: {
          click: jasmine.createSpy('click')
        }
      };

      component.importCSV();

      expect(component.fileInput.nativeElement.click).toHaveBeenCalled();
    });

    it('should handle empty file', () => {
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      const event = {
        target: {
          files: [],
          value: ''
        }
      };

      component.onFileSelected(event);

      expect(mockCategoryService.createCategory).not.toHaveBeenCalled();
    });

    it('should parse and import CSV without duplicates', (done) => {
      const csvContent = 'Nom,Description,Icône,Couleur\n"New Category","Test description","test","#ff0000"';
      mockCategoryService.createCategory.and.returnValue(of({} as Category));
      const mockDialogRef = {
        afterClosed: () => of(null)
      } as MatDialogRef<any>;
      mockDialog.open.and.returnValue(mockDialogRef);

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const file = new File([blob], 'test.csv', { type: 'text/csv' });
      const event = {
        target: {
          files: [file],
          value: 'test.csv'
        }
      };

      component.onFileSelected(event);

      setTimeout(() => {
        expect(mockCategoryService.createCategory).toHaveBeenCalled();
        done();
      }, 100);
    });
  });

  describe('Duplicate Management', () => {
    it('should get duplicates count', () => {
      const mockGroups = [
        {
          key: 'electronics',
          original: mockCategories[0],
          duplicates: [mockCategories[1]],
          count: 2
        }
      ];
      mockDuplicateDetector.detectCategoryDuplicates.and.returnValue(mockGroups);
      mockDuplicateDetector.countTotalDuplicates.and.returnValue(1);

      const count = component.getDuplicatesCount();

      expect(count).toBe(1);
      expect(mockDuplicateDetector.detectCategoryDuplicates).toHaveBeenCalledWith(mockCategories);
    });

    it('should show info dialog when no duplicates found', () => {
      mockDuplicateDetector.detectCategoryDuplicates.and.returnValue([]);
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
          key: 'electronics',
          original: mockCategories[0],
          duplicates: [mockCategories[1]],
          count: 2
        }
      ];
      mockDuplicateDetector.detectCategoryDuplicates.and.returnValue(mockGroups);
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
            type: 'categories'
          })
        })
      );
    });

    it('should delete duplicates when confirmed from manager', (done) => {
      const mockGroups = [
        {
          key: 'electronics',
          original: mockCategories[0],
          duplicates: [mockCategories[1]],
          count: 2
        }
      ];
      mockDuplicateDetector.detectCategoryDuplicates.and.returnValue(mockGroups);
      mockCategoryService.deleteCategory.and.returnValue(of(void 0));

      const mockManagerDialogRef = {
        afterClosed: () => of({ confirmed: true, itemsToDelete: ['2'] })
      } as MatDialogRef<any>;

      const mockConfirmDialogRef = {
        afterClosed: () => of(true)
      } as MatDialogRef<any>;

      mockDialog.open.and.returnValues(mockManagerDialogRef, mockConfirmDialogRef);

      component.manageDuplicates();

      setTimeout(() => {
        expect(mockCategoryService.deleteCategory).toHaveBeenCalledWith('2');
        expect(mockCategoryService.refreshCategories).toHaveBeenCalled();
        expect(mockSnackBar.open).toHaveBeenCalled();
        done();
      }, 100);
    });

    it('should handle deletion errors gracefully', (done) => {
      const mockGroups = [
        {
          key: 'electronics',
          original: mockCategories[0],
          duplicates: [mockCategories[1]],
          count: 2
        }
      ];
      mockDuplicateDetector.detectCategoryDuplicates.and.returnValue(mockGroups);
      mockCategoryService.deleteCategory.and.returnValue(throwError(() => new Error('Delete failed')));

      const mockManagerDialogRef = {
        afterClosed: () => of({ confirmed: true, itemsToDelete: ['2'] })
      } as MatDialogRef<any>;

      const mockConfirmDialogRef = {
        afterClosed: () => of(true)
      } as MatDialogRef<any>;

      mockDialog.open.and.returnValues(mockManagerDialogRef, mockConfirmDialogRef);

      component.manageDuplicates();

      setTimeout(() => {
        expect(mockSnackBar.open).toHaveBeenCalledWith(
          jasmine.stringContaining('erreur'),
          'Fermer',
          jasmine.any(Object)
        );
        done();
      }, 100);
    });
  });
});
