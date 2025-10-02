import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, AuthUser } from '../models/auth.model';
import { API_CONFIG, HTTP_OPTIONS } from '../config/api.config';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private baseUrl = API_CONFIG.BASE_URL;

  private currentUserSubject = new BehaviorSubject<AuthUser | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  // Signal for reactive UI updates
  public isAuthenticated = signal(false);
  public currentUser = signal<AuthUser | null>(null);

  constructor() {
    // Check for existing auth token on service initialization
    this.checkExistingAuth();
  }

  private checkExistingAuth(): void {
    if (typeof localStorage === 'undefined') return; // SSR check

    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('auth_user');

    if (token && userData) {
      try {
        const user = JSON.parse(userData) as AuthUser;
        this.setCurrentUser({ ...user, token });
      } catch (error) {
        this.logout();
      }
    }
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(
        `${this.baseUrl}${API_CONFIG.ENDPOINTS.AUTH.LOGIN}`,
        credentials,
        HTTP_OPTIONS
      )
      .pipe(
        tap((response) => {
          this.handleAuthSuccess(response);
        })
      );
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(
        `${this.baseUrl}${API_CONFIG.ENDPOINTS.AUTH.REGISTER}`,
        userData,
        HTTP_OPTIONS
      )
      .pipe(
        tap((response) => {
          this.handleAuthSuccess(response);
        })
      );
  }

  logout(): void {
    // Call logout endpoint
    this.http
      .post(`${this.baseUrl}${API_CONFIG.ENDPOINTS.AUTH.LOGOUT}`, {}, HTTP_OPTIONS)
      .subscribe({
        complete: () => {
          this.clearAuthData();
          this.router.navigate(['/']);
        },
      });
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refresh_token');
    return this.http
      .post<AuthResponse>(
        `${this.baseUrl}${API_CONFIG.ENDPOINTS.AUTH.REFRESH}`,
        { refreshToken },
        HTTP_OPTIONS
      )
      .pipe(
        tap((response) => {
          this.handleAuthSuccess(response);
        })
      );
  }

  private handleAuthSuccess(response: AuthResponse): void {
    const authUser: AuthUser = {
      id: response.user.id,
      username: response.user.username,
      displayName: response.user.displayName,
      email: response.user.email,
      token: response.token,
    };

    this.setCurrentUser(authUser);
    this.storeAuthData(response.token, authUser);
  }

  private setCurrentUser(user: AuthUser): void {
    this.currentUserSubject.next(user);
    this.currentUser.set(user);
    this.isAuthenticated.set(true);
  }

  private storeAuthData(token: string, user: AuthUser): void {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
  }

  private clearAuthData(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('refresh_token');

    this.currentUserSubject.next(null);
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token && !this.isTokenExpired(token);
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Math.floor(new Date().getTime() / 1000);
      return payload.exp < now;
    } catch {
      return true;
    }
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUser();
  }

  getCurrentUsername(): string | null {
    const user = this.getCurrentUser();
    return user ? user.username : null;
  }
}
