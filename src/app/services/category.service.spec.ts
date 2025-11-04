import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CategoryService } from './category.service';
import { Category } from '../models/category.model';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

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
      imports: [HttpClientTestingModule],
      providers: [
        CategoryService,
        { provide: MatSnackBar, useValue: snackBarSpyObj }
      ]
    });

    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
    snackBarSpy = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadCategories', () => {
    it('should load categories and return observable', (done) => {
      service.loadCategories().subscribe({
        next: (categories) => {
          expect(categories).toEqual(mockCategories);
          expect(service.categories()).toEqual(mockCategories);
          done();
        },
        error: () => fail('Should not error')
      });

      const req = httpMock.expectOne('http://localhost:3000/categories');
      expect(req.request.method).toBe('GET');
      req.flush(mockCategories);
    });

    it('should handle error when loading categories fails', (done) => {
      service.loadCategories().subscribe({
        next: () => fail('Should not succeed'),
        error: (error) => {
          expect(error).toBeTruthy();
          expect(snackBarSpy.open).toHaveBeenCalledWith(
            'Failed to load categories',
            'Close',
            jasmine.objectContaining({
              panelClass: ['error-snackbar']
            })
          );
          done();
        }
      });

      const req = httpMock.expectOne('http://localhost:3000/categories');
      req.error(new ProgressEvent('Network error'), {
        status: 500,
        statusText: 'Internal Server Error'
      });
    });
  });

  describe('createCategory', () => {
    it('should create a category and show success message', (done) => {
      const newCategory: Omit<Category, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'New Category',
        description: 'New description',
        icon: 'category',
        color: '#ff5722'
      };

      service.createCategory(newCategory).subscribe({
        next: (category) => {
          expect(category.name).toBe('New Category');
          expect(snackBarSpy.open).toHaveBeenCalledWith(
            'Category created successfully',
            'Close',
            jasmine.objectContaining({
              panelClass: ['success-snackbar']
            })
          );
          done();
        },
        error: () => fail('Should not error')
      });

      const req = httpMock.expectOne('http://localhost:3000/categories');
      expect(req.request.method).toBe('POST');

      req.flush({
        ...newCategory,
        id: '3',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    });

    it('should handle error when creation fails', (done) => {
      const newCategory: Omit<Category, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'New Category',
        description: 'New description',
        icon: 'category',
        color: '#ff5722'
      };

      service.createCategory(newCategory).subscribe({
        next: () => fail('Should not succeed'),
        error: (error) => {
          expect(error).toBeTruthy();
          expect(snackBarSpy.open).toHaveBeenCalledWith(
            'Failed to create category',
            'Close',
            jasmine.objectContaining({
              panelClass: ['error-snackbar']
            })
          );
          done();
        }
      });

      const req = httpMock.expectOne('http://localhost:3000/categories');
      req.error(new ProgressEvent('Network error'), {
        status: 400,
        statusText: 'Bad Request'
      });
    });
  });

  describe('updateCategory', () => {
    it('should update a category and show success message', (done) => {
      const updates = {
        name: 'Updated Category',
        description: 'Updated description',
        icon: 'update_icon',
        color: '#ff0000'
      };

      service.updateCategory('1', updates).subscribe({
        next: (category) => {
          expect(category.name).toBe('Updated Category');
          expect(snackBarSpy.open).toHaveBeenCalledWith(
            'Category updated successfully',
            'Close',
            jasmine.objectContaining({
              panelClass: ['success-snackbar']
            })
          );
          done();
        },
        error: () => fail('Should not error')
      });

      const req = httpMock.expectOne('http://localhost:3000/categories/1');
      expect(req.request.method).toBe('PATCH');

      req.flush({ ...mockCategories[0], ...updates });
    });
  });

  describe('deleteCategory', () => {
    it('should delete a category and show success message', (done) => {
      service.deleteCategory('1').subscribe({
        next: () => {
          expect(snackBarSpy.open).toHaveBeenCalledWith(
            'Category deleted successfully',
            'Close',
            jasmine.objectContaining({
              panelClass: ['success-snackbar']
            })
          );
          done();
        },
        error: () => fail('Should not error')
      });

      const req = httpMock.expectOne('http://localhost:3000/categories/1');
      expect(req.request.method).toBe('DELETE');
      req.flush({});
    });

    it('should handle error when deletion fails', (done) => {
      service.deleteCategory('1').subscribe({
        next: () => fail('Should not succeed'),
        error: (error) => {
          expect(error).toBeTruthy();
          expect(snackBarSpy.open).toHaveBeenCalledWith(
            'Failed to delete category',
            'Close',
            jasmine.objectContaining({
              panelClass: ['error-snackbar']
            })
          );
          done();
        }
      });

      const req = httpMock.expectOne('http://localhost:3000/categories/1');
      req.error(new ProgressEvent('Network error'), {
        status: 404,
        statusText: 'Not Found'
      });
    });
  });

  describe('isCategoryNameUnique', () => {
    it('should return true for unique category name', (done) => {
      service.isCategoryNameUnique('Unique Category').subscribe({
        next: (isUnique) => {
          expect(isUnique).toBe(true);
          done();
        },
        error: () => fail('Should not error')
      });

      const req = httpMock.expectOne('http://localhost:3000/categories');
      req.flush(mockCategories);
    });

    it('should return false for duplicate category name', (done) => {
      service.isCategoryNameUnique('Electronics').subscribe({
        next: (isUnique) => {
          expect(isUnique).toBe(false);
          done();
        },
        error: () => fail('Should not error')
      });

      const req = httpMock.expectOne('http://localhost:3000/categories');
      req.flush(mockCategories);
    });

    it('should be case insensitive', (done) => {
      service.isCategoryNameUnique('electronics').subscribe({
        next: (isUnique) => {
          expect(isUnique).toBe(false);
          done();
        },
        error: () => fail('Should not error')
      });

      const req = httpMock.expectOne('http://localhost:3000/categories');
      req.flush(mockCategories);
    });

    it('should exclude specified category by ID', (done) => {
      service.isCategoryNameUnique('Electronics', '1').subscribe({
        next: (isUnique) => {
          expect(isUnique).toBe(true);
          done();
        },
        error: () => fail('Should not error')
      });

      const req = httpMock.expectOne('http://localhost:3000/categories');
      req.flush(mockCategories);
    });
  });

  describe('bulkCreateCategories', () => {
    it('should create multiple categories', (done) => {
      const newCategories: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>[] = [
        {
          name: 'Category 1',
          description: 'Description 1',
          icon: 'icon1',
          color: '#ff0000'
        },
        {
          name: 'Category 2',
          description: 'Description 2',
          icon: 'icon2',
          color: '#00ff00'
        }
      ];

      service.bulkCreateCategories(newCategories).subscribe({
        next: (categories) => {
          expect(categories.length).toBe(2);
          done();
        },
        error: () => fail('Should not error')
      });

      const requests = httpMock.match('http://localhost:3000/categories');
      expect(requests.length).toBe(2);

      requests.forEach((req, index) => {
        req.flush({
          ...newCategories[index],
          id: `${index + 1}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      });
    });
  });

  describe('refreshCategories', () => {
    it('should reload categories', () => {
      service.refreshCategories();

      const req = httpMock.expectOne('http://localhost:3000/categories');
      expect(req.request.method).toBe('GET');
      req.flush(mockCategories);

      expect(service.categories()).toEqual(mockCategories);
    });
  });

  describe('signals', () => {
    it('should update categories signal', (done) => {
      expect(service.categories()).toEqual([]);

      service.loadCategories().subscribe({
        next: () => {
          expect(service.categories()).toEqual(mockCategories);
          done();
        },
        error: () => fail('Should not error')
      });

      const req = httpMock.expectOne('http://localhost:3000/categories');
      req.flush(mockCategories);
    });
  });
});
