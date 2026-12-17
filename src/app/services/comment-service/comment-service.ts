import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { CommentModele } from '../../modeles/commentModele';

@Service()
export class CommentService {
  private http = inject(HttpClient);

  private baseUrl = environment.baseUrl + 'comment';

  // Récupérer les commentaires d'une publication
  getCommentsByPostId(postId: number): Observable<CommentModele[]> {
    return this.http.get<CommentModele[]>(
      `${this.baseUrl}/publication/${postId}`
    );
  }

  addComment(message: string, postId: number): Observable<CommentModele> {
    return this.http.post<CommentModele>(`${this.baseUrl}/add`, {
      message,
      PublicationId: postId,
    });
  }
}
