import { inject, Injectable, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Post } from '../../modeles/postModele';
import { environment } from '../../../environments/environment';

// @Injectable({
//   providedIn: 'root',
// })
@Service()
export class PostService {
  protected baseUrl = environment.baseUrl + 'publications';

  private http = inject(HttpClient);

  // Récupérer toutes les publications
  getAllPublications(): Observable<Post[]> {
    return this.http.get<Post[]>(this.baseUrl);
  }

  // Récupérer les publications d'un utilisateur
  getAllPublicationsByUserId(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/utilisateur/${userId}`);
  }

  // Créer une publication
  creerPublication(formData: FormData): Observable<string> {
    return this.http.post(this.baseUrl + '/publier', formData, {
      responseType: 'text',
    });
  }
}
