import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideLock, LucideLockKeyhole, LucideShieldCheck } from '@lucide/angular';
import { FormsModule, NgForm } from '@angular/forms';
import { UserPasswordReset } from '../../modeles/userModele';
import { AuthService } from '../../services/auth-service/auth-service';

@Component({
  imports: [RouterLink, LucideLockKeyhole, FormsModule, LucideShieldCheck, LucideLock],
  selector: 'app-reset-password',
  styleUrl: './reset-password.css',
  templateUrl: './reset-password.html',
})
export class ResetPassword {
  authService = inject(AuthService);
  router = inject(Router);

  utilisateur: UserPasswordReset = {
    nouveauMotDePasse: '',
    confirmationMotDePasse: '',
    code: '',
  };

  // RÉINITIALISATION DU MOT DE PASSE
  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    // Vérification de la correspondance des mots de passe
    if (this.utilisateur.nouveauMotDePasse !== this.utilisateur.confirmationMotDePasse) {
      // this.toastr.error('Les mots de passe ne correspondent pas.', 'Erreur', { positionClass: 'toast-top-center', });
      return;
    }

    this.authService.resetPassword(this.utilisateur).subscribe({
      next: (response) => {
        // this.toastr.success(response, 'Succès', { positionClass: 'toast-top-center' });
        this.router.navigate(['/login']);
      },

      error: (error) => {
        const message = error.error?.message || error.error || 'Échec de la réinitialisation.';
        // this.toastr.error(message, 'Erreur', { positionClass: 'toast-top-center' });
        form.resetForm(this.utilisateur);
      },
    });
  }
}
