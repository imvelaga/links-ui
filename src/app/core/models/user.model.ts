import { Link } from './link.model';

export interface User {
  id: number;
  username: string;
  displayName: string;
  email: string;
  bio?: string;
  profileImage?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  username: string;
  displayName: string;
  email: string;
  password: string;
  bio?: string;
}

export interface UpdateUserRequest {
  displayName?: string;
  email?: string;
  bio?: string;
  profileImage?: string;
}

export interface UserProfile extends User {
  links: Link[];
  linkCount: number;
}
