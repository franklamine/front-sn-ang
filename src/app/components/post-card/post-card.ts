import { Component, input } from '@angular/core';
import {
  LucideEllipsis,
  LucideHeart,
  LucideMessageCircle,
  LucideShare2,
  LucideThumbsUp,
  LucideUser
} from '@lucide/angular';
import { Post } from '../../modeles/postModele';
import { RouterLink } from '@angular/router';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

@Component({
  imports: [
    LucideShare2,
    LucideMessageCircle,
    LucideHeart,
    LucideThumbsUp,
    LucideEllipsis,
    LucideUser,
    RouterLink,
  ],
  selector: 'app-post-card',
  styleUrl: './post-card.css',
  templateUrl: './post-card.html',
})
export class PostCard {
  post = input.required<Post>();

  formatDate(date: string): string {
    return formatDistanceToNow(new Date(date), {
      addSuffix: true,
      locale: fr,
    });
  }
}
