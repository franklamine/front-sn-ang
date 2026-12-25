import { Service } from '@angular/core';
import imageCompression from 'browser-image-compression';

export type ImagePreset = 'profile' | 'cover' | 'post';

@Service()
export class MediaCompresionService {
  async compressImage(file: File, preset: ImagePreset): Promise<File> {
    // Formats pris en charge pour la compression navigateur
    const supportedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp'];

    // Ne pas transformer les formats non pris en charge
    if (!supportedTypes.includes(file.type)) {
      console.warn('Format non compressé :', file.type);
      return file;
    }

    // Paramètres selon le type d'image
    const presets = {
      profile: {
        maxSizeMB: 1,
        maxWidthOrHeight: 1200,
      },

      cover: {
        maxSizeMB: 1.5,
        maxWidthOrHeight: 1920,
      },

      post: {
        maxSizeMB: 2,
        maxWidthOrHeight: 1920,
      },
    };

    const options = {
      ...presets[preset],
      useWebWorker: false,
      initialQuality: 0.8,
      fileType: file.type,
    };

    console.log('Taille originale :', (file.size / 1024 / 1024).toFixed(2), 'Mo');

    const compressedFile = await imageCompression(file, options);

    // Ne pas remplacer l'original par un fichier plus lourd
    const result = compressedFile.size < file.size ? compressedFile : file;

    console.log('Taille finale :', (result.size / 1024 / 1024).toFixed(2), 'Mo');

    return result;
  }
}
