export const API_CONFIG = {
  BASE_URL: 'http://localhost:8080',
  ENDPOINTS: {
    // Auth endpoints
    AUTH: {
      LOGIN: '/api/auth/login',
      REGISTER: '/api/auth/signup',
      LOGOUT: '/api/auth/logout',
      REFRESH: '/api/auth/refresh',
      CHECK_USERNAME: '/api/auth/check-username',
    },
    // User endpoints
    USERS: {
      BASE: '/api/users',
      BY_ID: (id: number) => `/api/users/${id}`,
      BY_USERNAME: (username: string) => `/api/users/username/${username}`,
      PROFILE: (username: string) => `/api/users/${username}/profile`,
      LINKS: (username: string) => `/api/users/${username}/links`,
      FEATURED_LINKS: (username: string) => `/api/users/${username}/links/featured`,
      PLATFORM_LINKS: (username: string, platform: string) =>
        `/api/users/${username}/links/platform/${platform}`,
      LINKS_COUNT: (username: string) => `/api/users/${username}/links/count`,
      BIO: (id: number) => `/api/users/${id}/bio`,
      PROFILE_IMAGE: (id: number) => `/api/users/${id}/profile-image`,
      STATUS: (id: number) => `/api/users/${id}/status`,
      SEARCH: '/api/users/search',
      FEATURED: '/api/users/featured',
      POPULAR: '/api/users/popular',
      COUNT: '/api/users/count',
    },
    // Link endpoints
    LINKS: {
      BASE: '/api/links',
      BY_ID: (id: number) => `/api/links/${id}`,
      SEARCH_TITLE: '/api/links/search/title',
      SEARCH_DESCRIPTION: '/api/links/search/description',
      BY_PLATFORM: (platform: string) => `/api/links/platform/${platform}`,
      FEATURED: '/api/links/featured',
      PROFILE: '/api/links/profile',
      COUNT: '/api/links/count',
      CLICK: (id: number) => `/api/links/${id}/click`,
      TOGGLE_FEATURED: (id: number) => `/api/links/${id}/featured`,
      REORDER: '/api/links/reorder',
      PERMANENT_DELETE: (id: number) => `/api/links/${id}/permanent`,
    },
  },
};

export const HTTP_OPTIONS = {
  headers: {
    'Content-Type': 'application/json',
  },
};
