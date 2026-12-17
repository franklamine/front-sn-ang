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
  getAllPosts(): Observable<Post[]> {
    return this.http.get<Post[]>(this.baseUrl);
  }

  // Récupérer les publications d'un utilisateur
  getAllPostsByUserId(userId: number): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.baseUrl}/utilisateur/${userId}`);
  }

  // Créer une publication
  createPost(formData: FormData): Observable<Post> {
    return this.http.post<Post>(this.baseUrl + '/publier', formData);
  }

  // Liker ou unliker une publication
  likePost(postId: number): Observable<number> {
    return this.http.post<number>(
      `${environment.baseUrl}likeposts/post/${postId}`,
      {}
    );
  }
}
