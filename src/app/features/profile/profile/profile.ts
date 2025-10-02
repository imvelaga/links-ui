import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../core/services/user.service';
import { LinkService } from '../../../core/services/link.service';
import { UserProfile } from '../../../core/models/user.model';
import { Link } from '../../../core/models/link.model';

@Component({
  selector: 'app-profile',
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private route = inject(ActivatedRoute);
  private userService = inject(UserService);
  private linkService = inject(LinkService);

  userProfile = signal<UserProfile | null>(null);
  publicLinks = signal<Link[]>([]);
  isLoading = true;
  hasError = false;

  ngOnInit() {
    this.route.params.subscribe((params) => {
      const username = params['username'];
      if (username) {
        this.loadUserProfile(username);
      }
    });
  }

  private loadUserProfile(username: string) {
    this.isLoading = true;
    this.hasError = false;

    this.userService.getUserProfile(username).subscribe({
      next: (profile) => {
        this.userProfile.set(profile);
        // Only show active links to the public
        const activeLinks = profile.links.filter((link) => link.isActive);
        // Sort by display order, then by featured status
        activeLinks.sort((a, b) => {
          if (a.isFeatured && !b.isFeatured) return -1;
          if (!a.isFeatured && b.isFeatured) return 1;
          return a.displayOrder - b.displayOrder;
        });
        this.publicLinks.set(activeLinks);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load user profile:', error);
        this.hasError = true;
        this.isLoading = false;
      },
    });
  }

  trackByLinkId(index: number, link: Link): number {
    return link.id;
  }

  trackLinkClick(linkId: number) {
    // Track the click analytics
    this.linkService.trackLinkClick(linkId).subscribe({
      next: (result) => {
        console.log('Link click tracked:', result);
      },
      error: (error) => {
        console.error('Failed to track link click:', error);
      },
    });
  }
}
