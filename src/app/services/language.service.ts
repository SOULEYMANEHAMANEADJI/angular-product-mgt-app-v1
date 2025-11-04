import { Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export interface Language {
  code: string;
  name: string;
  flag: string;
  dir: 'ltr' | 'rtl';
}

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private readonly STORAGE_KEY = 'app-language';

  // Langues disponibles
  readonly availableLanguages: Language[] = [
    { code: 'fr', name: 'Français', flag: '🇫🇷', dir: 'ltr' },
    { code: 'en', name: 'English', flag: '🇬🇧', dir: 'ltr' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦', dir: 'rtl' }
  ];

  // Signal pour la langue actuelle
  currentLanguage = signal<Language>(this.availableLanguages[0]);

  constructor(private translate: TranslateService) {
    this.initLanguage();
  }

  /**
   * Initialise la langue au démarrage de l'application
   */
  private initLanguage(): void {
    // Charger la langue depuis le localStorage ou utiliser français par défaut
    const savedLanguageCode = localStorage.getItem(this.STORAGE_KEY) || 'fr';
    const language = this.availableLanguages.find(lang => lang.code === savedLanguageCode)
                     || this.availableLanguages[0];

    this.setLanguage(language.code);
  }

  /**
   * Change la langue de l'application
   */
  setLanguage(languageCode: string): void {
    const language = this.availableLanguages.find(lang => lang.code === languageCode);

    if (!language) {
      console.warn(`Language ${languageCode} not found, using default (fr)`);
      return;
    }

    // Mettre à jour le service de traduction
    this.translate.use(languageCode);

    // Mettre à jour le signal
    this.currentLanguage.set(language);

    // Sauvegarder dans le localStorage
    localStorage.setItem(this.STORAGE_KEY, languageCode);

    // Mettre à jour la direction du texte (pour l'arabe)
    this.updateTextDirection(language.dir);

    // Mettre à jour l'attribut lang du HTML
    document.documentElement.lang = languageCode;
  }

  /**
   * Met à jour la direction du texte (LTR/RTL)
   */
  private updateTextDirection(dir: 'ltr' | 'rtl'): void {
    document.documentElement.dir = dir;
    document.body.dir = dir;
  }

  /**
   * Obtient la langue actuelle
   */
  getCurrentLanguage(): Language {
    return this.currentLanguage();
  }

  /**
   * Obtient le code de la langue actuelle
   */
  getCurrentLanguageCode(): string {
    return this.currentLanguage().code;
  }

  /**
   * Vérifie si la langue actuelle est RTL (Right-to-Left)
   */
  isRTL(): boolean {
    return this.currentLanguage().dir === 'rtl';
  }

  /**
   * Traduit une clé avec des paramètres optionnels
   */
  translate$(key: string, params?: any): string {
    return this.translate.instant(key, params);
  }
}
