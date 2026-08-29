import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from '../../features/auth/schemas/loginSchema';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { MagnavoltLogo } from '../../components/common/MagnavoltLogo';
import { ROUTES } from '../../app/routes';
import { Eye, EyeOff, ArrowLeft, Loader2, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

export function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const { login, isAuthenticated, isInitializing, user } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (!isInitializing && isAuthenticated && user?.role === 'Admin') {
      const targetUrl = searchParams.get('returnUrl') || ROUTES.ADMIN.DASHBOARD;
      navigate(targetUrl, { replace: true });
    }
  }, [isAuthenticated, isInitializing, user, navigate, searchParams]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setAuthError(null);
    try {
      const existingSessionId = typeof window !== 'undefined' ? sessionStorage.getItem('magnavolt_tab_session_id') || undefined : undefined;
      const response = await authService.login(
        {
          ...data,
          requiredRole: 'Admin',
        },
        existingSessionId
      );
      login(response);
      addToast({
        type: 'success',
        title: 'Admin Session Established',
        description: `Welcome back, Administrator ${response.username}!`,
      });
      const targetUrl = searchParams.get('returnUrl') || ROUTES.ADMIN.DASHBOARD;
      navigate(targetUrl, { replace: true });
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Invalid administrator credentials.';
      setAuthError(msg);
      addToast({
        type: 'error',
        title: 'Authentication Failed',
        description: msg,
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white font-sans selection:bg-[#E09C47] selection:text-white">
      {/* Left Panel (Brand / Visual Showcase) - Hidden on Mobile, Visible on LG+ */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0F172A] relative flex-col justify-between p-12 xl:p-16 overflow-hidden">
        {/* Subtle Background Radial Gradient */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-[#E09C47]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-blue-900/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Logo Header */}
        <div className="relative z-10">
          <Link to={ROUTES.PUBLIC.HOME} className="inline-block focus:outline-none">
            <MagnavoltLogo variant="reverse" height={42} />
          </Link>
        </div>

        {/* Hero Copy & Value Props */}
        <div className="relative z-10 max-w-lg space-y-6 my-auto py-12">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-[#E09C47] text-xs font-semibold tracking-wide">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Executive Operations Control Center</span>
          </div>

          <h1 className="text-3xl xl:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Engineered for technical precision & operational excellence.
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed">
            Unified management of industrial machinery service workflows, commercial quotations, UAE VAT tax invoices, and real-time field engineer dispatch.
          </p>

          <div className="pt-4 space-y-3">
            <div className="flex items-center space-x-3 text-xs text-slate-200">
              <CheckCircle2 className="h-4 w-4 text-[#E09C47] shrink-0" />
              <span>Real-time Field Service Request Lifecycle Management</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-slate-200">
              <CheckCircle2 className="h-4 w-4 text-[#E09C47] shrink-0" />
              <span>Commercial Quotations with UAE VAT Compliance (5%)</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-slate-200">
              <CheckCircle2 className="h-4 w-4 text-[#E09C47] shrink-0" />
              <span>Live Engineering Staff Directory & Remote Session Security</span>
            </div>
          </div>
        </div>

        {/* Legal & Registration Footer */}
        <div className="relative z-10 text-xs text-slate-400 space-y-1 border-t border-slate-800/80 pt-6">
          <p className="font-semibold text-slate-300">MAGNAVOLT Technical Services L.L.C - S.P.C</p>
          <p className="text-[11px]">Musaffah 32, Abu Dhabi, United Arab Emirates • License: CN-6650361</p>
        </div>
      </div>

      {/* Right Panel (Interactive Clean White Form) */}
      <div className="w-full lg:w-1/2 bg-white flex flex-col justify-between p-6 sm:p-10 lg:p-16 min-h-screen lg:min-h-0">
        {/* Top Header: Mobile Logo & Back Link */}
        <div className="flex items-center justify-between mb-8 lg:mb-0">
          <div className="lg:hidden">
            <Link to={ROUTES.PUBLIC.HOME}>
              <MagnavoltLogo variant="primary" height={34} />
            </Link>
          </div>
          <Link
            to={ROUTES.PUBLIC.HOME}
            className="text-sm text-slate-500 hover:text-slate-900 inline-flex items-center space-x-1 transition-colors ml-auto font-medium"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            <span>Corporate Website</span>
          </Link>
        </div>

        {/* Center Card / Form */}
        <div className="w-full max-w-md mx-auto my-auto py-6">
          <div className="space-y-2 mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Welcome Back
            </h2>
            <p className="text-sm text-slate-500">
              Please sign in to access your administrative operations workspace.
            </p>
          </div>

          {authError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs leading-relaxed font-medium">
              <span className="font-bold block text-rose-900 mb-0.5">Authentication Error</span>
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address or Username
              </label>
              <input
                id="admin-email"
                type="text"
                autoComplete="username"
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#E09C47] focus:border-transparent transition-colors"
                placeholder="name@magnavoltuae.com or admin"
                {...register('username')}
              />
              {errors.username && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 pr-11 text-sm text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#E09C47] focus:border-transparent transition-colors"
                  placeholder="••••••••"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none p-1"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#E09C47] hover:bg-[#CD832A] active:scale-[0.99] text-white font-bold py-3.5 rounded-lg transition-all shadow-sm flex items-center justify-center text-sm disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </div>
          </form>

          {/* Switcher Link */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="text-slate-500">Field Service Engineer?</span>
            <Link
              to={ROUTES.AUTH.TECH_LOGIN}
              className="text-[#E09C47] hover:text-amber-700 font-semibold inline-flex items-center group"
            >
              <span>Field Technician Terminal</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Bottom Form Footer */}
        <div className="text-center lg:text-left text-xs text-slate-400 mt-8 pt-4">
          <p>© 2026 MAGNAVOLT Technical Services L.L.C - S.P.C. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
