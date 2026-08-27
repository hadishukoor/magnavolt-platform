import { create } from 'zustand';
import { AuthState, LoginResponse, TabSession, User } from '../types/auth.types';
import { authService } from '../services/authService';

const TAB_SESSION_KEY = 'magnavolt_tab_session';
const TAB_SESSION_ID_KEY = 'magnavolt_tab_session_id';
const VAULT_KEY = 'magnavolt_sessions_vault';
const LAST_ACTIVE_SESSION_ID_KEY = 'magnavolt_last_active_session_id';

const getVault = (): Record<string, TabSession> => {
  try {
    const raw = localStorage.getItem(VAULT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveTabSession = (session: TabSession) => {
  try {
    sessionStorage.setItem(TAB_SESSION_KEY, JSON.stringify(session));
    sessionStorage.setItem(TAB_SESSION_ID_KEY, session.sessionId);
    const vault = getVault();
    vault[session.sessionId] = { ...session, lastActiveAt: new Date().toISOString() };
    localStorage.setItem(VAULT_KEY, JSON.stringify(vault));
    localStorage.setItem(LAST_ACTIVE_SESSION_ID_KEY, session.sessionId);
  } catch {
    // Storage quota or private browsing protection
  }
};

const clearTabSession = (sessionId?: string | null) => {
  try {
    sessionStorage.removeItem(TAB_SESSION_KEY);
    sessionStorage.removeItem(TAB_SESSION_ID_KEY);
    if (sessionId) {
      const vault = getVault();
      delete vault[sessionId];
      localStorage.setItem(VAULT_KEY, JSON.stringify(vault));
      if (localStorage.getItem(LAST_ACTIVE_SESSION_ID_KEY) === sessionId) {
        const remainingKeys = Object.keys(vault);
        if (remainingKeys.length > 0) {
          localStorage.setItem(LAST_ACTIVE_SESSION_ID_KEY, remainingKeys[0]);
        } else {
          localStorage.removeItem(LAST_ACTIVE_SESSION_ID_KEY);
        }
      }
    }
  } catch {
    // Best effort cleanup
  }
};

const getInitialSession = (): TabSession | null => {
  try {
    const raw = sessionStorage.getItem(TAB_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TabSession;
      if (parsed.token && parsed.sessionId) return parsed;
    }

    // Do not auto-restore session if this tab opened on an explicit login portal
    const pathname = typeof window !== 'undefined' ? window.location.pathname.toLowerCase() : '';
    if (pathname.includes('/login')) {
      return null;
    }

    // Fallback for fresh browser reopen / standalone PWA mobile shortcut launch on protected route
    const lastSessionId = localStorage.getItem(LAST_ACTIVE_SESSION_ID_KEY);
    if (lastSessionId) {
      const vault = getVault();
      const session = vault[lastSessionId];
      if (session && session.token && session.refreshToken) {
        sessionStorage.setItem(TAB_SESSION_KEY, JSON.stringify(session));
        return session;
      }
    }
  } catch {
    sessionStorage.removeItem(TAB_SESSION_KEY);
  }
  return null;
};

const initialSession = getInitialSession();

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initialSession?.user ?? null,
  token: initialSession?.token ?? null,
  refreshToken: initialSession?.refreshToken ?? null,
  sessionId: initialSession?.sessionId ?? null,
  isAuthenticated: !!initialSession?.token,
  isInitializing: true,

  login: (data: LoginResponse) => {
    const sessionId = data.sessionId || `session-${data.username}-${Math.random().toString(36).substring(2, 9)}`;
    const user: User = {
      id: data.userId || 1,
      username: data.username,
      email: data.email,
      role: data.role,
      staffMemberId: data.staffMemberId ?? null,
    };
    const session: TabSession = {
      sessionId,
      token: data.token,
      refreshToken: data.refreshToken || '',
      user,
      lastActiveAt: new Date().toISOString(),
    };

    saveTabSession(session);

    set({
      user,
      token: data.token,
      refreshToken: data.refreshToken || null,
      sessionId,
      isAuthenticated: true,
      isInitializing: false,
    });
  },

  logout: async () => {
    const { refreshToken, sessionId } = get();
    clearTabSession(sessionId);
    set({
      user: null,
      token: null,
      refreshToken: null,
      sessionId: null,
      isAuthenticated: false,
      isInitializing: false,
    });

    if (refreshToken) {
      await authService.logout(refreshToken);
    }
  },

  updateTokens: (token: string, refreshToken?: string) => {
    const current = get();
    if (!current.user || !current.sessionId) return;

    const newRefreshToken = refreshToken || current.refreshToken || '';
    const session: TabSession = {
      sessionId: current.sessionId,
      token,
      refreshToken: newRefreshToken,
      user: current.user,
      lastActiveAt: new Date().toISOString(),
    };

    saveTabSession(session);

    set({
      token,
      refreshToken: newRefreshToken,
    });
  },

  initAuth: async () => {
    const session = getInitialSession();
    if (!session || !session.refreshToken) {
      set({ isInitializing: false, isAuthenticated: false });
      return;
    }

    try {
      const refreshed = await authService.refreshToken(session.token, session.refreshToken, session.sessionId);
      const updatedUser: User = {
        id: refreshed.userId || session.user?.id || 1,
        username: refreshed.username,
        email: refreshed.email,
        role: refreshed.role,
        staffMemberId: refreshed.staffMemberId ?? null,
      };

      const updatedSession: TabSession = {
        sessionId: refreshed.sessionId || session.sessionId,
        token: refreshed.token,
        refreshToken: refreshed.refreshToken || session.refreshToken,
        user: updatedUser,
        lastActiveAt: new Date().toISOString(),
      };

      saveTabSession(updatedSession);

      set({
        user: updatedUser,
        token: updatedSession.token,
        refreshToken: updatedSession.refreshToken,
        sessionId: updatedSession.sessionId,
        isAuthenticated: true,
        isInitializing: false,
      });
    } catch (error: any) {
      const status = error?.response?.status;
      if (status === 401 || status === 403) {
        clearTabSession(session.sessionId);
        set({
          user: null,
          token: null,
          refreshToken: null,
          sessionId: null,
          isAuthenticated: false,
          isInitializing: false,
        });
      } else {
        // Network/connectivity issue: keep offline cached state
        set({
          user: session.user,
          token: session.token,
          refreshToken: session.refreshToken,
          sessionId: session.sessionId,
          isAuthenticated: true,
          isInitializing: false,
        });
      }
    }
  },

  restoreSession: () => {
    const session = getInitialSession();
    if (session) {
      set({
        user: session.user,
        token: session.token,
        refreshToken: session.refreshToken,
        sessionId: session.sessionId,
        isAuthenticated: true,
      });
    }
  },
}));
