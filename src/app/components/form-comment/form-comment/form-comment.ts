import { Component, inject, input, output, signal } from '@angular/core';
import { CommentService } from '../../../services/comment-service/comment-service';
import { AuthService } from '../../../services/auth-service/auth-service';
import { CommentModele } from '../../../modeles/commentModele';
import { FormsModule } from '@angular/forms';
import { LucideSend, LucideUser } from '@lucide/angular';

@Component({
  imports: [FormsModule, LucideSend, LucideUser],
  selector: 'app-form-comment',
  styleUrl: './form-comment.css',
  templateUrl: './form-comment.html',
})
export class FormComment {
  private commentService = inject(CommentService);
  private authService = inject(AuthService);

  // ID de la publication
  postId = input.required<number>();

  // Événement pour transmettre le nouveau commentaire
  commentAdded = output<CommentModele>();

  // Utilisateur connecté
  currentUser = this.authService.currentUser;

  // Message saisi
  message = signal('');

  // État d'envoi
  isSubmitting = signal(false);

  submitComment(): void {
    const message = this.message().trim();

    if (!message || this.isSubmitting()) return;

    this.isSubmitting.set(true);

    this.commentService.addComment(message, this.postId()).subscribe({
      next: (comment) => {
        this.commentAdded.emit(comment);
        this.message.set('');
        this.isSubmitting.set(false);
      },

      error: (error) => {
        console.error("Erreur lors de l'ajout du commentaire", error);
        this.isSubmitting.set(false);
      },
    });
  }
}
