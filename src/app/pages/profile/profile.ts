import { Component, computed, inject, signal } from '@angular/core';
import {
  LucideCamera,
  LucideCheck,
  LucideChevronDown,
  LucideEllipsis,
  LucideMapPin,
  LucideMessageCircle,
  LucidePencil,
  LucidePlus,
} from '@lucide/angular';
import { PostForm } from '../../components/post-form/post-form';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { finalize, map, of, switchMap } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { PostService } from '../../services/posts-service/post-service';
import { Post } from '../../modeles/postModele';
import { PostCard } from '../../components/post-card/post-card';
import { AuthService } from '../../services/auth-service/auth-service';
import { Spinner } from '../../components/spinner/spinner';
import { NgClass } from '@angular/common';
import { FollowService } from '../../services/follow-service/follow-service';
import { UserProfile } from '../../modeles/userModele';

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
    LucideCheck,
    LucideMessageCircle,
    NgClass,
  ],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile {
  private route = inject(ActivatedRoute);
  private postService = inject(PostService);
  private authService = inject(AuthService);
  private followService = inject(FollowService);

  // Récupération de l'ID depuis la route
  // userId = Number(this.route.snapshot.paramMap.get('id'));
  userId = toSignal(this.route.paramMap.pipe(map((params) => Number(params.get('id')) || null)), {
    initialValue: null,
  });

  // // Profil de l'utilisateur immuable
  // userProfile = toSignal(
  //   toObservable(this.userId).pipe(
  //     switchMap((id) => (id ? this.authService.getUserProfileById(id) : of(null))),
  //   ),
  //   { initialValue: null },
  // );

  userProfile = signal<UserProfile | null>(null);
  posts = signal<Post[]>([]);

  constructor() {
    // Récupération du profil
    toObservable(this.userId)
      .pipe(switchMap((id) => (id ? this.authService.getUserProfileById(id) : of(null))))
      .subscribe((profile) => {
        this.userProfile.set(profile);
      });

    // Récupération des publications
    toObservable(this.userId)
      .pipe(switchMap((id) => (id ? this.postService.getAllPostsByUserId(id) : of([]))))
      .subscribe((posts) => {
        this.posts.set(posts);
      });
  }

  // Vérifier si le profil appartient à l'utilisateur connecté
  isOwnProfile = computed(() => this.userProfile()?.isProfileOwner);

  // Vérifier si l'utilisateur connecté suit ce profil
  isFollowing = computed(() => this.userProfile()?.isFollowedByConnectedUser);

  // Empêcher les clics multiples
  isFollowLoading = signal(false);

  toggleFollow(): void {
    const profile = this.userProfile();

    if (!profile || profile.isProfileOwner || this.isFollowLoading()) {
      return;
    }

    this.isFollowLoading.set(true);

    // Déterminer la requête à effectuer
    const request$ = profile.isFollowedByConnectedUser
      ? this.followService.unfollowUser(profile.id)
      : this.followService.followUser(profile.id);

    request$.pipe(finalize(() => this.isFollowLoading.set(false))).subscribe({
      next: () => {
        this.userProfile.update((currentProfile) => {
          if (!currentProfile) return null;

          return {
            ...currentProfile,

            // Actualiser le statut du suivi
            isFollowedByConnectedUser: !profile.isFollowedByConnectedUser,

            // Actualiser le nombre de followers du profil consulté
            followerCount:
              currentProfile.followerCount + (profile.isFollowedByConnectedUser ? -1 : 1),
          };
        });
      },

      error: (err) => {
        console.error('Erreur lors du suivi :', err);
      },
    });
  }

  // Mise à jour d'une publication après un like
  onUpdatePost(updated: { id: number; likeCount: number; likedByConnectedUser: boolean }): void {
    this.posts.update((posts) =>
      posts.map((post) =>
        post.id === updated.id
          ? {
              ...post,
              likeCount: updated.likeCount,
              likedByConnectedUser: updated.likedByConnectedUser,
            }
          : post,
      ),
    );
  }
}
