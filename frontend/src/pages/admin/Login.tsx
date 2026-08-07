import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { apiClient } from '../../services/apiClient';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/Card';
import { ShieldCheck, Lock, User } from 'lucide-react';

export function Login() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await apiClient.post('/api/auth/login', { username, password });
      login(response.data);
      addToast({
        type: 'success',
        title: 'Authentication Successful',
        description: `Welcome back, ${response.data.username}!`,
      });
      const returnUrl = searchParams.get('returnUrl') || '/admin/dashboard';
      navigate(returnUrl, { replace: true });
    } catch (error: any) {
      addToast({
        type: 'error',
        title: 'Login Failed',
        description: error.response?.data?.message || 'Invalid username or password.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-2xl border-slate-700 bg-white">
      <CardHeader className="text-center pb-2">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900">
          <ShieldCheck className="h-8 w-8 text-magnavolt-accent" />
        </div>
        <CardTitle className="text-2xl font-black tracking-tight text-slate-900">MAGNAVOLT</CardTitle>
        <CardDescription className="text-xs uppercase tracking-widest text-slate-500 font-semibold mt-1">
          Technical Services L.L.C - S.P.C (UAE)
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4 pt-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Username / Email</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                className="pl-9"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                type="password"
                className="pl-9"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3 pt-2">
          <Button type="submit" className="w-full bg-magnavolt-navy hover:bg-slate-800" isLoading={isLoading}>
            Sign In to Admin Portal
          </Button>
          <p className="text-[11px] text-center text-slate-500">
            🔒 Protected Management Portal — Authorized Staff Only
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
