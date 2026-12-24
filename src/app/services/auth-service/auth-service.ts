import { computed, inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import {
  UserLogin,
  UserPasswordReset,
  UserProfile,
  UserRegister,
  UserSummary,
} from '../../modeles/userModele';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../../modeles/authModele';

@Service()
export class AuthService {
  private baseUrl = environment.baseUrl + 'utilisateurs';

  http = inject(HttpClient);

  accessToken = signal<string | null>(localStorage.getItem('accessToken'));
  currentUser = signal<UserSummary | null>(
    JSON.parse(localStorage.getItem('currentUser') || 'null'),
  );

  singnUp(newUser: UserRegister): Observable<string> {
    return this.http
      .post<string>(this.baseUrl + '/inscription', newUser, { responseType: 'text' })
      .pipe(
        tap((res) => {
          localStorage.setItem('pendingActivationEmail', res);
        }),
      );
  }

  activateAccount(code: String): Observable<String> {
    return this.http.post<String>(`${this.baseUrl}/activation`, { code }, { responseType: 'text' });
  }

  resendActivationCode(): Observable<String> {
    const email = localStorage.getItem('pendingActivationEmail');
    if (!email) {
      return throwError(() => new Error('Email introuvable'));
    }
    return this.http.post<String>(
      `${this.baseUrl}/nouveau-code`,
      { email },
      { responseType: 'text' },
    );
  }

  verifyEmailAndSendCode(email: string): Observable<String> {
    return this.http.post<String>(
      `${this.baseUrl}/mot-de-passe-oublier`,
      { email },
      { responseType: 'text' },
    );
  }

  resetPassword(userPasswordReset: UserPasswordReset): Observable<String> {
    return this.http.post<String>(`${this.baseUrl}/nouveau-mot-de-passe`, userPasswordReset, {
      responseType: 'text',
    });
  }

  singnIn(userLogin: UserLogin): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(this.baseUrl + '/connexion', userLogin, { withCredentials: true })
      .pipe(
        tap((res) => {
          this.accessToken.set(res.accessToken);
          this.currentUser.set(res.currentUser);
          localStorage.setItem('currentUser', JSON.stringify(res.currentUser));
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
    this.currentUser.set(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('currentUser');

    this.http
      .post(this.baseUrl + '/deconnexion', {}, { withCredentials: true, responseType: 'text' })
      .subscribe({
        next: () => {
          this.accessToken.set(null);
          this.currentUser.set(null);

          localStorage.removeItem('accessToken');
          localStorage.removeItem('currentUser');
        },
      });
  }

  getUserProfileById(userId: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.baseUrl}/profil/${userId}`);
  }

  getCurrentUser(): Observable<UserSummary> {
    return this.http.get<UserSummary>(`${this.baseUrl}/me`);
  }

  initializeCurrentUser(): Observable<void> {
    if (!this.accessToken()) {
      return of(void 0);
    }

    return this.getCurrentUser().pipe(
      tap((user) => {
        this.currentUser.set(user);
        localStorage.setItem('currentUser', JSON.stringify(user));
      }),
      map(() => void 0),
      catchError(() => {
        this.currentUser.set(null);
        this.accessToken.set(null);

        localStorage.removeItem('currentUser');
        localStorage.removeItem('accessToken');

        return of(void 0);
      }),
    );
  }
}
