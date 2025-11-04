import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { DashboardComponent } from './dashboard.component';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { Product } from '../../models/product.model';
import { Category } from '../../models/category.model';
import { signal } from '@angular/core';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let mockProductService: jasmine.SpyObj<ProductService>;
  let mockCategoryService: jasmine.SpyObj<CategoryService>;

  const mockProducts: Product[] = [
    {
      id: '1',
      name: 'Product A',
      category: 'Electronics',
      price: 100,
      quantity: 15,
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
      quantity: 3,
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
      quantity: 0,
      image: 'https://via.placeholder.com/150',
      status: 'discontinued',
      createdAt: '2025-01-03T00:00:00Z',
      updatedAt: '2025-01-03T12:00:00Z'
    },
    {
      id: '4',
      name: 'Product D',
      category: 'Books',
      price: 75,
      quantity: 7,
      image: 'https://via.placeholder.com/150',
      status: 'active',
      createdAt: '2025-01-04T00:00:00Z',
      updatedAt: '2025-01-04T00:00:00Z'
    },
    {
      id: '5',
      name: 'Product E',
      category: 'Furniture',
      price: 200,
      quantity: 20,
      image: 'https://via.placeholder.com/150',
      status: 'active',
      createdAt: '2025-01-05T00:00:00Z',
      updatedAt: new Date().toISOString() // Recent update
    }
  ];

  const mockCategories: Category[] = [
    {
      id: '1',
      name: 'Electronics',
      description: 'Electronic devices',
      icon: 'devices',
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
    mockProductService = jasmine.createSpyObj('ProductService', ['loadProducts'], {
      products: signal(mockProducts),
      loading: signal(false)
    });

    mockCategoryService = jasmine.createSpyObj('CategoryService', ['loadCategories'], {
      categories: signal(mockCategories)
    });
    mockCategoryService.loadCategories.and.returnValue(of(mockCategories));

    await TestBed.configureTestingModule({
      imports: [DashboardComponent, NoopAnimationsModule],
      providers: [
        { provide: ProductService, useValue: mockProductService },
        { provide: CategoryService, useValue: mockCategoryService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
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

    it('should set loading to false after categories load', (done) => {
      component.ngOnInit();
      setTimeout(() => {
        expect(component.loading()).toBe(false);
        done();
      }, 10);
    });
  });

  describe('Statistics Computed Signal', () => {
    it('should calculate total products correctly', () => {
      const stats = component.stats();
      const totalProductsStat = stats.find(s => s.title === 'Total Produits');
      expect(totalProductsStat?.value).toBe(5);
    });

    it('should calculate active and inactive products correctly', () => {
      const stats = component.stats();
      const totalProductsStat = stats.find(s => s.title === 'Total Produits');
      expect(totalProductsStat?.subtitle).toContain('3 actifs');
      expect(totalProductsStat?.subtitle).toContain('1 inactifs');
    });

    it('should calculate total stock correctly', () => {
      const stats = component.stats();
      const stockStat = stats.find(s => s.title === 'Stock Total');
      expect(stockStat?.value).toBe(45); // 15 + 3 + 0 + 7 + 20
    });

    it('should show low stock warning in stock stat', () => {
      const stats = component.stats();
      const stockStat = stats.find(s => s.title === 'Stock Total');
      expect(stockStat?.subtitle).toContain('produits en stock bas');
    });

    it('should calculate total value correctly', () => {
      const stats = component.stats();
      const valueStat = stats.find(s => s.title === 'Valeur Totale');
      // (100*15) + (50*3) + (150*0) + (75*7) + (200*20) = 1500 + 150 + 0 + 525 + 4000 = 6175
      expect(valueStat?.value).toBe('6175.00 €');
    });

    it('should count categories correctly', () => {
      const stats = component.stats();
      const categoryStat = stats.find(s => s.title === 'Catégories');
      expect(categoryStat?.value).toBe(3);
    });

    it('should show discontinued warning in categories stat', () => {
      const stats = component.stats();
      const categoryStat = stats.find(s => s.title === 'Catégories');
      expect(categoryStat?.subtitle).toContain('1 produits discontinués');
    });
  });

  describe('Category Distribution', () => {
    it('should calculate category distribution correctly', () => {
      const distribution = component.categoryDistribution();
      expect(distribution.length).toBe(3);
    });

    it('should calculate Electronics category correctly', () => {
      const distribution = component.categoryDistribution();
      const electronics = distribution.find(d => d.category === 'Electronics');
      expect(electronics?.count).toBe(2);
      expect(electronics?.percentage).toBe(40); // 2/5 * 100
    });

    it('should calculate Books category correctly', () => {
      const distribution = component.categoryDistribution();
      const books = distribution.find(d => d.category === 'Books');
      expect(books?.count).toBe(2);
      expect(books?.percentage).toBe(40);
    });

    it('should sort categories by count descending', () => {
      const distribution = component.categoryDistribution();
      expect(distribution[0].count).toBeGreaterThanOrEqual(distribution[1].count);
      expect(distribution[1].count).toBeGreaterThanOrEqual(distribution[2].count);
    });

    it('should include category colors', () => {
      const distribution = component.categoryDistribution();
      expect(distribution.every(d => d.color)).toBe(true);
    });
  });

  describe('Status Distribution', () => {
    it('should calculate status distribution for all statuses', () => {
      const distribution = component.statusDistribution();
      expect(distribution.length).toBe(3);
    });

    it('should calculate active products count and percentage', () => {
      const distribution = component.statusDistribution();
      const active = distribution.find(s => s.key === 'active');
      expect(active?.count).toBe(3);
      expect(active?.percentage).toBe(60); // 3/5 * 100
    });

    it('should calculate inactive products count and percentage', () => {
      const distribution = component.statusDistribution();
      const inactive = distribution.find(s => s.key === 'inactive');
      expect(inactive?.count).toBe(1);
      expect(inactive?.percentage).toBe(20); // 1/5 * 100
    });

    it('should calculate discontinued products count and percentage', () => {
      const distribution = component.statusDistribution();
      const discontinued = distribution.find(s => s.key === 'discontinued');
      expect(discontinued?.count).toBe(1);
      expect(discontinued?.percentage).toBe(20);
    });

    it('should include icons and gradients for all statuses', () => {
      const distribution = component.statusDistribution();
      expect(distribution.every(s => s.icon && s.gradient)).toBe(true);
    });
  });

  describe('Top Products by Quantity', () => {
    it('should return top 5 products by quantity', () => {
      const topProducts = component.topProducts();
      expect(topProducts.length).toBe(5);
    });

    it('should sort products by quantity descending', () => {
      const topProducts = component.topProducts();
      expect(topProducts[0].quantity).toBe(20);
      expect(topProducts[1].quantity).toBe(15);
      expect(topProducts[2].quantity).toBe(7);
      expect(topProducts[3].quantity).toBe(3);
      expect(topProducts[4].quantity).toBe(0);
    });

    it('should return fewer products if less than 5 exist', () => {
      mockProductService.products.set([mockProducts[0], mockProducts[1]]);
      const topProducts = component.topProducts();
      expect(topProducts.length).toBe(2);
    });
  });

  describe('Low Stock Products', () => {
    it('should return products with quantity < 10', () => {
      const lowStock = component.lowStockProducts();
      expect(lowStock.every(p => p.quantity < 10)).toBe(true);
    });

    it('should sort low stock products by quantity ascending', () => {
      const lowStock = component.lowStockProducts();
      expect(lowStock[0].quantity).toBe(0);
      expect(lowStock[1].quantity).toBe(3);
      expect(lowStock[2].quantity).toBe(7);
    });

    it('should not include products with quantity >= 10', () => {
      const lowStock = component.lowStockProducts();
      expect(lowStock.find(p => p.quantity >= 10)).toBeUndefined();
    });
  });

  describe('Recent Activity', () => {
    it('should return top 5 recently updated products', () => {
      const recentActivity = component.recentActivity();
      expect(recentActivity.length).toBe(5);
    });

    it('should sort products by updatedAt descending', () => {
      const recentActivity = component.recentActivity();
      const dates = recentActivity.map(p => new Date(p.updatedAt).getTime());
      for (let i = 0; i < dates.length - 1; i++) {
        expect(dates[i]).toBeGreaterThanOrEqual(dates[i + 1]);
      }
    });

    it('should have most recently updated product first', () => {
      const recentActivity = component.recentActivity();
      expect(recentActivity[0].id).toBe('5'); // Product E has most recent update
    });
  });

  describe('Top Value Products', () => {
    it('should return top 5 products by total value', () => {
      const topValue = component.topValueProducts();
      expect(topValue.length).toBe(5);
    });

    it('should calculate totalValue correctly', () => {
      const topValue = component.topValueProducts();
      expect(topValue[0].totalValue).toBe(4000); // Product E: 200 * 20
      expect(topValue[1].totalValue).toBe(1500); // Product A: 100 * 15
      expect(topValue[2].totalValue).toBe(525);  // Product D: 75 * 7
    });

    it('should sort products by total value descending', () => {
      const topValue = component.topValueProducts();
      for (let i = 0; i < topValue.length - 1; i++) {
        expect(topValue[i].totalValue).toBeGreaterThanOrEqual(topValue[i + 1].totalValue);
      }
    });

    it('should include products with zero value', () => {
      const topValue = component.topValueProducts();
      const zeroValue = topValue.find(p => p.id === '3');
      expect(zeroValue?.totalValue).toBe(0);
    });
  });

  describe('Helper Methods', () => {
    it('should return correct gradient for blue color', () => {
      expect(component.getGradient('blue')).toBe('linear-gradient(135deg, #667eea 0%, #764ba2 100%)');
    });

    it('should return correct gradient for green color', () => {
      expect(component.getGradient('green')).toBe('linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)');
    });

    it('should return correct gradient for purple color', () => {
      expect(component.getGradient('purple')).toBe('linear-gradient(135deg, #f093fb 0%, #f5576c 100%)');
    });

    it('should return correct gradient for orange color', () => {
      expect(component.getGradient('orange')).toBe('linear-gradient(135deg, #feca57 0%, #ff9ff3 100%)');
    });

    it('should return default blue gradient for unknown color', () => {
      expect(component.getGradient('unknown')).toBe('linear-gradient(135deg, #667eea 0%, #764ba2 100%)');
    });
  });

  describe('Stock Severity', () => {
    it('should return "critical" for quantity 0', () => {
      expect(component.getStockSeverity(0)).toBe('critical');
    });

    it('should return "danger" for quantity < 5', () => {
      expect(component.getStockSeverity(1)).toBe('danger');
      expect(component.getStockSeverity(4)).toBe('danger');
    });

    it('should return "warning" for quantity < 10', () => {
      expect(component.getStockSeverity(5)).toBe('warning');
      expect(component.getStockSeverity(9)).toBe('warning');
    });

    it('should return "normal" for quantity >= 10', () => {
      expect(component.getStockSeverity(10)).toBe('normal');
      expect(component.getStockSeverity(100)).toBe('normal');
    });
  });

  describe('Status Labels', () => {
    it('should return correct label for active status', () => {
      expect(component.getStatusLabel('active')).toBe('Actif');
    });

    it('should return correct label for inactive status', () => {
      expect(component.getStatusLabel('inactive')).toBe('Inactif');
    });

    it('should return correct label for discontinued status', () => {
      expect(component.getStatusLabel('discontinued')).toBe('Discontinué');
    });

    it('should return original status for unknown status', () => {
      expect(component.getStatusLabel('unknown')).toBe('unknown');
    });
  });

  describe('Time Ago Formatting', () => {
    it('should return "À l\'instant" for very recent dates', () => {
      const now = new Date();
      expect(component.getTimeAgo(now.toISOString())).toBe('À l\'instant');
    });

    it('should return minutes for dates < 1 hour ago', () => {
      const date = new Date(Date.now() - 30 * 60 * 1000); // 30 minutes ago
      const result = component.getTimeAgo(date.toISOString());
      expect(result).toContain('min');
    });

    it('should return hours for dates < 24 hours ago', () => {
      const date = new Date(Date.now() - 5 * 60 * 60 * 1000); // 5 hours ago
      const result = component.getTimeAgo(date.toISOString());
      expect(result).toContain('h');
    });

    it('should return days for dates < 7 days ago', () => {
      const date = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000); // 3 days ago
      const result = component.getTimeAgo(date.toISOString());
      expect(result).toContain('j');
    });

    it('should return formatted date for dates > 7 days ago', () => {
      const date = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000); // 10 days ago
      const result = component.getTimeAgo(date.toISOString());
      expect(result).toMatch(/\d{2}\/\d{2}\/\d{4}/); // DD/MM/YYYY format
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty products list', () => {
      mockProductService.products.set([]);
      const stats = component.stats();
      const totalProductsStat = stats.find(s => s.title === 'Total Produits');
      expect(totalProductsStat?.value).toBe(0);
    });

    it('should handle zero percentage when no products', () => {
      mockProductService.products.set([]);
      const distribution = component.categoryDistribution();
      expect(distribution.every(d => d.percentage === 0)).toBe(true);
    });

    it('should handle zero percentage in status distribution when no products', () => {
      mockProductService.products.set([]);
      const distribution = component.statusDistribution();
      expect(distribution.every(d => d.percentage === 0)).toBe(true);
    });

    it('should handle empty categories list', () => {
      mockCategoryService.categories.set([]);
      const distribution = component.categoryDistribution();
      expect(distribution.length).toBe(0);
    });

    it('should return empty array for top products when no products', () => {
      mockProductService.products.set([]);
      const topProducts = component.topProducts();
      expect(topProducts.length).toBe(0);
    });

    it('should return empty array for low stock when no products', () => {
      mockProductService.products.set([]);
      const lowStock = component.lowStockProducts();
      expect(lowStock.length).toBe(0);
    });
  });
});
