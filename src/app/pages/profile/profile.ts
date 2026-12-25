import { Component, computed, inject, signal } from '@angular/core';
import {
  LucideCamera,
  LucideCheck,
  LucideChevronDown,
  LucideEllipsis,
  LucideImage,
  LucideImagePlus,
  LucideMapPin,
  LucideMessageCircle,
  LucidePencil,
  LucidePlus,
  LucideTrash,
  LucideUserRound,
  LucideX,
} from '@lucide/angular';
import { PostForm } from '../../components/post-form/post-form';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { finalize, from, map, of, switchMap } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { PostService } from '../../services/posts-service/post-service';
import { Post } from '../../modeles/postModele';
import { PostCard } from '../../components/post-card/post-card';
import { AuthService } from '../../services/auth-service/auth-service';
import { Spinner } from '../../components/spinner/spinner';
import { NgClass } from '@angular/common';
import { FollowService } from '../../services/follow-service/follow-service';
import { UserProfile } from '../../modeles/userModele';
import { ProfileService } from '../../services/profile-service/profile-service';
import { MediaCompresionService } from '../../services/media-compresion-service/media-compresion-service';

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
    LucideImagePlus,
    LucideX,
    LucideTrash,
    LucideUserRound,
    LucideImage,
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
  private profileService = inject(ProfileService);
  private mediaCompressionService = inject(MediaCompresionService);

  // Récupération de l'ID depuis la route
  // userId = Number(this.route.snapshot.paramMap.get('id'));
  userId = toSignal(this.route.paramMap.pipe(map((params) => Number(params.get('id')) || null)), {
    initialValue: null,
  });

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

  // Validation des images
  private isValidImage(file: File): boolean {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    return allowedTypes.includes(file.type);
  }

  //========== PHOTO DE PROFIL =====================

  isProfilePhotoModalOpen = signal(false);
  selectedProfilePhoto = signal<File | null>(null);
  profilePhotoPreview = signal<string | null>(null);
  isPhotoUploading = signal(false);

  // Ouvrir la modale
  openProfilePhotoModal(): void {
    this.isProfilePhotoModalOpen.set(true);
  }

  // Annuler la modification
  cancelProfilePhoto(): void {
    this.selectedProfilePhoto.set(null);
    this.profilePhotoPreview.set(null);
  }

  // Fermer la modale
  closeProfilePhotoModal(): void {
    if (this.isPhotoUploading()) return;
    this.cancelProfilePhoto();
    this.isProfilePhotoModalOpen.set(false);
  }

  // Sélectionner une photo
  onProfilePhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file || this.isPhotoUploading()) return;

    // Vérifier que le fichier est une image valide
    if (!this.isValidImage(file)) {
      console.error('Format d’image non autorisé.');
      input.value = '';
      return;
    }

    this.selectedProfilePhoto.set(file);

    // Générer un aperçu
    const reader = new FileReader();
    reader.onload = () => {
      this.profilePhotoPreview.set(reader.result as string);
      // if (typeof reader.result === 'string') {
      //   this.profilePhotoPreview.set(reader.result);
      // }
    };

    reader.readAsDataURL(file);
    input.value = '';
  }

  // Enregistrer la photo dans le backend
  saveProfilePhoto(): void {
    const photo = this.selectedProfilePhoto();

    if (!photo || this.isPhotoUploading()) return;

    this.isPhotoUploading.set(true);

    from(this.mediaCompressionService.compressImage(photo, 'profile'))
      .pipe(
        switchMap((compressedPhoto) => this.profileService.updateProfilePhoto(compressedPhoto)),
        finalize(() => this.isPhotoUploading.set(false)),
      )
      .subscribe({
        next: (imageUrl) => {
          this.userProfile.update((profile) =>
            profile ? { ...profile, photoProfil: imageUrl } : null,
          );

          this.cancelProfilePhoto();
          this.isProfilePhotoModalOpen.set(false);
        },

        error: (err) => {
          console.error('Erreur lors de la mise à jour :', err);
        },
      });
  }

  // Supprimer la photo
  deleteProfilePhoto(): void {
    if (this.isPhotoUploading() || !this.userProfile()?.photoProfil) return;
    this.isPhotoUploading.set(true);

    this.profileService
      .deleteProfilePhoto()
      .pipe(finalize(() => this.isPhotoUploading.set(false)))
      .subscribe({
        next: () => {
          this.userProfile.update((profile) =>
            profile ? { ...profile, photoProfil: undefined } : null,
          );

          this.cancelProfilePhoto();
          this.isProfilePhotoModalOpen.set(false);
        },

        error: (err) => {
          console.error('Erreur lors de la suppression :', err);
        },
      });
  }

  // ==============PHOTO DE COUVERTURE=================

  isCoverPhotoModalOpen = signal(false);
  selectedCoverPhoto = signal<File | null>(null);
  coverPhotoPreview = signal<string | null>(null);
  isCoverPhotoUploading = signal(false);

  // Ouvrir la modale
  openCoverPhotoModal(): void {
    this.isCoverPhotoModalOpen.set(true);
  }

  // Annuler la sélection
  cancelCoverPhoto(): void {
    this.selectedCoverPhoto.set(null);
    this.clearCoverPhotoPreview();
  }

  // Nettoyer l'aperçu temporaire
  private clearCoverPhotoPreview(): void {
    const preview = this.coverPhotoPreview();
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    this.coverPhotoPreview.set(null);
  }

  // Fermer la modale
  closeCoverPhotoModal(): void {
    if (this.isCoverPhotoUploading()) return;
    this.cancelCoverPhoto();
    this.isCoverPhotoModalOpen.set(false);
  }

  // Sélectionner une photo
  onCoverPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file || this.isCoverPhotoUploading()) return;

    if (!this.isValidImage(file)) {
      console.error('Format d’image non autorisé.');
      input.value = '';
      return;
    }

    this.clearCoverPhotoPreview();
    this.selectedCoverPhoto.set(file);
    this.coverPhotoPreview.set(URL.createObjectURL(file));
    input.value = '';
  }

  // Enregistrer la photo de couverture
  saveCoverPhoto(): void {
    const photo = this.selectedCoverPhoto();

    if (!photo || this.isCoverPhotoUploading()) return;

    this.isCoverPhotoUploading.set(true);

    from(this.mediaCompressionService.compressImage(photo, 'cover'))
      .pipe(
        switchMap((compressedPhoto) => this.profileService.updateCoverPhoto(compressedPhoto)),
        finalize(() => this.isCoverPhotoUploading.set(false)),
      )
      .subscribe({
        next: (imageUrl) => {
          this.userProfile.update((profile) =>
            profile ? { ...profile, photoCouverture: imageUrl } : null,
          );

          this.cancelCoverPhoto();
          this.isCoverPhotoModalOpen.set(false);
        },

        error: (err) => {
          console.error('Erreur lors de la mise à jour de la couverture :', err);
        },
      });
  }

  // Supprimer la photo de couverture
  deleteCoverPhoto(): void {
    if (this.isCoverPhotoUploading() || !this.userProfile()?.photoCouverture) return;
    this.isCoverPhotoUploading.set(true);

    this.profileService
      .deleteCoverPhoto()
      .pipe(finalize(() => this.isCoverPhotoUploading.set(false)))
      .subscribe({
        next: () => {
          // Supprimer la photo du profil
          this.userProfile.update((profile) =>
            profile ? { ...profile, photoCouverture: undefined } : null,
          );

          this.cancelCoverPhoto();
          this.isCoverPhotoModalOpen.set(false);
        },

        error: (err) => {
          console.error('Erreur lors de la suppression de la photo de couverture :', err);
        },
      });
  }

  // ===========Gestion de la bio==============

  isBioModalOpen = signal(false);
  bioValue = signal('');
  isBioSaving = signal(false);

  // Ouvrir la modale
  openBioModal(): void {
    this.bioValue.set(this.userProfile()?.bio ?? '');
    this.isBioModalOpen.set(true);
  }

  // Fermer la modale
  closeBioModal(): void {
    if (this.isBioSaving()) return;
    this.isBioModalOpen.set(false);
  }

  // Modifier la bio
  onBioChange(value: string): void {
    this.bioValue.set(value);
  }

  // Enregistrer la bio
  saveBio(): void {
    const bio = this.bioValue().trim();

    if (this.isBioSaving()) return;

    this.isBioSaving.set(true);

    this.profileService
      .addOrUpdateBio(bio)
      .pipe(finalize(() => this.isBioSaving.set(false)))
      .subscribe({
        next: () => {
          this.userProfile.update((profile) => (profile ? { ...profile, bio } : null));
          this.isBioModalOpen.set(false);
        },

        error: (err) => {
          console.error('Erreur lors de la mise à jour de la bio :', err);
        },
      });
  }

  deleteBio(): void {
    if (this.isBioSaving()) return;
    this.isBioSaving.set(true);

    this.profileService
      .deleteBio()
      .pipe(finalize(() => this.isBioSaving.set(false)))
      .subscribe({
        next: () => {
          this.userProfile.update((profile) => (profile ? { ...profile, bio: undefined } : null));

          this.bioValue.set('');
          this.isBioModalOpen.set(false);
        },

        error: (err) => {
          console.error('Erreur lors de la suppression de la bio :', err);
        },
      });
  }
}
