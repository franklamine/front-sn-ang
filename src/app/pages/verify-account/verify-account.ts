import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { LucideShieldCheck } from '@lucide/angular';
import { AuthService } from '../../services/auth-service/auth-service';

@Component({
  imports: [LucideShieldCheck, FormsModule, RouterLink],
  selector: 'app-verify-account',
  styleUrl: './verify-account.css',
  templateUrl: './verify-account.html',
})
export class VerifyAccount {
  private authService = inject(AuthService);
  private router = inject(Router);

  codeActivation: string = '';

  //activer le compte
  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.authService.activateAccount(this.codeActivation).subscribe({
      next: (response) => {
        // this.toastr.success(response, 'Succès', { positionClass: 'toast-top-center' });
        localStorage.removeItem('pendingActivationEmail');
        void this.router.navigate(['/login']);
      },

      error: (error) => {
        const message = error.error?.message || error.error || 'Code invalide ou expiré.';
        // this.toastr.error(message, 'Erreur', { positionClass: 'toast-top-center' });
        form.resetForm();
      },
    });
  }

  // demander un nouveau code
  demanderNouveauCode(): void {
    this.authService.resendActivationCode().subscribe({
      next: () => {
        // this.toastr.success('Un nouveau code a été envoyé à votre email.', 'Succès', { positionClass: 'toast-top-center', });
        console.log('New activation code success send');
      },
      error: (error) => {
        const message = error.error?.message || error.error || 'Erreur lors de l’envoi du code.';
        // this.toastr.error(message, 'Erreur', { positionClass: 'toast-top-center' });
        console.log(message, 'Erreur', { positionClass: 'toast-top-center' });
      },
    });
  }
}
