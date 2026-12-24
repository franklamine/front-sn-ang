import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { LucideKeyRound, LucideMail, LucideSend } from '@lucide/angular';
import { AuthService } from '../../services/auth-service/auth-service';

@Component({
  imports: [RouterLink, LucideSend, FormsModule, LucideMail, LucideKeyRound],
  selector: 'app-forgot-password',
  styleUrl: './forgot-password.css',
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  authService = inject(AuthService);
  router = inject(Router);

  userEmail: string = '';
  isLoading = false;

  // ENVOYER LE CODE DE RÉINITIALISATION
  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    this.isLoading = true;

    this.authService.verifyEmailAndSendCode(this.userEmail).subscribe({
      next: (response) => {
        this.isLoading = false;
        // this.toastr.success(response, 'Succès', { positionClass: 'toast-top-center' });
       void this.router.navigate(['/reset-password']);
      },

      error: (error) => {
        this.isLoading = false;
        const message = error.error?.message || error.error || "Erreur lors de l'envoi";
        // this.toastr.error(message, 'Erreur', { positionClass: 'toast-top-center' });
      },
    });
  }
}
