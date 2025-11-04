import { Component, inject, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';

interface StatCard {
  title: string;
  value: number | string;
  icon: string;
  color: string;
  trend?: number;
  subtitle?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    RouterModule,
    TranslateModule
  ],
  template: `
    <div class="dashboard-container">
      <div class="header">
        <h1>
          <mat-icon>dashboard</mat-icon>
          {{ 'DASHBOARD.TITLE' | translate }}
        </h1>
        <p class="subtitle">{{ 'DASHBOARD.SUBTITLE' | translate }}</p>
      </div>

      <div class="loading-overlay" *ngIf="loading()">
        <mat-spinner></mat-spinner>
      </div>

      <div class="stats-grid" *ngIf="!loading()">
        <mat-card *ngFor="let stat of stats()" class="stat-card" [ngClass]="'card-' + stat.color">
          <div class="stat-icon" [style.background]="getGradient(stat.color)">
            <mat-icon>{{ stat.icon }}</mat-icon>
          </div>
          <div class="stat-content">
            <h3>{{ stat.title }}</h3>
            <div class="stat-value">{{ stat.value }}</div>
            <p class="stat-subtitle" *ngIf="stat.subtitle">{{ stat.subtitle }}</p>
            <div class="stat-trend" *ngIf="stat.trend !== undefined">
              <mat-icon [ngClass]="stat.trend >= 0 ? 'positive' : 'negative'">
                {{ stat.trend >= 0 ? 'trending_up' : 'trending_down' }}
              </mat-icon>
              <span>{{ stat.trend > 0 ? '+' : '' }}{{ stat.trend }}%</span>
            </div>
          </div>
        </mat-card>
      </div>

      <div class="charts-section" *ngIf="!loading()">
        <div class="section-grid">
          <!-- Category Distribution -->
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-icon>pie_chart</mat-icon>
              <h3>{{ 'DASHBOARD.CHARTS.PRODUCTS_BY_CATEGORY' | translate }}</h3>
            </mat-card-header>
            <mat-card-content>
              <div class="category-bars">
                <div *ngFor="let item of categoryDistribution()" class="category-bar-item">
                  <div class="bar-info">
                    <span class="category-name">{{ item.category }}</span>
                    <span class="category-count">{{ item.count }} {{ 'DASHBOARD.CHARTS.PRODUCTS' | translate }}</span>
                  </div>
                  <div class="bar-container">
                    <div class="bar-fill"
                         [style.width.%]="item.percentage"
                         [style.background]="item.color"></div>
                  </div>
                  <span class="percentage">{{ item.percentage.toFixed(1) }}%</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Status Distribution -->
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-icon>donut_large</mat-icon>
              <h3>{{ 'DASHBOARD.CHARTS.STATUS_DISTRIBUTION' | translate }}</h3>
            </mat-card-header>
            <mat-card-content>
              <div class="status-distribution">
                <div *ngFor="let item of statusDistribution()"
                     class="status-item"
                     [style.background]="item.gradient">
                  <mat-icon>{{ item.icon }}</mat-icon>
                  <div class="status-info">
                    <h4>{{ item.status }}</h4>
                    <div class="status-value">{{ item.count }}</div>
                    <small>{{ item.percentage.toFixed(1) }}% {{ 'DASHBOARD.CHARTS.OF_TOTAL' | translate }}</small>
                  </div>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Top Products by Stock -->
          <mat-card class="chart-card full-width">
            <mat-card-header>
              <mat-icon>star</mat-icon>
              <h3>{{ 'DASHBOARD.CHARTS.TOP_PRODUCTS_STOCK' | translate }}</h3>
            </mat-card-header>
            <mat-card-content>
              <div class="top-products">
                <div *ngFor="let product of topProducts(); let i = index" class="product-item">
                  <div class="rank">{{ i + 1 }}</div>
                  <img [src]="product.image" [alt]="product.name" class="product-image" onerror="this.src='https://via.placeholder.com/60'">
                  <div class="product-info">
                    <h4>{{ product.name }}</h4>
                    <span class="category-badge">{{ product.category }}</span>
                  </div>
                  <div class="product-stats">
                    <div class="stat">
                      <small>{{ 'DASHBOARD.CHARTS.STOCK' | translate }}</small>
                      <strong>{{ product.quantity }}</strong>
                    </div>
                    <div class="stat">
                      <small>{{ 'DASHBOARD.CHARTS.PRICE' | translate }}</small>
                      <strong>{{ product.price.toFixed(2) }} €</strong>
                    </div>
                    <div class="stat">
                      <small>{{ 'DASHBOARD.CHARTS.VALUE' | translate }}</small>
                      <strong>{{ (product.quantity * product.price).toFixed(2) }} €</strong>
                    </div>
                  </div>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Low Stock Alerts -->
          <mat-card class="chart-card" *ngIf="lowStockProducts().length > 0">
            <mat-card-header>
              <mat-icon class="warning-icon">warning</mat-icon>
              <h3>⚠️ {{ 'DASHBOARD.CHARTS.LOW_STOCK_ALERTS' | translate }}</h3>
            </mat-card-header>
            <mat-card-content>
              <div class="alert-list">
                <div *ngFor="let product of lowStockProducts()" class="alert-item" [ngClass]="getStockSeverity(product.quantity)">
                  <img [src]="product.image" [alt]="product.name" class="alert-image" onerror="this.src='https://via.placeholder.com/40'">
                  <div class="alert-info">
                    <h4>{{ product.name }}</h4>
                    <span class="alert-category">{{ product.category }}</span>
                  </div>
                  <div class="stock-badge" [ngClass]="getStockSeverity(product.quantity)">
                    <mat-icon>inventory</mat-icon>
                    <strong>{{ product.quantity }}</strong>
                  </div>
                </div>
                <div *ngIf="lowStockProducts().length === 0" class="empty-alert">
                  <mat-icon>check_circle</mat-icon>
                  <p>{{ 'DASHBOARD.CHARTS.ALL_STOCKS_OK_MESSAGE' | translate }}</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Recent Activity -->
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-icon>history</mat-icon>
              <h3>{{ 'DASHBOARD.CHARTS.RECENT_ACTIVITY' | translate }}</h3>
            </mat-card-header>
            <mat-card-content>
              <div class="activity-list">
                <div *ngFor="let product of recentActivity()" class="activity-item">
                  <div class="activity-icon">
                    <mat-icon>update</mat-icon>
                  </div>
                  <img [src]="product.image" [alt]="product.name" class="activity-image" onerror="this.src='https://via.placeholder.com/40'">
                  <div class="activity-details">
                    <h4>{{ product.name }}</h4>
                    <p class="activity-time">
                      <mat-icon>schedule</mat-icon>
                      {{ getTimeAgo(product.updatedAt) }}
                    </p>
                  </div>
                  <span class="status-badge" [ngClass]="'status-' + product.status">
                    {{ getStatusLabel(product.status) }}
                  </span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Top Products by Value -->
          <mat-card class="chart-card full-width">
            <mat-card-header>
              <mat-icon>euro</mat-icon>
              <h3>{{ 'DASHBOARD.CHARTS.TOP_PRODUCTS_VALUE' | translate }}</h3>
            </mat-card-header>
            <mat-card-content>
              <div class="value-list">
                <div *ngFor="let product of topValueProducts(); let i = index" class="value-item">
                  <div class="rank gold" *ngIf="i === 0">🥇</div>
                  <div class="rank silver" *ngIf="i === 1">🥈</div>
                  <div class="rank bronze" *ngIf="i === 2">🥉</div>
                  <div class="rank" *ngIf="i > 2">{{ i + 1 }}</div>
                  <img [src]="product.image" [alt]="product.name" class="value-image" onerror="this.src='https://via.placeholder.com/50'">
                  <div class="value-info">
                    <h4>{{ product.name }}</h4>
                    <div class="value-details">
                      <span>{{ product.quantity }} × {{ product.price.toFixed(2) }} €</span>
                    </div>
                  </div>
                  <div class="total-value">
                    {{ product.totalValue.toFixed(2) }} €
                  </div>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 2rem;
    }

    .header h1 {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0 0 8px 0;
      font-size: 2rem;
      font-weight: 500;
      color: #333;
    }

    .header h1 mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .subtitle {
      margin: 0;
      color: #666;
      font-size: 16px;
    }

    .loading-overlay {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 24px;
      margin-bottom: 2rem;
    }

    .stat-card {
      display: flex;
      gap: 16px;
      padding: 24px;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .stat-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 60px;
      height: 60px;
      border-radius: 12px;
      color: white;
    }

    .stat-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .stat-content {
      flex: 1;
    }

    .stat-content h3 {
      margin: 0 0 8px 0;
      font-size: 14px;
      color: #666;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .stat-value {
      font-size: 32px;
      font-weight: 700;
      color: #333;
      margin-bottom: 4px;
    }

    .stat-subtitle {
      margin: 0;
      font-size: 13px;
      color: #999;
    }

    .stat-trend {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-top: 8px;
      font-size: 14px;
      font-weight: 600;
    }

    .stat-trend mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .stat-trend.positive,
    .stat-trend mat-icon.positive {
      color: #43e97b;
    }

    .stat-trend.negative,
    .stat-trend mat-icon.negative {
      color: #ff6348;
    }

    .charts-section {
      margin-top: 2rem;
    }

    .section-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 24px;
    }

    .chart-card {
      padding: 0;
    }

    .chart-card.full-width {
      grid-column: 1 / -1;
    }

    mat-card-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 24px;
      border-bottom: 1px solid #f0f0f0;
    }

    mat-card-header mat-icon {
      color: #667eea;
    }

    mat-card-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }

    mat-card-content {
      padding: 24px;
    }

    .category-bars {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .category-bar-item {
      display: grid;
      grid-template-columns: 1fr 2fr auto;
      gap: 12px;
      align-items: center;
    }

    .bar-info {
      display: flex;
      flex-direction: column;
    }

    .category-name {
      font-weight: 600;
      color: #333;
      font-size: 14px;
    }

    .category-count {
      font-size: 12px;
      color: #999;
    }

    .bar-container {
      height: 24px;
      background: #f0f0f0;
      border-radius: 12px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      border-radius: 12px;
      transition: width 0.5s ease;
    }

    .percentage {
      font-weight: 600;
      color: #667eea;
      font-size: 14px;
      min-width: 50px;
      text-align: right;
    }

    .status-distribution {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 16px;
    }

    .status-item {
      padding: 20px;
      border-radius: 12px;
      color: white;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 8px;
    }

    .status-item mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .status-info h4 {
      margin: 0;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-value {
      font-size: 28px;
      font-weight: 700;
    }

    .status-info small {
      opacity: 0.9;
    }

    .top-products {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .product-item {
      display: grid;
      grid-template-columns: auto auto 1fr auto;
      gap: 16px;
      align-items: center;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 12px;
      transition: all 0.2s ease;
    }

    .product-item:hover {
      background: #e9ecef;
      transform: translateX(4px);
    }

    .rank {
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 14px;
    }

    .product-image {
      width: 60px;
      height: 60px;
      object-fit: cover;
      border-radius: 8px;
      border: 2px solid #e0e0e0;
    }

    .product-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .product-info h4 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .category-badge {
      display: inline-block;
      padding: 4px 12px;
      background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
      color: #1565c0;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 600;
      width: fit-content;
    }

    .product-stats {
      display: flex;
      gap: 24px;
    }

    .product-stats .stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }

    .product-stats small {
      color: #999;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .product-stats strong {
      color: #333;
      font-size: 16px;
    }

    /* Alert List Styles */
    .warning-icon {
      color: #ff9800 !important;
    }

    .alert-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .alert-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border-radius: 8px;
      border-left: 4px solid;
      transition: all 0.2s ease;
    }

    .alert-item.critical {
      background: #ffebee;
      border-left-color: #f44336;
    }

    .alert-item.danger {
      background: #fff3e0;
      border-left-color: #ff9800;
    }

    .alert-item.warning {
      background: #fff9c4;
      border-left-color: #ffc107;
    }

    .alert-item:hover {
      transform: translateX(4px);
    }

    .alert-image {
      width: 40px;
      height: 40px;
      object-fit: cover;
      border-radius: 6px;
      border: 2px solid rgba(0, 0, 0, 0.1);
    }

    .alert-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .alert-info h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #333;
    }

    .alert-category {
      font-size: 11px;
      color: #666;
    }

    .stock-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 12px;
      border-radius: 8px;
      font-weight: 700;
    }

    .stock-badge.critical {
      background: #f44336;
      color: white;
    }

    .stock-badge.danger {
      background: #ff9800;
      color: white;
    }

    .stock-badge.warning {
      background: #ffc107;
      color: #333;
    }

    .stock-badge mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .empty-alert {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 32px;
      color: #43e97b;
    }

    .empty-alert mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 8px;
    }

    /* Activity List Styles */
    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .activity-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background: #f8f9fa;
      border-radius: 8px;
      transition: all 0.2s ease;
    }

    .activity-item:hover {
      background: #e9ecef;
    }

    .activity-icon {
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .activity-icon mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .activity-image {
      width: 40px;
      height: 40px;
      object-fit: cover;
      border-radius: 6px;
      border: 2px solid #e0e0e0;
    }

    .activity-details {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .activity-details h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #333;
    }

    .activity-time {
      display: flex;
      align-items: center;
      gap: 4px;
      margin: 0;
      font-size: 12px;
      color: #999;
    }

    .activity-time mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .status-badge {
      padding: 6px 12px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-badge.status-active {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-badge.status-inactive {
      background: #fff3e0;
      color: #ef6c00;
    }

    .status-badge.status-discontinued {
      background: #ffebee;
      color: #c62828;
    }

    /* Value List Styles */
    .value-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .value-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      border-radius: 12px;
      transition: all 0.2s ease;
    }

    .value-item:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .value-item .rank.gold {
      background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
      font-size: 24px;
      width: 48px;
      height: 48px;
    }

    .value-item .rank.silver {
      background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
      font-size: 24px;
      width: 48px;
      height: 48px;
    }

    .value-item .rank.bronze {
      background: linear-gradient(135deg, #cd7f32 0%, #e9a877 100%);
      font-size: 24px;
      width: 48px;
      height: 48px;
    }

    .value-image {
      width: 50px;
      height: 50px;
      object-fit: cover;
      border-radius: 8px;
      border: 2px solid #e0e0e0;
    }

    .value-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .value-info h4 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .value-details {
      font-size: 12px;
      color: #666;
    }

    .total-value {
      font-size: 20px;
      font-weight: 700;
      color: #667eea;
      min-width: 120px;
      text-align: right;
    }

    @media (max-width: 1024px) {
      .section-grid {
        grid-template-columns: 1fr;
      }

      .chart-card.full-width {
        grid-column: 1;
      }
    }

    @media (max-width: 768px) {
      .dashboard-container {
        padding: 1rem;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .product-item {
        grid-template-columns: auto auto 1fr;
      }

      .product-stats {
        grid-column: 1 / -1;
        justify-content: space-around;
        margin-top: 8px;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  private translate = inject(TranslateService);

  loading = signal(true);

  stats = computed(() => {
    const products = this.productService.products();
    const totalProducts = products.length;
    const activeProducts = products.filter(p => p.status === 'active').length;
    const inactiveProducts = products.filter(p => p.status === 'inactive').length;
    const discontinuedProducts = products.filter(p => p.status === 'discontinued').length;
    const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
    const totalStock = products.reduce((sum, p) => sum + p.quantity, 0);
    const lowStockCount = products.filter(p => p.quantity < 10).length;

    const statCards: StatCard[] = [
      {
        title: this.translate.instant('DASHBOARD.STATS.TOTAL_PRODUCTS'),
        value: totalProducts,
        icon: 'inventory_2',
        color: 'blue',
        subtitle: this.translate.instant('DASHBOARD.STATS.ACTIVE_INACTIVE', { active: activeProducts, inactive: inactiveProducts })
      },
      {
        title: this.translate.instant('DASHBOARD.STATS.TOTAL_STOCK'),
        value: totalStock,
        icon: 'warehouse',
        color: 'green',
        subtitle: lowStockCount > 0 ? this.translate.instant('DASHBOARD.STATS.LOW_STOCK_WARNING', { count: lowStockCount }) : this.translate.instant('DASHBOARD.STATS.ALL_STOCKS_OK')
      },
      {
        title: this.translate.instant('DASHBOARD.STATS.TOTAL_VALUE'),
        value: `${totalValue.toFixed(2)} €`,
        icon: 'euro',
        color: 'purple',
        subtitle: this.translate.instant('DASHBOARD.STATS.INVENTORY_VALUE')
      },
      {
        title: this.translate.instant('DASHBOARD.STATS.CATEGORIES'),
        value: this.categoryService.categories().length,
        icon: 'category',
        color: 'orange',
        subtitle: discontinuedProducts > 0 ? this.translate.instant('DASHBOARD.STATS.DISCONTINUED_WARNING', { count: discontinuedProducts }) : this.translate.instant('DASHBOARD.STATS.ACTIVE_CATALOG')
      }
    ];

    return statCards;
  });

  categoryDistribution = computed(() => {
    const products = this.productService.products();
    const categories = this.categoryService.categories();
    const total = products.length;

    const distribution = categories.map(cat => {
      const count = products.filter(p => p.category === cat.name).length;
      return {
        category: cat.name,
        count,
        percentage: total > 0 ? (count / total) * 100 : 0,
        color: cat.color
      };
    });

    return distribution.sort((a, b) => b.count - a.count);
  });

  statusDistribution = computed(() => {
    const products = this.productService.products();
    const total = products.length;

    const statuses = [
      {
        status: this.translate.instant('DASHBOARD.STATUS_LABELS.ACTIVE'),
        key: 'active',
        icon: 'check_circle',
        gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
      },
      {
        status: this.translate.instant('DASHBOARD.STATUS_LABELS.INACTIVE'),
        key: 'inactive',
        icon: 'pause_circle',
        gradient: 'linear-gradient(135deg, #feca57 0%, #ff9ff3 100%)'
      },
      {
        status: this.translate.instant('DASHBOARD.STATUS_LABELS.DISCONTINUED'),
        key: 'discontinued',
        icon: 'cancel',
        gradient: 'linear-gradient(135deg, #ff6348 0%, #fa709a 100%)'
      }
    ];

    return statuses.map(s => {
      const count = products.filter(p => p.status === s.key).length;
      return {
        ...s,
        count,
        percentage: total > 0 ? (count / total) * 100 : 0
      };
    });
  });

  topProducts = computed(() => {
    const products = this.productService.products();
    return products
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  });

  lowStockProducts = computed(() => {
    const products = this.productService.products();
    return products
      .filter(p => p.quantity < 10)
      .sort((a, b) => a.quantity - b.quantity);
  });

  recentActivity = computed(() => {
    const products = this.productService.products();
    return products
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);
  });

  topValueProducts = computed(() => {
    const products = this.productService.products();
    return products
      .map(p => ({ ...p, totalValue: p.price * p.quantity }))
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 5);
  });

  ngOnInit(): void {
    this.productService.loadProducts();
    this.categoryService.loadCategories().subscribe(() => {
      this.loading.set(false);
    });
  }

  getGradient(color: string): string {
    const gradients: Record<string, string> = {
      blue: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      green: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      purple: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      orange: 'linear-gradient(135deg, #feca57 0%, #ff9ff3 100%)'
    };
    return gradients[color] || gradients['blue'];
  }

  getStockSeverity(quantity: number): string {
    if (quantity === 0) return 'critical';
    if (quantity < 5) return 'danger';
    if (quantity < 10) return 'warning';
    return 'normal';
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'active': this.translate.instant('DASHBOARD.STATUS_LABELS.ACTIVE'),
      'inactive': this.translate.instant('DASHBOARD.STATUS_LABELS.INACTIVE'),
      'discontinued': this.translate.instant('DASHBOARD.STATUS_LABELS.DISCONTINUED')
    };
    return labels[status] || status;
  }

  getTimeAgo(date: string | Date): string {
    const now = new Date().getTime();
    const past = new Date(date).getTime();
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return this.translate.instant('DASHBOARD.TIME.JUST_NOW');
    if (diffMins < 60) return this.translate.instant('DASHBOARD.TIME.MINUTES_AGO', { minutes: diffMins });
    if (diffHours < 24) return this.translate.instant('DASHBOARD.TIME.HOURS_AGO', { hours: diffHours });
    if (diffDays < 7) return this.translate.instant('DASHBOARD.TIME.DAYS_AGO', { days: diffDays });
    return new Date(date).toLocaleDateString('fr-FR');
  }
}
