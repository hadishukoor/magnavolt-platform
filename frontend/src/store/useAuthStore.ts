import { create } from 'zustand';
import { AuthState, LoginResponse, TabSession, User } from '../types/auth.types';
import { authService } from '../services/authService';

const TAB_SESSION_KEY = 'magnavolt_tab_session';
const TAB_SESSION_ID_KEY = 'magnavolt_tab_session_id';
const VAULT_KEY = 'magnavolt_sessions_vault';
const LAST_ACTIVE_SESSION_ID_KEY = 'magnavolt_last_active_session_id';
const LAST_ADMIN_SESSION_ID_KEY = 'magnavolt_last_admin_session_id';
const LAST_TECH_SESSION_ID_KEY = 'magnavolt_last_tech_session_id';

const normalizeRole = (role?: string | null): 'Admin' | 'Technician' | 'Other' => {
  if (!role) return 'Other';
  const lower = role.toLowerCase();
  if (lower === 'admin') return 'Admin';
  if (lower === 'technician') return 'Technician';
  return 'Other';
};

const getTargetPortal = (pathname: string): 'Admin' | 'Technician' | 'Login' | 'Public' => {
  const lower = pathname.toLowerCase();
  if (lower.includes('/login')) return 'Login';
  if (lower.startsWith('/admin')) return 'Admin';
  if (lower.startsWith('/tech')) return 'Technician';
  return 'Public';
};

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

    const role = normalizeRole(session.user?.role);
    if (role === 'Admin') {
      localStorage.setItem(LAST_ADMIN_SESSION_ID_KEY, session.sessionId);
    } else if (role === 'Technician') {
      localStorage.setItem(LAST_TECH_SESSION_ID_KEY, session.sessionId);
    }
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
      const removedSession = vault[sessionId];
      const removedRole = normalizeRole(removedSession?.user?.role);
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

      if (removedRole === 'Admin' && localStorage.getItem(LAST_ADMIN_SESSION_ID_KEY) === sessionId) {
        const remainingAdmin = Object.values(vault).find(
          (s) => normalizeRole(s.user?.role) === 'Admin'
        );
        if (remainingAdmin) {
          localStorage.setItem(LAST_ADMIN_SESSION_ID_KEY, remainingAdmin.sessionId);
        } else {
          localStorage.removeItem(LAST_ADMIN_SESSION_ID_KEY);
        }
      }

      if (removedRole === 'Technician' && localStorage.getItem(LAST_TECH_SESSION_ID_KEY) === sessionId) {
        const remainingTech = Object.values(vault).find(
          (s) => normalizeRole(s.user?.role) === 'Technician'
        );
        if (remainingTech) {
          localStorage.setItem(LAST_TECH_SESSION_ID_KEY, remainingTech.sessionId);
        } else {
          localStorage.removeItem(LAST_TECH_SESSION_ID_KEY);
        }
      }
    }
  } catch {
    // Best effort cleanup
  }
};

const getInitialSession = (): TabSession | null => {
  try {
    const pathname = typeof window !== 'undefined' ? window.location.pathname.toLowerCase() : '';
    const portal = getTargetPortal(pathname);

    // 1. Explicit login pages should not automatically force a restored session
    if (portal === 'Login') {
      return null;
    }

    // 2. The public website must remain completely isolated from internal staff sessions
    if (portal === 'Public') {
      return null;
    }

    // 3. Inspect existing tab session in sessionStorage
    const raw = sessionStorage.getItem(TAB_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TabSession;
      if (parsed.token && parsed.sessionId) {
        const tabRole = normalizeRole(parsed.user?.role);
        // Only keep if the existing tab session role matches the target portal
        if (portal === 'Admin' && tabRole === 'Admin') {
          return parsed;
        }
        if (portal === 'Technician' && tabRole === 'Technician') {
          return parsed;
        }
      }
    }

    // 4. Portal-aware restoration from the persistent sessions vault
    const vault = getVault();
    let targetSessionId: string | null = null;

    if (portal === 'Admin') {
      targetSessionId = localStorage.getItem(LAST_ADMIN_SESSION_ID_KEY);
      // Fallback: search vault for any valid Admin session
      if (!targetSessionId || !vault[targetSessionId] || normalizeRole(vault[targetSessionId]?.user?.role) !== 'Admin') {
        const adminSession = Object.values(vault).find((s) => normalizeRole(s.user?.role) === 'Admin');
        targetSessionId = adminSession?.sessionId ?? null;
      }
    } else if (portal === 'Technician') {
      targetSessionId = localStorage.getItem(LAST_TECH_SESSION_ID_KEY);
      // Fallback: search vault for any valid Technician session
      if (!targetSessionId || !vault[targetSessionId] || normalizeRole(vault[targetSessionId]?.user?.role) !== 'Technician') {
        const techSession = Object.values(vault).find((s) => normalizeRole(s.user?.role) === 'Technician');
        targetSessionId = techSession?.sessionId ?? null;
      }
    }

    if (targetSessionId) {
      const session = vault[targetSessionId];
      if (session && session.token && session.refreshToken) {
        const sessionRole = normalizeRole(session.user?.role);
        if ((portal === 'Admin' && sessionRole === 'Admin') || (portal === 'Technician' && sessionRole === 'Technician')) {
          sessionStorage.setItem(TAB_SESSION_KEY, JSON.stringify(session));
          sessionStorage.setItem(TAB_SESSION_ID_KEY, session.sessionId);
          return session;
        }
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
