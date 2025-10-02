import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

// Angular Material imports
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { LinkService } from '../../../core/services/link.service';
import { AuthUser } from '../../../core/models/auth.model';
import { UserProfile } from '../../../core/models/user.model';
import { Link, CreateLinkRequest, UpdateLinkRequest } from '../../../core/models/link.model';

interface LinkFormData {
  title: string;
  url: string;
  description: string;
  platform: string;
  isFeatured: boolean;
}

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  animations: [
    trigger('slideInUp', [
      transition(':enter', [
        style({ transform: 'translateY(30px)', opacity: 0 }),
        animate('{{delay}} 300ms ease-out', style({ transform: 'translateY(0)', opacity: 1 })),
      ]),
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-in', style({ opacity: 1 })),
      ]),
    ]),
    trigger('slideInRight', [
      transition(':enter', [
        style({ transform: 'translateX(30px)', opacity: 0 }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 })),
      ]),
    ]),
    trigger('staggerIn', [
      transition('* => *', [
        query(
          ':enter',
          [
            style({ transform: 'translateY(30px)', opacity: 0 }),
            stagger(
              100,
              animate('300ms ease-out', style({ transform: 'translateY(0)', opacity: 1 }))
            ),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ],
})
export class Dashboard implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private linkService = inject(LinkService);

  // Reactive signals
  currentUser = signal<AuthUser | null>(null);
  userProfile = signal<UserProfile | null>(null);
  userLinks = signal<Link[]>([]);
  filteredLinks = signal<Link[]>([]);

  // State
  isLoading = false;
  isSaving = false;
  searchQuery = '';
  platformFilter = '';

  // Modal state
  showAddLinkModal = false;
  showEditLinkModal = false;
  editingLinkId: number | null = null;

  // Form data
  linkData: LinkFormData = {
    title: '',
    url: '',
    description: '',
    platform: '',
    isFeatured: false,
  };

  ngOnInit() {
    // Check authentication
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    this.currentUser.set(user);
    this.loadUserProfile();

    // Subscribe to auth changes
    this.authService.currentUser$.subscribe((authUser) => {
      if (!authUser) {
        this.router.navigate(['/login']);
      } else {
        this.currentUser.set(authUser);
      }
    });
  }

  private loadUserProfile() {
    const user = this.currentUser();
    if (!user) return;

    this.isLoading = true;

    this.userService.getUserProfile(user.username).subscribe({
      next: (profile) => {
        this.userProfile.set(profile);
        this.userLinks.set(profile.links || []);
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load user profile:', error);
        this.isLoading = false;
      },
    });
  }

  onSearchChange() {
    this.applyFilters();
  }

  onFilterChange() {
    this.applyFilters();
  }

  private applyFilters() {
    let filtered = [...this.userLinks()];

    // Apply search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (link) =>
          link.title.toLowerCase().includes(query) ||
          link.description?.toLowerCase().includes(query) ||
          link.url.toLowerCase().includes(query)
      );
    }

    // Apply platform filter
    if (this.platformFilter) {
      filtered = filtered.filter((link) => link.platform === this.platformFilter);
    }

    this.filteredLinks.set(filtered);
  }

  trackByLinkId(index: number, link: Link): number {
    return link.id;
  }

  toggleFeatured(link: Link) {
    this.linkService.toggleFeaturedStatus(link.id).subscribe({
      next: (updatedLink) => {
        // Update the link in the local state
        const links = this.userLinks();
        const index = links.findIndex((l) => l.id === link.id);
        if (index !== -1) {
          links[index] = updatedLink;
          this.userLinks.set([...links]);
          this.applyFilters();
        }
      },
      error: (error) => {
        console.error('Failed to toggle featured status:', error);
      },
    });
  }

  editLink(link: Link) {
    this.linkData = {
      title: link.title,
      url: link.url,
      description: link.description || '',
      platform: link.platform || '',
      isFeatured: link.isFeatured,
    };
    this.editingLinkId = link.id;
    this.showEditLinkModal = true;
  }

  deleteLink(linkId: number) {
    if (!confirm('Are you sure you want to delete this link?')) {
      return;
    }

    this.linkService.deleteLink(linkId).subscribe({
      next: () => {
        // Remove from local state
        const links = this.userLinks().filter((l) => l.id !== linkId);
        this.userLinks.set(links);
        this.applyFilters();

        // Update profile count
        const profile = this.userProfile();
        if (profile) {
          profile.linkCount = links.length;
          this.userProfile.set({ ...profile });
        }
      },
      error: (error) => {
        console.error('Failed to delete link:', error);
        alert('Failed to delete link. Please try again.');
      },
    });
  }

  toggleLinkStatus(link: Link) {
    const updatedData: UpdateLinkRequest = {
      isActive: !link.isActive,
    };

    this.linkService.updateLink(link.id, updatedData).subscribe({
      next: (updatedLink) => {
        // Update local state
        const links = this.userLinks();
        const index = links.findIndex((l) => l.id === link.id);
        if (index !== -1) {
          links[index] = updatedLink;
          this.userLinks.set([...links]);
          this.applyFilters();
        }
      },
      error: (error) => {
        console.error('Failed to update link status:', error);
      },
    });
  }

  saveLinkData() {
    if (this.isSaving) return;

    this.isSaving = true;

    if (this.showEditLinkModal && this.editingLinkId) {
      // Update existing link
      const updateData: UpdateLinkRequest = {
        title: this.linkData.title,
        url: this.linkData.url,
        description: this.linkData.description,
        platform: this.linkData.platform,
        isFeatured: this.linkData.isFeatured,
      };

      this.linkService.updateLink(this.editingLinkId, updateData).subscribe({
        next: (updatedLink) => {
          // Update local state
          const links = this.userLinks();
          const index = links.findIndex((l) => l.id === this.editingLinkId);
          if (index !== -1) {
            links[index] = updatedLink;
            this.userLinks.set([...links]);
            this.applyFilters();
          }
          this.closeModal();
          this.isSaving = false;
        },
        error: (error) => {
          console.error('Failed to update link:', error);
          alert('Failed to update link. Please try again.');
          this.isSaving = false;
        },
      });
    } else {
      // Create new link
      const createData: CreateLinkRequest = {
        title: this.linkData.title,
        url: this.linkData.url,
        description: this.linkData.description,
        platform: this.linkData.platform,
        isFeatured: this.linkData.isFeatured,
      };

      this.linkService.createLink(createData).subscribe({
        next: (newLink) => {
          // Add to local state
          const links = [...this.userLinks(), newLink];
          this.userLinks.set(links);
          this.applyFilters();

          // Update profile count
          const profile = this.userProfile();
          if (profile) {
            profile.linkCount = links.length;
            this.userProfile.set({ ...profile });
          }

          this.closeModal();
          this.isSaving = false;
        },
        error: (error) => {
          console.error('Failed to create link:', error);
          alert('Failed to create link. Please try again.');
          this.isSaving = false;
        },
      });
    }
  }

  openLinkDialog() {
    this.resetForm();
    this.showAddLinkModal = true;
  }

  closeModal(event?: Event) {
    if (event && (event.target as HTMLElement).classList.contains('modal-content')) {
      return;
    }

    this.showAddLinkModal = false;
    this.showEditLinkModal = false;
    this.editingLinkId = null;
    this.resetForm();
  }

  private resetForm() {
    this.linkData = {
      title: '',
      url: '',
      description: '',
      platform: '',
      isFeatured: false,
    };
  }

  getTotalClicks(): number {
    return this.userLinks().reduce((total, link) => total + (link.clickCount || 0), 0);
  }

  getFeaturedCount(): number {
    return this.userLinks().filter((link) => link.isFeatured).length;
  }

  viewPublicProfile() {
    const user = this.currentUser();
    if (user) {
      // Open public profile in new tab
      window.open(`/profile/${user.username}`, '_blank');
    }
  }

  logout() {
    this.authService.logout();
  }
}
