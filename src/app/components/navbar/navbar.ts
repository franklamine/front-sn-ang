import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideBell,
  LucideGamepad2,
  LucideHouse,
  LucideMenu,
  LucideMessageCircle,
  LucideSearch, LucideUser,
  LucideUsers,
  LucideVideo
} from '@lucide/angular';
import { Account } from '../account/account';
import { AuthService } from '../../services/auth-service/auth-service';

@Component({
  imports: [
    RouterLink,
    LucideHouse,
    LucideUsers,
    LucideVideo,
    LucideGamepad2,
    LucideMenu,
    LucideMessageCircle,
    LucideBell,
    LucideSearch,
    RouterLinkActive,
    Account,
    LucideUser,
  ],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  showAccount = signal(false);
  private authService = inject(AuthService);
  currentUser = computed(() => this.authService.currentUser());

  toggleAccount(): void {
    this.showAccount.update((value) => !value);
  }

  closeAccount(): void {
    this.showAccount.set(false);
  }
}
