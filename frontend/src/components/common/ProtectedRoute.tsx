import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { ROUTES, getSafeHomeRoute } from '../../app/routes';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isInitializing, user } = useAuthStore();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-900">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-2 border-brand-orange border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-300">Loading MAGNAVOLT Portal...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`${ROUTES.AUTH.LOGIN}?returnUrl=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = user?.role || '';
    if (!allowedRoles.includes(userRole)) {
      if (userRole === 'Admin' && location.pathname.startsWith(ROUTES.TECH.ROOT)) {
        return <Navigate to={ROUTES.ADMIN.DASHBOARD} replace />;
      }
      if (userRole === 'Technician' && location.pathname.startsWith(ROUTES.ADMIN.ROOT)) {
        return <Navigate to={ROUTES.ERRORS.FORBIDDEN} replace />;
      }
      const safeDestination = getSafeHomeRoute(userRole, isAuthenticated);
      if (safeDestination !== location.pathname) {
        return <Navigate to={ROUTES.ERRORS.FORBIDDEN} replace />;
      }
      return <Navigate to={ROUTES.ERRORS.FORBIDDEN} replace />;
    }
  }

  return <>{children}</>;
}
