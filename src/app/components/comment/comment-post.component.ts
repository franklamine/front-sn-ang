import { Component, inject, input, output, signal } from '@angular/core';
import { Post } from '../../modeles/postModele';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { LucideHeart, LucideMessageCircle, LucideShare2, LucideThumbsUp, LucideUser, LucideX } from '@lucide/angular';
import { RouterLink } from '@angular/router';
import { CommentModele } from '../../modeles/commentModele';
import { FormComment } from '../form-comment/form-comment/form-comment';

@Component({
  imports: [
    LucideX,
    RouterLink,
    LucideUser,
    LucideThumbsUp,
    LucideHeart,
    LucideMessageCircle,
    LucideShare2,
    FormComment,
  ],
  selector: 'app-comment',
  styleUrl: './comment-post.component.css',
  templateUrl: './comment-post.component.html',
})
export class CommentPost {
  post = input.required<Post>();
  comments = input<CommentModele[]>([]);

  // Événement pour fermer la modale
  close = output<void>();

  isLoading = input<boolean>(false);

  // Formatage de la date
  formatDate(date: string): string {
    return formatDistanceToNow(new Date(date), {
      addSuffix: true,
      locale: fr,
    });
  }

  closeModal(): void {
    this.close.emit();
  }
}
