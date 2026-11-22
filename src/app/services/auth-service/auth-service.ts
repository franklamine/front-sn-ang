import { computed, inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { UserLogin, UserRegister } from '../../modeles/userModele';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../../modeles/authModele';

@Service()
export class AuthService {
  private baseUrl = environment.baseUrl + 'utilisateurs';

  http = inject(HttpClient);

  accessToken = signal<string | null>(localStorage.getItem('accessToken'));

  singnUp(newUser: UserRegister): Observable<string> {
    return this.http.post<string>(this.baseUrl + '/inscription', newUser, { responseType: 'text' });
  }

  singnIn(userLogin: UserLogin): Observable<any> {
    return this.http.post<any>(this.baseUrl + '/connexion', userLogin).pipe(
      tap((res) => {
        this.accessToken.set(res.accessToken);
        localStorage.setItem('accessToken', res.accessToken);
      }),
    );
  }

  isAuthenticated = computed(() => !!this.accessToken());

  refreshAccessToken() {
    return this.http
      .post<AuthResponse>(this.baseUrl + '/refresh-token', {}, { withCredentials: true })
      .pipe(
        tap((res) => {
          this.accessToken.set(res.accessToken);
          localStorage.setItem('accessToken', res.accessToken);
        }),
      );
  }

  logout(): void {
    this.accessToken.set(null);
    localStorage.removeItem('accessToken');
  }
}
