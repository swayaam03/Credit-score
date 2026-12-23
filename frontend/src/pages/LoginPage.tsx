import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { getApiErrorMessage } from '@/services/api';
import { CreditBoostLogo } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { setSession, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginForm) => {
    try {
      setSubmitting(true);
      const res = await authService.login(values);
      setSession(res.token, res.user);
      toast.success(`Welcome back, ${res.user.name}!`);
      navigate(res.user.onboardingCompleted ? '/dashboard' : '/onboarding');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    try {
      setDemoLoading(true);
      await loginAsDemo();
      toast.success('Signed into CreditBoost Demo Account.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F1F2F1] px-4 py-12 dark:bg-[#0D1017]">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Link to="/">
            <CreditBoostLogo />
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Sign in to your account</CardTitle>
            <CardDescription>Access your simulated credit health dashboard and action plan.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
                {errors.email && <p className="text-xs text-[#E16B79]">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="••••••••" {...register('password')} />
                {errors.password && <p className="text-xs text-[#E16B79]">{errors.password.message}</p>}
              </div>

              <Button type="submit" variant="navy" className="w-full" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-[#EFEFEF] dark:border-slate-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-[#9BA1A8] dark:bg-[#151922]">or try instantly</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE5FB] bg-[#E5EDFF]/60 p-3.5 dark:border-[#4267E8]/30 dark:bg-[#4267E8]/10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <span className="font-semibold text-[#17191D] dark:text-blue-200">Demo Credentials</span>
                <span className="font-mono text-[#3254CE] dark:text-blue-300">demo@creditboost.app / Demo@1234</span>
              </div>
              <Button
                type="button"
                variant="primary"
                className="w-full"
                onClick={handleDemoLogin}
                disabled={demoLoading}
              >
                <Sparkles className="h-4 w-4" />
                {demoLoading ? 'Loading Demo Account...' : 'One-Click Demo Login'}
              </Button>
            </div>

            <p className="text-center text-sm text-[#777D85]">
              New to CreditBoost?{' '}
              <Link to="/register" className="font-semibold text-[#4267E8] hover:underline">
                Create an account
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
