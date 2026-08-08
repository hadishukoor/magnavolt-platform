import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from '../../features/auth/schemas/loginSchema';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/Card';
import { MagnavoltLogo } from '../../components/common/MagnavoltLogo';
import { Lock, User, Eye, EyeOff, KeyRound, CheckCircle2 } from 'lucide-react';

export function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: 'admin',
      password: 'admin123',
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
      const returnUrl = searchParams.get('returnUrl') || '/admin/dashboard';
      navigate(returnUrl, { replace: true });
    } catch (error: any) {
      // If server responded with an HTTP status code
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
      // If !error.response (Network Error / Unreachable), apiClient response interceptor already handled displaying the Network Error toast.
    }
  };

  return (
    <Card className="shadow-2xl border border-slate-800 bg-slate-900/95 backdrop-blur-xl text-slate-100 overflow-hidden rounded-2xl">
      {/* Top Gold Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-magnavolt-navy via-magnavolt-accent to-magnavolt-navy" />

      <CardHeader className="text-center pt-8 pb-4 px-6 sm:px-8">
        <div className="mx-auto mb-4 flex items-center justify-center p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-xl ring-1 ring-slate-800/80 max-w-[240px]">
          <MagnavoltLogo variant="primary" isStacked height={64} />
        </div>
        <CardTitle className="text-2xl sm:text-3xl font-black tracking-tight text-white">
          MAGNAVOLT
        </CardTitle>
        <CardDescription className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mt-1.5">
          Technical Services L.L.C - S.P.C (UAE)
        </CardDescription>
        <div className="inline-flex items-center space-x-1.5 bg-slate-800/60 border border-slate-700/60 px-3 py-1 rounded-full text-[11px] font-semibold text-slate-300 mx-auto mt-3">
          <KeyRound className="h-3.5 w-3.5 text-magnavolt-accent" />
          <span>Management Portal Authentication</span>
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-5 px-6 sm:px-8 pt-2 pb-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Username or Corporate Email
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                className="pl-10 h-11 bg-slate-950/80 border-slate-700 text-white placeholder-slate-500 focus:border-magnavolt-accent focus:ring-magnavolt-accent text-sm rounded-xl"
                placeholder="admin"
                error={errors.username?.message}
                {...register('username')}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Security Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <Input
                type={showPassword ? 'text' : 'password'}
                className="pl-10 pr-11 h-11 bg-slate-950/80 border-slate-700 text-white placeholder-slate-500 focus:border-magnavolt-accent focus:ring-magnavolt-accent text-sm rounded-xl"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white focus:outline-none transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4 px-6 sm:px-8 pt-2 pb-8">
          <Button
            type="submit"
            className="w-full h-11 bg-magnavolt-navy hover:bg-slate-800 text-white font-bold text-sm tracking-wide rounded-xl border border-slate-700 hover:border-magnavolt-accent shadow-lg transition-all"
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Authenticating Credentials...' : 'Sign In to Commercial Portal'}
          </Button>

          {/* MFA & Security Clearance Box */}
          <div className="w-full rounded-xl bg-slate-950/60 border border-slate-800 p-3 space-y-1.5 text-center">
            <div className="flex items-center justify-center space-x-1.5 text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>256-Bit Encrypted Secure SSL Channel</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Authorized MAGNAVOLT Staff & Management Personnel Only
            </p>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
