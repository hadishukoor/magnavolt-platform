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
import { ShieldCheck, Lock, User, Eye, EyeOff } from 'lucide-react';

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
      const message = error.response?.data?.message || error.response?.data?.error || 'Invalid username or password.';
      addToast({
        type: 'error',
        title: 'Authentication Failed',
        description: message,
      });
    }
  };

  return (
    <Card className="shadow-2xl border-slate-700 bg-white">
      <CardHeader className="text-center pb-2">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 shadow-md">
          <ShieldCheck className="h-8 w-8 text-magnavolt-accent" />
        </div>
        <CardTitle className="text-2xl font-black tracking-tight text-slate-900">MAGNAVOLT</CardTitle>
        <CardDescription className="text-xs uppercase tracking-widest text-slate-500 font-semibold mt-1">
          Technical Services L.L.C - S.P.C (UAE)
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4 pt-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Username / Email</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                className="pl-9"
                placeholder="admin"
                error={errors.username?.message}
                {...register('username')}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                type={showPassword ? 'text' : 'password'}
                className="pl-9 pr-10"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3 pt-2">
          <Button
            type="submit"
            className="w-full bg-magnavolt-navy hover:bg-slate-800"
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Authenticating...' : 'Sign In to Admin Portal'}
          </Button>
          <p className="text-[11px] text-center text-slate-500">
            🔒 Protected Management Portal — Authorized Staff Only
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
