import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Service()
export class ProfileService {
  private http = inject(HttpClient);

  private baseUrl = environment.baseUrl + 'profile';

  // Ajouter ou modifier la photo de profil
  updateProfilePhoto(photo: File): Observable<string> {
    const formData = new FormData();
    formData.append('photoProfile', photo);
    return this.http.post<string>(`${this.baseUrl}/photo-profile`, formData, {
      responseType: 'text',
    });
  }

  deleteProfilePhoto(): Observable<string> {
    return this.http.delete(`${this.baseUrl}/photo-profile`, { responseType: 'text' });
  }

  updateCoverPhoto(photo: File): Observable<string> {
    const formData = new FormData();
    formData.append('photoCouverture', photo);

    return this.http.post(`${this.baseUrl}/photo-couverture`, formData, { responseType: 'text' });
  }

  deleteCoverPhoto(): Observable<string> {
    return this.http.delete(`${this.baseUrl}/photo-couverture`, { responseType: 'text' });
  }

  addOrUpdateBio(bio: string): Observable<string> {
    return this.http.post(`${this.baseUrl}/update-bio`, bio, {
      headers: { 'Content-Type': 'text/plain' },
      responseType: 'text',
    });
  }

  deleteBio(): Observable<string> {
    return this.http.delete(`${this.baseUrl}/delete-bio`, {
      responseType: 'text',
    });
  }
}
