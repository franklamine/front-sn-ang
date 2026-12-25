// import { Component, inject, input, output } from '@angular/core';
// import { Router, RouterLink } from '@angular/router';
// import { AuthService } from '../../services/auth-service/auth-service';
// import {
//   LucideCircleQuestionMark,
//   LucideLogOut,
//   LucideMessageCircle,
//   LucideSettings,
//   LucideSun,
//   LucideUser,
// } from '@lucide/angular';
// import { UserSummary } from '../../modeles/userModele';
// import { ThemePreference, ThemeService } from '../../services/theme-service/theme-service';
//
// @Component({
//   imports: [
//     LucideLogOut,
//     LucideMessageCircle,
//     LucideSun,
//     LucideCircleQuestionMark,
//     LucideSettings,
//     LucideUser,
//     RouterLink,
//   ],
//   selector: 'app-account',
//   styleUrl: './account.css',
//   templateUrl: './account.html',
// })
// export class Account {
//
//
//   private router = inject(Router);
//   private authService = inject(AuthService);
//   private themeService = inject(ThemeService);
//
//
//   currentUser = input.required<UserSummary | null>();
//   close = output<void>();
//
//   // Préférence actuelle du thème
//   themePreference = this.themeService.preference;
//
//   // Changer le thème
//   setTheme(theme: ThemePreference): void {
//     this.themeService.setTheme(theme);
//   }
//
//   deconnexion(): void {
//     this.authService.logout();
//     this.close.emit();
//     void this.router.navigate(['/login']);
//   }
//
//
// }

import { Component, inject, input, output, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service/auth-service';
import {
  LucideCircleQuestionMark,
  LucideLogOut,
  LucideMessageCircle,
  LucideSettings,
  LucideSun,
  LucideMoon,
  LucideMonitor,
  LucideUser,
  LucideChevronDown,
  LucideCheck,
} from '@lucide/angular';

import { UserSummary } from '../../modeles/userModele';
import { ThemePreference, ThemeService } from '../../services/theme-service/theme-service';
import { AlertService } from '../../services/alert-service/alert-service';

@Component({
  imports: [
    LucideLogOut,
    LucideMessageCircle,
    LucideSun,
    LucideMoon,
    LucideMonitor,
    LucideCircleQuestionMark,
    LucideSettings,
    LucideUser,
    LucideChevronDown,
    LucideCheck,
    RouterLink,
  ],
  selector: 'app-account',
  styleUrl: './account.css',
  templateUrl: './account.html',
})
export class Account {
  private router = inject(Router);
  private authService = inject(AuthService);
  private themeService = inject(ThemeService);
  private alertService = inject(AlertService);

  currentUser = input.required<UserSummary | null>();
  close = output<void>();

  // Contrôle l'ouverture des options d'apparence
  showAppearance = signal(false);

  // Préférence actuelle du thème
  themePreference = this.themeService.preference;

  // Afficher ou masquer les options d'apparence
  toggleAppearance(): void {
    this.showAppearance.update((value) => !value);
  }

  // Changer le thème
  setTheme(theme: ThemePreference): void {
    this.themeService.setTheme(theme);
  }

  // Déconnexion
  deconnexion(): void {
    this.alertService
      .confirm(
        'Voulez-vous vous déconnecter ?',
        'Vous devrez vous reconnecter pour accéder à votre compte.',
        'Oui, me déconnecter',
      )
      .then((result) => {
        if (result.isConfirmed) {
          this.authService.logout();
          this.close.emit();
          this.router.navigate(['/login']).then(() => {
            this.alertService.success('Déconnexion réussie !');
          });
        }
      });
  }
}
