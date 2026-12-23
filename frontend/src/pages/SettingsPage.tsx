import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Moon, Save, Sun } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { authService } from '@/services/authService';
import { analysisService } from '@/services/analysisService';
import { getApiErrorMessage } from '@/services/api';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';

const settingsSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  monthlyIncome: z.coerce.number().min(0, 'Monthly income cannot be negative'),
  employmentType: z.enum(['salaried', 'self_employed', 'business_owner', 'freelancer', 'student', 'other']),
  recentInquiries: z.coerce.number().int().min(0).max(30),
});

type SettingsForm = z.infer<typeof settingsSchema>;

export function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema) as never,
    defaultValues: {
      name: user?.name || '',
      monthlyIncome: user?.monthlyIncome || 0,
      employmentType: user?.employmentType || 'salaried',
      recentInquiries: 1,
    },
  });

  useEffect(() => {
    analysisService
      .getAnalysis()
      .then((res) => setValue('recentInquiries', res.recentInquiries))
      .catch(() => {});
  }, [setValue]);

  const onSubmit = async (values: SettingsForm) => {
    try {
      setSaving(true);
      await authService.updateProfile(values);
      await refreshUser();
      toast.success('Profile settings updated and dashboard recalculated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1D3A] dark:text-white">
            Profile & Preferences
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Update your income, employment details, inquiry count, and interface theme.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Personal Financial Profile</CardTitle>
            <CardDescription>Changes automatically update your recommendations and score analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" {...register('name')} />
                  {errors.name && <p className="text-xs text-rose-600">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="emailDisplay">Email Address</Label>
                  <Input id="emailDisplay" value={user?.email || ''} disabled />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="monthlyIncome">Monthly Income (₹)</Label>
                  <Input id="monthlyIncome" type="number" min={0} {...register('monthlyIncome')} />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="employmentType">Employment Type</Label>
                  <Select id="employmentType" {...register('employmentType')}>
                    <option value="salaried">Salaried Employee</option>
                    <option value="self_employed">Self-Employed</option>
                    <option value="business_owner">Business Owner</option>
                    <option value="freelancer">Freelancer</option>
                    <option value="student">Student</option>
                    <option value="other">Other</option>
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="recentInquiries">Recent Credit Inquiries (Last 12 Months)</Label>
                  <Input id="recentInquiries" type="number" min={0} max={30} {...register('recentInquiries')} />
                </div>
              </div>

              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Switch between light and dark fintech workspace themes</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Current Theme: <span className="capitalize">{theme} Mode</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your preference is saved automatically in this browser.
              </p>
            </div>
            <Button variant="outline" onClick={toggleTheme}>
              {theme === 'light' ? (
                <>
                  <Moon className="h-4 w-4" /> Switch to Dark
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4" /> Switch to Light
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
