import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { User, CreateUserRequest, UpdateUserRequest, UserProfile } from '../models/user.model';
import { Link } from '../models/link.model';
import { API_CONFIG, HTTP_OPTIONS } from '../config/api.config';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);
  private baseUrl = API_CONFIG.BASE_URL;

  // Core User Operations
  getAllUsers(includeInactive = false): Observable<User[]> {
    const params = includeInactive
      ? new HttpParams().set('includeInactive', 'true')
      : new HttpParams();
    return this.http.get<User[]>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.BASE}`, { params });
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.BY_ID(id)}`);
  }

  getUserByUsername(username: string): Observable<User> {
    return this.http.get<User>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.BY_USERNAME(username)}`
    );
  }

  createUser(userData: CreateUserRequest): Observable<User> {
    return this.http.post<User>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.BASE}`,
      userData,
      HTTP_OPTIONS
    );
  }

  updateUser(id: number, userData: UpdateUserRequest): Observable<User> {
    return this.http.put<User>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.BY_ID(id)}`,
      userData,
      HTTP_OPTIONS
    );
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.BY_ID(id)}`);
  }

  toggleUserStatus(id: number): Observable<User> {
    return this.http.put<User>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.STATUS(id)}`,
      {},
      HTTP_OPTIONS
    );
  }

  // User Profile Management
  updateUserBio(id: number, bio: string): Observable<User> {
    return this.http.put<User>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.BIO(id)}`,
      { bio },
      HTTP_OPTIONS
    );
  }

  updateProfileImage(id: number, profileImage: string): Observable<User> {
    return this.http.put<User>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.PROFILE_IMAGE(id)}`,
      { profileImage },
      HTTP_OPTIONS
    );
  }

  checkUsernameAvailability(username: string): Observable<{ available: boolean }> {
    const params = new HttpParams().set('username', username);
    return this.http
      .get<boolean>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.AUTH.CHECK_USERNAME}`, { params })
      .pipe(map((isAvailable: boolean) => ({ available: isAvailable })));
  }

  // User-Specific Link Profiles
  getUserProfile(username: string): Observable<UserProfile> {
    return this.http.get<UserProfile>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.PROFILE(username)}`
    );
  }

  getUserLinks(username: string): Observable<Link[]> {
    return this.http.get<Link[]>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.LINKS(username)}`);
  }

  getUserFeaturedLinks(username: string): Observable<Link[]> {
    return this.http.get<Link[]>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.FEATURED_LINKS(username)}`
    );
  }

  getUserLinksByPlatform(username: string, platform: string): Observable<Link[]> {
    return this.http.get<Link[]>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.PLATFORM_LINKS(username, platform)}`
    );
  }

  getUserLinksCount(username: string): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.LINKS_COUNT(username)}`
    );
  }

  // Discovery & Search
  searchUsers(query: string): Observable<User[]> {
    const params = new HttpParams().set('q', query);
    return this.http.get<User[]>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.SEARCH}`, { params });
  }

  getFeaturedUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.FEATURED}`);
  }

  getPopularUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.POPULAR}`);
  }

  getUsersCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.USERS.COUNT}`);
  }
}
