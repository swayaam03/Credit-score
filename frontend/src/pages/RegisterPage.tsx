import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { getApiErrorMessage } from '@/services/api';
import { CreditBoostLogo } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterForm) => {
    try {
      setSubmitting(true);
      const res = await authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      setSession(res.token, res.user);
      toast.success('Account created! Complete your quick onboarding profile.');
      navigate('/onboarding');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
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
            <CardTitle className="text-xl">Create your CreditBoost account</CardTitle>
            <CardDescription>Start tracking utilization, EMIs, and personalized credit insights.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="Priya Sharma" {...register('name')} />
                {errors.name && <p className="text-xs text-[#E16B79]">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" placeholder="priya@example.com" {...register('email')} />
                {errors.email && <p className="text-xs text-[#E16B79]">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="Minimum 6 characters" {...register('password')} />
                {errors.password && <p className="text-xs text-[#E16B79]">{errors.password.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input id="confirmPassword" type="password" placeholder="Re-enter password" {...register('confirmPassword')} />
                {errors.confirmPassword && <p className="text-xs text-[#E16B79]">{errors.confirmPassword.message}</p>}
              </div>

              <Button type="submit" variant="navy" className="w-full" disabled={submitting}>
                {submitting ? 'Creating Account...' : 'Continue to Onboarding'}
              </Button>
            </form>

            <p className="text-center text-sm text-[#777D85]">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#4267E8] hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
