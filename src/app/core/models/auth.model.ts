export interface AuthResponse {
  token: string;
  user: {
    id: number;
    username: string;
    displayName: string;
    email: string;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  displayName: string;
  email: string;
  password: string;
  bio?: string;
}

export interface AuthUser {
  id: number;
  username: string;
  displayName: string;
  email: string;
  token: string;
}
