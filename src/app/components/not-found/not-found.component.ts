import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatCardModule],
  template: `
    <div class="not-found-container">
      <mat-card class="not-found-card">
        <div class="error-content">
          <div class="error-icon">
            <mat-icon>error_outline</mat-icon>
          </div>
          <h1 class="error-code">404</h1>
          <h2 class="error-title">Page non trouvée</h2>
          <p class="error-message">
            Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
          </p>
          <div class="actions">
            <button mat-raised-button color="primary" routerLink="/dashboard">
              <mat-icon>home</mat-icon>
              Retour au Dashboard
            </button>
            <button mat-raised-button routerLink="/products">
              <mat-icon>inventory_2</mat-icon>
              Voir les Produits
            </button>
          </div>
        </div>
        <div class="illustration">
          <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
            <circle cx="200" cy="150" r="120" fill="#f0f0f0"/>
            <path d="M150,120 Q150,100 170,100 Q190,100 190,120 L190,160 Q190,180 170,180 Q150,180 150,160 Z" fill="#667eea"/>
            <path d="M210,120 Q210,100 230,100 Q250,100 250,120 L250,160 Q250,180 230,180 Q210,180 210,160 Z" fill="#667eea"/>
            <path d="M160,200 Q200,220 240,200" stroke="#764ba2" stroke-width="6" fill="none" stroke-linecap="round"/>
          </svg>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .not-found-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 64px);
      padding: 2rem;
      background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
    }

    .not-found-card {
      max-width: 800px;
      width: 100%;
      padding: 3rem;
      text-align: center;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      border-radius: 16px;
    }

    .error-content {
      position: relative;
      z-index: 1;
    }

    .error-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 80px;
      height: 80px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      margin-bottom: 1.5rem;
      animation: pulse 2s infinite;
    }

    .error-icon mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: white;
    }

    @keyframes pulse {
      0%, 100% {
        transform: scale(1);
        box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.7);
      }
      50% {
        transform: scale(1.05);
        box-shadow: 0 0 0 20px rgba(102, 126, 234, 0);
      }
    }

    .error-code {
      font-size: 6rem;
      font-weight: 700;
      margin: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      line-height: 1;
    }

    .error-title {
      font-size: 2rem;
      font-weight: 500;
      margin: 1rem 0;
      color: #333;
    }

    .error-message {
      font-size: 1.125rem;
      color: #666;
      margin: 1rem 0 2rem;
      line-height: 1.6;
    }

    .actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    .actions button {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 24px;
      height: 48px;
      border-radius: 24px;
      font-size: 1rem;
      font-weight: 500;
      text-transform: none;
      transition: all 0.3s ease;
    }

    .actions button:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }

    .illustration {
      margin-top: 2rem;
      opacity: 0.6;
    }

    .illustration svg {
      max-width: 300px;
      height: auto;
    }

    @media (max-width: 768px) {
      .not-found-container {
        padding: 1rem;
      }

      .not-found-card {
        padding: 2rem 1.5rem;
      }

      .error-code {
        font-size: 4rem;
      }

      .error-title {
        font-size: 1.5rem;
      }

      .error-message {
        font-size: 1rem;
      }

      .actions {
        flex-direction: column;
      }

      .actions button {
        width: 100%;
      }

      .illustration svg {
        max-width: 200px;
      }
    }
  `]
})
export class NotFoundComponent {

}
