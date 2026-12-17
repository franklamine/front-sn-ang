import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Service()
export class FollowService {
  private http = inject(HttpClient);

  private baseUrl = environment.baseUrl + 'utilisateurs';

  followUser(userId: number): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/${userId}/follow`, {});
  }

  unfollowUser(userId: number): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/${userId}/unfollow`, {});
  }
}
