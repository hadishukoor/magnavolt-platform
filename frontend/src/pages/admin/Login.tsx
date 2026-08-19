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
import { Lock, Eye, EyeOff, ArrowLeft, Loader2, ShieldCheck, Wrench, FileCheck2 } from 'lucide-react';

export function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isAuthenticated, isInitializing, user } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (!isInitializing && isAuthenticated && user) {
      let targetUrl = searchParams.get('returnUrl');
      if (user.role === 'Technician') {
        if (!targetUrl || targetUrl.startsWith(ROUTES.ADMIN.ROOT) || targetUrl.startsWith(ROUTES.ERRORS.FORBIDDEN)) {
          targetUrl = ROUTES.TECH.JOBS;
        }
      } else {
        if (!targetUrl || targetUrl.startsWith(ROUTES.TECH.ROOT) || targetUrl.startsWith(ROUTES.ERRORS.FORBIDDEN)) {
          targetUrl = ROUTES.ADMIN.DASHBOARD;
        }
      }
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
    try {
      const response = await authService.login(data);
      login(response);
      addToast({
        type: 'success',
        title: 'Authentication Successful',
        description: `Welcome back, ${response.username}!`,
      });
      let targetUrl = searchParams.get('returnUrl');
      if (response.role === 'Technician') {
        if (!targetUrl || targetUrl.startsWith(ROUTES.ADMIN.ROOT) || targetUrl.startsWith(ROUTES.ERRORS.FORBIDDEN)) {
          targetUrl = ROUTES.TECH.JOBS;
        }
      } else {
        if (!targetUrl || targetUrl.startsWith(ROUTES.TECH.ROOT) || targetUrl.startsWith(ROUTES.ERRORS.FORBIDDEN)) {
          targetUrl = ROUTES.ADMIN.DASHBOARD;
        }
      }
      navigate(targetUrl, { replace: true });
    } catch (error: any) {
      if (error.response) {
        const message =
          error.response.status === 401
            ? 'Invalid username or password.'
            : error.response.data?.message || error.response.data?.error || 'Authentication failed.';

        addToast({
          type: 'error',
          title: 'Authentication Failed',
          description: message,
        });
      }
    }
  };

  return (
    <div className="min-h-screen flex w-full font-sans bg-white">
      {/* Left Panel (Visual / Brand Container) */}
      <div className="w-1/2 hidden lg:flex flex-col justify-between bg-[#0B132B] p-12 lg:p-16 relative overflow-hidden text-white border-r border-slate-800">
        {/* Subtle Background Lighting & Radial Glow */}
        <div className="absolute inset-0 bg-radial from-slate-800/30 via-transparent to-transparent pointer-events-none" />
        <div
          className="absolute -right-24 -bottom-24 w-96 h-96 rounded-full bg-[#df9f4b]/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -left-20 top-20 w-80 h-80 rounded-full bg-[#df9f4b]/5 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Top Header Link */}
        <div className="relative z-10">
          <Link
            to={ROUTES.PUBLIC.HOME}
            className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Corporate Website</span>
          </Link>
        </div>

        {/* Center Brand Identity & Operational Highlights */}
        <div className="relative z-10 my-auto py-8">
          <div className="mb-6">
            <MagnavoltLogo variant="primary" height={52} />
          </div>

          <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-tight">
            Commercial ERP & Field Operations Management
          </h2>
          <p className="text-sm text-slate-400 mt-3 max-w-md leading-relaxed">
            Commercial & Industrial Equipment Technical Support Services.
          </p>

          {/* Operational Trust Badges */}
          <div className="mt-8 space-y-3.5 max-w-md">
            <div className="flex items-center space-x-3 text-xs text-slate-300">
              <div className="h-7 w-7 rounded-lg bg-slate-800/80 border border-slate-700/80 flex items-center justify-center flex-shrink-0 text-[#df9f4b]">
                <Wrench className="h-3.5 w-3.5" />
              </div>
              <span>Real-Time Dispatching & On-Site Diagnostics</span>
            </div>

            <div className="flex items-center space-x-3 text-xs text-slate-300">
              <div className="h-7 w-7 rounded-lg bg-slate-800/80 border border-slate-700/80 flex items-center justify-center flex-shrink-0 text-[#df9f4b]">
                <FileCheck2 className="h-3.5 w-3.5" />
              </div>
              <span>FTA-Compliant VAT Quotations & Tax Invoices</span>
            </div>

            <div className="flex items-center space-x-3 text-xs text-slate-300">
              <div className="h-7 w-7 rounded-lg bg-slate-800/80 border border-slate-700/80 flex items-center justify-center flex-shrink-0 text-[#df9f4b]">
                <ShieldCheck className="h-3.5 w-3.5" />
              </div>
              <span>ISO 9001:2015 Certified Commercial Operations</span>
            </div>
          </div>
        </div>

        {/* Left Footer Info */}
        <div className="relative z-10 pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
          <p>© 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C</p>
          <span>TRN: 100492817200003</span>
        </div>
      </div>

      {/* Right Panel (Form Container) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 md:p-16 bg-white min-h-screen">
        <div className="w-full max-w-md">
          {/* Mobile Brand Logo & Tagline */}
          <div className="lg:hidden mb-8 text-center flex flex-col items-center">
            <Link to={ROUTES.PUBLIC.HOME} className="inline-block">
              <MagnavoltLogo variant="reverse" height={36} />
            </Link>
            <p className="text-sm text-gray-600 mt-4 text-center">
              Commercial & Industrial Equipment Technical Support Services.
            </p>
          </div>

          {/* Welcoming Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">
              Welcome Back
            </h1>
            <p className="text-sm text-gray-500">
              Sign in to your account to continue.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Username / Email Field */}
            <div>
              <label htmlFor="login-username" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address or Username
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                className="w-full border border-gray-300 rounded-md px-4 py-3 text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#df9f4b] focus:border-[#df9f4b] transition-colors text-sm"
                placeholder="name@magnavolt.ae or username"
                {...register('username')}
              />
              {errors.username && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.username.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="w-full border border-gray-300 rounded-md px-4 py-3 pr-11 text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#df9f4b] focus:border-[#df9f4b] transition-colors text-sm"
                  placeholder="••••••••"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none transition-colors p-1 cursor-pointer"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Primary CTA Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold py-3 rounded-md transition-all shadow-sm hover:shadow-md active:scale-[0.99] flex items-center justify-center space-x-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#df9f4b] focus:ring-offset-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </div>

            {/* Minimized Security Footer Note */}
            <div className="text-xs text-gray-400 flex items-center justify-center space-x-1.5 pt-4">
              <Lock className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
              <span>Authorized personnel & secure access only</span>
            </div>
          </form>

          {/* Mobile Back Link */}
          <div className="lg:hidden mt-8 pt-6 border-t border-gray-100 text-center">
            <Link
              to={ROUTES.PUBLIC.HOME}
              className="inline-flex items-center space-x-1.5 text-xs text-gray-500 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Corporate Website</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
