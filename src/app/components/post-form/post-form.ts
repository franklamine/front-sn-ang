import { Component, computed, inject, output, signal } from '@angular/core';
import {
  LucideFaceSlightlySmiling,
  LucideImage,
  LucideSend,
  LucideUser,
  LucideVideo,
} from '@lucide/angular';
import { AuthService } from '../../services/auth-service/auth-service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PostService } from '../../services/posts-service/post-service';
import { Post } from '../../modeles/postModele';
import { MediaCompresionService } from '../../services/media-compresion-service/media-compresion-service';

@Component({
  imports: [
    LucideFaceSlightlySmiling,
    LucideImage,
    LucideVideo,
    LucideSend,
    LucideUser,
    ReactiveFormsModule,
  ],
  selector: 'app-post-form',
  styleUrl: './post-form.css',
  templateUrl: './post-form.html',
})
export class PostForm {
  private authService = inject(AuthService);
  private mediaCompressionService = inject(MediaCompresionService);

  currentUser = computed(() => this.authService.currentUser());

  private fb = inject(FormBuilder);
  private postService = inject(PostService);

  postCreated = output<Post>();

  // Formulaire
  public postForm = this.fb.group({
    message: ['', [Validators.required, Validators.pattern(/\S/)]],
  });

  get messageControl() {
    return this.postForm.controls.message;
  }

  // Fichiers sélectionnés
  photo = signal<File | null>(null);
  video = signal<File | null>(null);

  // État de chargement
  isLoading = signal(false);

  // Sélectionner une photo
  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.photo.set(file);
    }
  }

  // Sélectionner une vidéo
  onVideoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.video.set(file);
    }
  }

  // Créer une publication
  async creerPublication(): Promise<void> {
    if (this.postForm.invalid) {
      this.postForm.markAllAsTouched();
      return;
    }

    if (this.isLoading()) return;

    this.isLoading.set(true);

    try {
      const formData = new FormData();

      formData.append('message', this.postForm.controls.message.value!.trim());

      // Compression de la photo avant l'envoi
      const photoSelectionnee = this.photo();

      if (photoSelectionnee) {
        const photoCompressee = await this.mediaCompressionService.compressImage(
          photoSelectionnee,
          'post',
        );

        formData.append('photo', photoCompressee);
      }

      // Les vidéos ne sont pas compressées par ce service
      const videoSelectionnee = this.video();

      if (videoSelectionnee) {
        formData.append('video', videoSelectionnee);
      }

      // Envoi de la publication
      this.postService.createPost(formData).subscribe({
        next: (post) => {
          this.postForm.reset();
          this.photo.set(null);
          this.video.set(null);

          this.postCreated.emit(post);
        },

        error: (error) => {
          console.error('Erreur lors de la création de la publication :', error);

          this.isLoading.set(false);
        },

        complete: () => {
          this.isLoading.set(false);
        },
      });
    } catch (error) {
      console.error('Erreur lors de la compression de la photo :', error);

      this.isLoading.set(false);
    }
  }
}
