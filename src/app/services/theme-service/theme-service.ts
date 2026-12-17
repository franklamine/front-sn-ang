import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, Service, signal } from '@angular/core';

export type ThemePreference = 'light' | 'dark' | 'system';

@Service()
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly STORAGE_KEY = 'theme-preference';

  // Vérifier si le code s'exécute dans le navigateur
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  // Préférence choisie par l'utilisateur
  private readonly themePreference = signal<ThemePreference>('system');

  // Préférence accessible depuis les composants
  readonly preference = this.themePreference.asReadonly();

  // Thème actuellement utilisé par le système
  private readonly systemIsDark = signal(false);

  // Thème réellement appliqué à l'application
  readonly isDarkMode = computed(() => {
    const preference = this.themePreference();

    if (preference === 'system') {
      return this.systemIsDark();
    }

    return preference === 'dark';
  });

  // Écouteur du thème système
  private mediaQuery?: MediaQueryList;

  constructor() {
    if (!this.isBrowser) {
      return;
    }

    // 1. Charger la préférence enregistrée
    this.loadPreference();

    // 2. Récupérer le thème actuel du système
    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    // 3. Initialiser le signal avec le thème système actuel
    this.systemIsDark.set(this.mediaQuery.matches);

    // 4. Écouter les changements du thème système
    this.mediaQuery.addEventListener('change', this.handleSystemThemeChange);

    // 5. Appliquer le thème au démarrage
    this.applyTheme();
  }

  /**
   * Modifier la préférence du thème
   */
  setTheme(theme: ThemePreference): void {
    this.themePreference.set(theme);

    if (this.isBrowser) {
      localStorage.setItem(this.STORAGE_KEY, theme);
    }

    this.applyTheme();
  }

  /**
   * Charger la préférence enregistrée dans localStorage
   */
  private loadPreference(): void {
    if (!this.isBrowser) {
      return;
    }

    const savedTheme = localStorage.getItem(this.STORAGE_KEY);

    if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
      this.themePreference.set(savedTheme);
    }
  }

  /**
   * Détecter les changements du thème du système
   */
  private handleSystemThemeChange = (event: MediaQueryListEvent): void => {
    this.systemIsDark.set(event.matches);

    // Ne suivre le système que si cette préférence est sélectionnée
    if (this.themePreference() === 'system') {
      this.applyTheme();
    }
  };

  /**
   * Appliquer le thème sur toute l'application
   */
  private applyTheme(): void {
    if (!this.isBrowser) {
      return;
    }

    const isDark = this.isDarkMode();

    this.document.documentElement.classList.toggle('dark', isDark);

    // Adapter également les contrôles natifs du navigateur
    this.document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }

  /**
   * Nettoyer l'écouteur si le service est détruit
   */
  ngOnDestroy(): void {
    this.mediaQuery?.removeEventListener('change', this.handleSystemThemeChange);
  }
}
