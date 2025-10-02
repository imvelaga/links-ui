import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Link,
  CreateLinkRequest,
  UpdateLinkRequest,
  ReorderLinksRequest,
} from '../models/link.model';
import { API_CONFIG, HTTP_OPTIONS } from '../config/api.config';

@Injectable({
  providedIn: 'root',
})
export class LinkService {
  private http = inject(HttpClient);
  private baseUrl = API_CONFIG.BASE_URL;

  // Core Link Operations
  getAllLinks(includeInactive = false): Observable<Link[]> {
    const params = includeInactive
      ? new HttpParams().set('includeInactive', 'true')
      : new HttpParams();
    return this.http.get<Link[]>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.BASE}`, { params });
  }

  getLinkById(id: number): Observable<Link> {
    return this.http.get<Link>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.BY_ID(id)}`);
  }

  createLink(linkData: CreateLinkRequest): Observable<Link> {
    return this.http.post<Link>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.BASE}`,
      linkData,
      HTTP_OPTIONS
    );
  }

  updateLink(id: number, linkData: UpdateLinkRequest): Observable<Link> {
    return this.http.put<Link>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.BY_ID(id)}`,
      linkData,
      HTTP_OPTIONS
    );
  }

  deleteLink(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.BY_ID(id)}`);
  }

  permanentDeleteLink(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.PERMANENT_DELETE(id)}`
    );
  }

  // Link Search & Filtering
  searchLinksByTitle(query: string): Observable<Link[]> {
    const params = new HttpParams().set('query', query);
    return this.http.get<Link[]>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.SEARCH_TITLE}`, {
      params,
    });
  }

  searchLinksByDescription(query: string): Observable<Link[]> {
    const params = new HttpParams().set('query', query);
    return this.http.get<Link[]>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.SEARCH_DESCRIPTION}`,
      { params }
    );
  }

  getLinksByPlatform(platform: string): Observable<Link[]> {
    return this.http.get<Link[]>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.BY_PLATFORM(platform)}`
    );
  }

  getFeaturedLinks(): Observable<Link[]> {
    return this.http.get<Link[]>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.FEATURED}`);
  }

  getProfileLinks(): Observable<Link[]> {
    return this.http.get<Link[]>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.PROFILE}`);
  }

  // Link Analytics & Management
  getLinksCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.COUNT}`);
  }

  trackLinkClick(id: number): Observable<{ clickCount: number }> {
    return this.http.post<{ clickCount: number }>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.CLICK(id)}`,
      {},
      HTTP_OPTIONS
    );
  }

  toggleFeaturedStatus(id: number): Observable<Link> {
    return this.http.put<Link>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.TOGGLE_FEATURED(id)}`,
      {},
      HTTP_OPTIONS
    );
  }

  reorderLinks(reorderData: ReorderLinksRequest): Observable<Link[]> {
    return this.http.put<Link[]>(
      `${this.baseUrl}${API_CONFIG.ENDPOINTS.LINKS.REORDER}`,
      reorderData,
      HTTP_OPTIONS
    );
  }
}
