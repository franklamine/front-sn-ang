import { Component, effect, inject, input, output, signal } from '@angular/core';
import {
  LucideEllipsis,
  LucideHeart,
  LucideMessageCircle,
  LucideShare2,
  LucideThumbsUp,
  LucideUser,
} from '@lucide/angular';
import { Post } from '../../modeles/postModele';
import { RouterLink } from '@angular/router';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { PostService } from '../../services/posts-service/post-service';
import { CommentPost } from '../comment/comment-post.component';
import { CommentService } from '../../services/comment-service/comment-service';
import { CommentModele } from '../../modeles/commentModele';

@Component({
  imports: [
    LucideShare2,
    LucideMessageCircle,
    LucideHeart,
    LucideThumbsUp,
    LucideEllipsis,
    LucideUser,
    RouterLink,
    CommentPost,
  ],
  selector: 'app-post-card',
  styleUrl: './post-card.css',
  templateUrl: './post-card.html',
})
export class PostCard {
  post = input.required<Post>();
  private postService = inject(PostService);
  private commentService = inject(CommentService);

  comments = signal<CommentModele[]>([]);
  commentCount = signal(0);
  isCommentLoading = signal(false);
  commentsVisible = signal(false);

  constructor() {
    effect(() => {
      this.commentCount.set(this.post().commentCount);
    });
  }

  // Événement pour mettre à jour la publication dans le parent
  postUpdated = output<{ id: number; likeCount: number; likedByConnectedUser: boolean }>();

  // Formatage de la date
  formatDate(date: string): string {
    return formatDistanceToNow(new Date(date), {
      addSuffix: true,
      locale: fr,
    });
  }

  // LIKE / UNLIKE
  toggleLike(): void {
    const currentPost = this.post();

    this.postService.likePost(currentPost.id).subscribe({
      next: (res) => {
        this.postUpdated.emit({
          id: currentPost.id,
          likeCount: res,
          likedByConnectedUser: !currentPost.likedByConnectedUser,
        });
      },

      error: (error) => {
        console.error('Erreur lors du like :', error);
      },
    });
  }

  // Vérifier si la publication est likée
  isLiked(): boolean {
    return this.post().likedByConnectedUser;
  }

  // OUVRIR LES COMMENTAIRES ET LES CHARGER
  loadComments(): void {

    // Éviter les clics multiples pendant le chargement
    if (this.isCommentLoading()) return;

    this.commentsVisible.set(true);
    this.isCommentLoading.set(true);

    this.commentService.getCommentsByPostId(this.post().id).subscribe({

      next: (comments) => {
        this.comments.set(comments);
        this.isCommentLoading.set(false);
      },

      error: (error) => {
        console.error('Erreur lors du chargement des commentaires', error);
        this.isCommentLoading.set(false);
      },

    });

  }

  // FERMER LES COMMENTAIRES
  closeComments(): void {
    this.commentsVisible.set(false);
  }

  onCommentAdded(comment: CommentModele): void {
    this.comments.update(comments => [...comments, comment]);
    this.commentCount.update(count => count + 1);
  }
}
