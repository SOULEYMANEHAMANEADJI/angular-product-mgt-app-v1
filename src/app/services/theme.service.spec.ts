import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let localStorageSpy: jasmine.Spy;

  beforeEach(() => {
    // Mock localStorage
    let store: { [key: string]: string } = {};

    spyOn(localStorage, 'getItem').and.callFake((key: string) => {
      return store[key] || null;
    });

    spyOn(localStorage, 'setItem').and.callFake((key: string, value: string) => {
      store[key] = value;
    });

    spyOn(localStorage, 'removeItem').and.callFake((key: string) => {
      delete store[key];
    });

    spyOn(localStorage, 'clear').and.callFake(() => {
      store = {};
    });

    // Mock matchMedia
    window.matchMedia = jasmine.createSpy('matchMedia').and.returnValue({
      matches: false,
      media: '',
      onchange: null,
      addListener: jasmine.createSpy(),
      removeListener: jasmine.createSpy(),
      addEventListener: jasmine.createSpy(),
      removeEventListener: jasmine.createSpy(),
      dispatchEvent: jasmine.createSpy()
    } as MediaQueryList);

    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    // Clean up DOM
    document.documentElement.classList.remove('dark-theme', 'light-theme');
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initialization', () => {
    it('should initialize with light theme by default', () => {
      expect(service.isDarkMode()).toBe(false);
    });

    it('should load theme from localStorage if available', () => {
      localStorage.setItem('app-theme', 'dark');

      // Recreate service to trigger constructor
      service = new ThemeService();

      expect(service.isDarkMode()).toBe(true);
    });

    it('should use system preference if no saved theme', () => {
      window.matchMedia = jasmine.createSpy('matchMedia').and.returnValue({
        matches: true, // Dark mode preferred
        media: '',
        onchange: null,
        addListener: jasmine.createSpy(),
        removeListener: jasmine.createSpy(),
        addEventListener: jasmine.createSpy(),
        removeEventListener: jasmine.createSpy(),
        dispatchEvent: jasmine.createSpy()
      } as MediaQueryList);

      service = new ThemeService();

      expect(service.isDarkMode()).toBe(true);
    });

    it('should apply theme to DOM on initialization', () => {
      service = new ThemeService();

      // Light theme should be applied
      expect(document.documentElement.classList.contains('light-theme')).toBe(true);
      expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
    });
  });

  describe('toggleTheme', () => {
    it('should toggle from light to dark', () => {
      expect(service.isDarkMode()).toBe(false);

      service.toggleTheme();

      expect(service.isDarkMode()).toBe(true);
      expect(localStorage.setItem).toHaveBeenCalledWith('app-theme', 'dark');
    });

    it('should toggle from dark to light', () => {
      localStorage.setItem('app-theme', 'dark');
      service = new ThemeService();

      expect(service.isDarkMode()).toBe(true);

      service.toggleTheme();

      expect(service.isDarkMode()).toBe(false);
      expect(localStorage.setItem).toHaveBeenCalledWith('app-theme', 'light');
    });

    it('should update DOM classes when toggling', () => {
      service.toggleTheme();

      expect(document.documentElement.classList.contains('dark-theme')).toBe(true);
      expect(document.documentElement.classList.contains('light-theme')).toBe(false);

      service.toggleTheme();

      expect(document.documentElement.classList.contains('light-theme')).toBe(true);
      expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
    });

    it('should persist theme preference', () => {
      service.toggleTheme();

      expect(localStorage.setItem).toHaveBeenCalledWith('app-theme', 'dark');

      service.toggleTheme();

      expect(localStorage.setItem).toHaveBeenCalledWith('app-theme', 'light');
    });
  });

  describe('applyTheme', () => {
    it('should apply dark theme classes to document', () => {
      localStorage.setItem('app-theme', 'dark');
      service = new ThemeService();

      expect(document.documentElement.classList.contains('dark-theme')).toBe(true);
      expect(document.documentElement.classList.contains('light-theme')).toBe(false);
    });

    it('should apply light theme classes to document', () => {
      localStorage.setItem('app-theme', 'light');
      service = new ThemeService();

      expect(document.documentElement.classList.contains('light-theme')).toBe(true);
      expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
    });

    it('should remove previous theme class when applying new theme', () => {
      document.documentElement.classList.add('dark-theme');

      localStorage.setItem('app-theme', 'light');
      service = new ThemeService();

      expect(document.documentElement.classList.contains('light-theme')).toBe(true);
      expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
    });
  });

  describe('signal reactivity', () => {
    it('should update isDarkMode signal when toggling', () => {
      const initialValue = service.isDarkMode();

      service.toggleTheme();

      expect(service.isDarkMode()).not.toBe(initialValue);
    });

    it('should be reactive to changes', () => {
      let capturedValue: boolean | undefined;

      // Subscribe to signal changes (in real app, this would be in a component)
      const value1 = service.isDarkMode();
      expect(value1).toBe(false);

      service.toggleTheme();

      const value2 = service.isDarkMode();
      expect(value2).toBe(true);
      expect(value1).not.toBe(value2);
    });
  });

  describe('edge cases', () => {
    it('should handle invalid localStorage value', () => {
      localStorage.setItem('app-theme', 'invalid');

      service = new ThemeService();

      // Should fall back to system preference or default
      expect(service.isDarkMode()).toBeDefined();
      expect(typeof service.isDarkMode()).toBe('boolean');
    });

    it('should handle missing matchMedia', () => {
      (window as any).matchMedia = undefined;

      expect(() => new ThemeService()).not.toThrow();
    });

    it('should handle localStorage errors gracefully', () => {
      spyOn(localStorage, 'getItem').and.throwError('Storage error');

      expect(() => new ThemeService()).not.toThrow();
    });
  });
});
