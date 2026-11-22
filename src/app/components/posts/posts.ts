import { Component, inject, OnInit, signal } from '@angular/core';
import {
  LucideCircleUser,
  LucideEllipsis,
  LucideFaceSlightlySmiling,
  LucideHeart,
  LucideImage,
  LucideMessageCircle,
  LucideSend,
  LucideShare2,
  LucideThumbsUp,
  LucideVideo,
} from '@lucide/angular';
import { RouterLink } from '@angular/router';
import { PostService } from '../../services/posts-service/post-service';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  imports: [
    LucideSend,
    LucideFaceSlightlySmiling,
    LucideImage,
    LucideVideo,
    LucideShare2,
    LucideMessageCircle,
    LucideHeart,
    LucideThumbsUp,
    LucideEllipsis,
    LucideCircleUser,
    RouterLink,
  ],
  selector: 'app-posts',
  styleUrl: './posts.css',
  templateUrl: './posts.html',
})
export class Posts {
  private postService = inject(PostService);

  posts =toSignal(this.postService.getAllPublications(), {initialValue: []}) ;

  formatDate(date: string): string {
    return formatDistanceToNow(new Date(date), {
      addSuffix: true,
      locale: fr,
    });
  }
}
