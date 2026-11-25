import { Component, inject } from '@angular/core';
import {
  LucideCamera,
  LucideChevronDown,
  LucideEllipsis,
  LucideMapPin,
  LucidePencil,
  LucidePlus,
} from '@lucide/angular';
import { PostForm } from '../../components/post-form/post-form';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { map, of, switchMap } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { PostService } from '../../services/posts-service/post-service';
import { Post } from '../../modeles/postModele';
import { PostCard } from '../../components/post-card/post-card';
import { AuthService } from '../../services/auth-service/auth-service';
import { Spinner } from '../../components/spinner/spinner';

@Component({
  imports: [
    LucideCamera,
    LucidePlus,
    LucidePencil,
    LucideChevronDown,
    LucideEllipsis,
    LucideMapPin,
    PostForm,
    PostCard,
    Spinner,
  ],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile {
  private route = inject(ActivatedRoute);
  private postService = inject(PostService);
  private authService = inject(AuthService);

  // Récupération de l'ID depuis la route
  // userId = Number(this.route.snapshot.paramMap.get('id'));
  userId = toSignal(this.route.paramMap.pipe(map((params) => Number(params.get('id')) || null)), {
    initialValue: null,
  });

  // Profil de l'utilisateur
  userProfile = toSignal(
    toObservable(this.userId).pipe(
      switchMap((id) => (id ? this.authService.getUserProfileById(id) : of(null))),
    ),
    { initialValue: null },
  );

  // Publications de l'utilisateur
  posts = toSignal(
    toObservable(this.userId).pipe(
      switchMap((id) => (id ? this.postService.getAllPostsByUserId(id) : of([]))),
    ),
    { initialValue: [] as Post[] },
  );
}
