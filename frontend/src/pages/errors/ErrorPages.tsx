import { Link, useNavigate } from 'react-router-dom';
import { MagnavoltLogo } from '../../components/common/MagnavoltLogo';
import { useAuthStore } from '../../store/useAuthStore';
import { ROUTES, getSafeErrorAction } from '../../app/routes';
import {
  AlertOctagon,
  ShieldAlert,
  ServerCrash,
  ArrowLeft,
  Home,
  RefreshCw,
  LogIn,
} from 'lucide-react';

export function Forbidden403() {
  const { user, isAuthenticated } = useAuthStore();
  const safeAction = getSafeErrorAction(user?.role, isAuthenticated);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6 font-sans text-slate-900">
      <div className="w-full max-w-lg bg-white border border-slate-200 shadow-xl rounded-2xl p-6 sm:p-10 text-center flex flex-col items-center">
        {/* Brand Header */}
        <div className="mb-6">
          <MagnavoltLogo variant="reverse" height={36} />
        </div>

        {/* Icon & Code */}
        <div className="relative mb-4">
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-xs">
            <AlertOctagon className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono text-[11px] font-black tracking-widest border border-slate-800 shadow-xs">
            403
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Access Restricted
        </h1>

        <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-sm leading-relaxed">
          {isAuthenticated ? (
            <>
              Your account (<span className="font-bold text-slate-900">{user?.username}</span> ·{' '}
              <span className="font-bold text-[#E09C47] uppercase">{user?.role}</span>) does not have authorization to view this operational resource.
            </>
          ) : (
            'You must sign in with an authorized account to access this operational workspace.'
          )}
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
          <Link
            to={safeAction.path}
            className="w-full sm:w-auto flex-1 inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-xl bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold text-xs sm:text-sm transition-all shadow-md active:scale-98"
          >
            {isAuthenticated ? <ArrowLeft className="h-4 w-4 text-white" /> : <LogIn className="h-4 w-4 text-white" />}
            <span>{safeAction.label}</span>
          </Link>

          <Link
            to={ROUTES.PUBLIC.HOME}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-all active:scale-98"
          >
            <Home className="h-4 w-4" />
            <span>Public Home</span>
          </Link>
        </div>

        {/* Footer info */}
        <div className="mt-8 pt-5 border-t border-slate-100 w-full text-[11px] text-slate-400 font-medium">
          MAGNAVOLT Security & Access Governance System · ISO-Compliant Tenancy
        </div>
      </div>
    </div>
  );
}

export function NotFound404() {
  const { user, isAuthenticated } = useAuthStore();
  const safeAction = getSafeErrorAction(user?.role, isAuthenticated);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6 font-sans text-slate-900">
      <div className="w-full max-w-lg bg-white border border-slate-200 shadow-xl rounded-2xl p-6 sm:p-10 text-center flex flex-col items-center">
        {/* Brand Header */}
        <div className="mb-6">
          <MagnavoltLogo variant="reverse" height={36} />
        </div>

        {/* Icon & Code */}
        <div className="relative mb-4">
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#E09C47] shadow-xs">
            <ShieldAlert className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono text-[11px] font-black tracking-widest border border-slate-800 shadow-xs">
            404
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Resource Not Found
        </h1>

        <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-sm leading-relaxed">
          The requested page, work order, or operational record could not be found or has been relocated.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
          <Link
            to={safeAction.path}
            className="w-full sm:w-auto flex-1 inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-xl bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold text-xs sm:text-sm transition-all shadow-md active:scale-98"
          >
            <ArrowLeft className="h-4 w-4 text-white" />
            <span>{safeAction.label}</span>
          </Link>

          <Link
            to={ROUTES.PUBLIC.HOME}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-all active:scale-98"
          >
            <Home className="h-4 w-4" />
            <span>Public Home</span>
          </Link>
        </div>

        {/* Footer info */}
        <div className="mt-8 pt-5 border-t border-slate-100 w-full text-[11px] text-slate-400 font-medium">
          MAGNAVOLT Technical Services Platform · Dubai, UAE
        </div>
      </div>
    </div>
  );
}

export function ServerError500() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const safeAction = getSafeErrorAction(user?.role, isAuthenticated);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6 font-sans text-slate-900">
      <div className="w-full max-w-lg bg-white border border-slate-200 shadow-xl rounded-2xl p-6 sm:p-10 text-center flex flex-col items-center">
        {/* Brand Header */}
        <div className="mb-6">
          <MagnavoltLogo variant="reverse" height={36} />
        </div>

        {/* Icon & Code */}
        <div className="relative mb-4">
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-xs">
            <ServerCrash className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono text-[11px] font-black tracking-widest border border-slate-800 shadow-xs">
            500
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          System Service Interruption
        </h1>

        <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-sm leading-relaxed">
          An unexpected issue interrupted this operation. Technical services are active and your data remains intact.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
          <button
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto flex-1 inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-xl bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold text-xs sm:text-sm transition-all shadow-md active:scale-98"
          >
            <RefreshCw className="h-4 w-4 text-white" />
            <span>Reload Application</span>
          </button>

          <button
            onClick={() => navigate(safeAction.path)}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-all active:scale-98"
          >
            <span>{safeAction.label}</span>
          </button>
        </div>

        {/* Footer info */}
        <div className="mt-8 pt-5 border-t border-slate-100 w-full text-[11px] text-slate-400 font-medium">
          MAGNAVOLT Technical Services Platform · Automated Recovery Mode
        </div>
      </div>
    </div>
  );
}
