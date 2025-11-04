import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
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
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    }
  ];

  beforeEach(() => {
    const snackBarSpyObj = jasmine.createSpyObj('MatSnackBar', ['open']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ProductService,
        { provide: MatSnackBar, useValue: snackBarSpyObj }
      ]
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
    snackBarSpy = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadProducts', () => {
    it('should load products and update signal', () => {
      service.loadProducts();

      const req = httpMock.expectOne('http://localhost:3000/products');
      expect(req.request.method).toBe('GET');

      req.flush(mockProducts);

      expect(service.products()).toEqual(mockProducts);
    });

    it('should handle error when loading products fails', () => {
      service.loadProducts();

      const req = httpMock.expectOne('http://localhost:3000/products');
      req.error(new ProgressEvent('Network error'), {
        status: 500,
        statusText: 'Internal Server Error'
      });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to load products',
        'Close',
        jasmine.objectContaining({
          panelClass: ['error-snackbar']
        })
      );
    });
  });

  describe('createProduct', () => {
    it('should create a product and show success message', () => {
      const newProduct: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'New Product',
        category: 'Electronics',
        price: 200,
        quantity: 20,
        image: 'https://via.placeholder.com/150',
        status: 'active'
      };

      service.createProduct(newProduct);

      const req = httpMock.expectOne('http://localhost:3000/products');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(jasmine.objectContaining(newProduct));

      const createdProduct: Product = {
        ...newProduct,
        id: '3',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      req.flush(createdProduct);

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Product created successfully',
        'Close',
        jasmine.objectContaining({
          panelClass: ['success-snackbar']
        })
      );
    });

    it('should handle error when creation fails', () => {
      const newProduct: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'New Product',
        category: 'Electronics',
        price: 200,
        quantity: 20,
        image: 'https://via.placeholder.com/150',
        status: 'active'
      };

      service.createProduct(newProduct);

      const req = httpMock.expectOne('http://localhost:3000/products');
      req.error(new ProgressEvent('Network error'), {
        status: 400,
        statusText: 'Bad Request'
      });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to create product',
        'Close',
        jasmine.objectContaining({
          panelClass: ['error-snackbar']
        })
      );
    });
  });

  describe('updateProduct', () => {
    it('should update a product and show success message', () => {
      const updates: Partial<Product> = {
        name: 'Updated Product',
        price: 150
      };

      service.updateProduct('1', updates);

      const req = httpMock.expectOne('http://localhost:3000/products/1');
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(jasmine.objectContaining(updates));

      req.flush({ ...mockProducts[0], ...updates });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Product updated successfully',
        'Close',
        jasmine.objectContaining({
          panelClass: ['success-snackbar']
        })
      );
    });

    it('should handle error when update fails', () => {
      const updates: Partial<Product> = {
        name: 'Updated Product'
      };

      service.updateProduct('1', updates);

      const req = httpMock.expectOne('http://localhost:3000/products/1');
      req.error(new ProgressEvent('Network error'), {
        status: 404,
        statusText: 'Not Found'
      });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to update product',
        'Close',
        jasmine.objectContaining({
          panelClass: ['error-snackbar']
        })
      );
    });
  });

  describe('deleteProduct', () => {
    it('should delete a product and show success message', () => {
      service.deleteProduct('1');

      const req = httpMock.expectOne('http://localhost:3000/products/1');
      expect(req.request.method).toBe('DELETE');

      req.flush({});

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Product deleted successfully',
        'Close',
        jasmine.objectContaining({
          panelClass: ['success-snackbar']
        })
      );
    });

    it('should handle error when deletion fails', () => {
      service.deleteProduct('1');

      const req = httpMock.expectOne('http://localhost:3000/products/1');
      req.error(new ProgressEvent('Network error'), {
        status: 404,
        statusText: 'Not Found'
      });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to delete product',
        'Close',
        jasmine.objectContaining({
          panelClass: ['error-snackbar']
        })
      );
    });
  });

  describe('bulkCreateProducts', () => {
    it('should create multiple products', (done) => {
      const newProducts: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = [
        {
          name: 'Bulk Product 1',
          category: 'Electronics',
          price: 100,
          quantity: 10,
          image: 'https://via.placeholder.com/150',
          status: 'active'
        },
        {
          name: 'Bulk Product 2',
          category: 'Books',
          price: 50,
          quantity: 5,
          image: 'https://via.placeholder.com/150',
          status: 'inactive'
        }
      ];

      service.bulkCreateProducts(newProducts).subscribe({
        next: (products) => {
          expect(products.length).toBe(2);
          expect(products[0].name).toBe('Bulk Product 1');
          expect(products[1].name).toBe('Bulk Product 2');
          done();
        },
        error: () => fail('Should not error')
      });

      const requests = httpMock.match('http://localhost:3000/products');
      expect(requests.length).toBe(2);

      requests.forEach((req, index) => {
        expect(req.request.method).toBe('POST');
        req.flush({
          ...newProducts[index],
          id: `${index + 1}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      });
    });

    it('should handle partial failures in bulk creation', (done) => {
      const newProducts: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = [
        {
          name: 'Bulk Product 1',
          category: 'Electronics',
          price: 100,
          quantity: 10,
          image: 'https://via.placeholder.com/150',
          status: 'active'
        },
        {
          name: 'Bulk Product 2',
          category: 'Books',
          price: 50,
          quantity: 5,
          image: 'https://via.placeholder.com/150',
          status: 'inactive'
        }
      ];

      service.bulkCreateProducts(newProducts).subscribe({
        next: (products) => {
          expect(products.length).toBe(1);
          done();
        },
        error: () => fail('Should not error even with partial failures')
      });

      const requests = httpMock.match('http://localhost:3000/products');

      // First request succeeds
      requests[0].flush({
        ...newProducts[0],
        id: '1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      // Second request fails
      requests[1].error(new ProgressEvent('Network error'), {
        status: 400,
        statusText: 'Bad Request'
      });
    });
  });

  describe('signals', () => {
    it('should update products signal when loading products', () => {
      expect(service.products()).toEqual([]);

      service.loadProducts();

      const req = httpMock.expectOne('http://localhost:3000/products');
      req.flush(mockProducts);

      expect(service.products()).toEqual(mockProducts);
      expect(service.products().length).toBe(2);
    });

    it('should maintain signal reactivity', () => {
      const productsList = service.products();
      expect(productsList).toEqual([]);

      service.loadProducts();

      const req = httpMock.expectOne('http://localhost:3000/products');
      req.flush(mockProducts);

      const updatedList = service.products();
      expect(updatedList).not.toBe(productsList);
      expect(updatedList.length).toBe(2);
    });
  });
});
