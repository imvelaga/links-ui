export interface Link {
  id: number;
  userId: number;
  title: string;
  url: string;
  description?: string;
  platform?: string;
  isFeatured: boolean;
  isActive: boolean;
  displayOrder: number;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLinkRequest {
  title: string;
  url: string;
  description?: string;
  platform?: string;
  isFeatured?: boolean;
  displayOrder?: number;
}

export interface UpdateLinkRequest {
  title?: string;
  url?: string;
  description?: string;
  platform?: string;
  isFeatured?: boolean;
  isActive?: boolean;
  displayOrder?: number;
}

export interface ReorderLinksRequest {
  linkIds: number[];
}
