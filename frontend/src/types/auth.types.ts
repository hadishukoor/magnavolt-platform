export interface User {
  id: number;
  username: string;
  email: string;
  role: 'Admin' | 'Technician' | string;
  staffMemberId?: number | null;
}

export interface LoginResponse {
  userId?: number;
  token: string;
  refreshToken?: string;
  refreshTokenExpiresAt?: string;
  sessionId?: string;
  username: string;
  email: string;
  role: string;
  staffMemberId?: number | null;
  expiresAt?: string;
}

export interface TabSession {
  sessionId: string;
  token: string;
  refreshToken: string;
  user: User;
  lastActiveAt?: string;
}

export interface ActiveSessionDto {
  id: number;
  userId: number;
  username: string;
  staffName?: string | null;
  role: string;
  sessionId: string;
  createdAt: string;
  createdByIp?: string | null;
  lastActiveAt: string;
  expiresAt?: string;
  isCurrent: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
  sessionId?: string;
  requiredRole?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  sessionId: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (data: LoginResponse) => void;
  logout: () => Promise<void>;
  updateTokens: (token: string, refreshToken?: string) => void;
  initAuth: () => Promise<void>;
  restoreSession: () => void;
}
