import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { HelpCircle, Lock, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { getApiErrorMessage } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

const onboardingSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email address is required'),
  monthlyIncome: z.coerce.number().min(0, 'Income cannot be negative'),
  employmentType: z.enum(['salaried', 'self_employed', 'business_owner', 'freelancer', 'student', 'other']),
  existingCreditCardsCount: z.coerce.number().int().min(0).max(50),
  activeLoansCount: z.coerce.number().int().min(0).max(50),
  outstandingLoanAmount: z.coerce.number().min(0),
  activeCreditAccountsCount: z.coerce.number().int().min(0).max(100),
  totalCreditLimitEstimate: z.coerce.number().min(0).optional(),
  totalCardBalanceEstimate: z.coerce.number().min(0).optional(),
  recentInquiries: z.coerce.number().int().min(0).max(30),
});

type OnboardingForm = z.infer<typeof onboardingSchema>;

function FieldReason({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
      <HelpCircle className="mt-0.5 h-3 w-3 shrink-0 text-blue-500" />
      <span>{text}</span>
    </p>
  );
}

export function OnboardingPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingForm>({
    resolver: zodResolver(onboardingSchema) as never,
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      monthlyIncome: user?.monthlyIncome || 65000,
      employmentType: user?.employmentType || 'salaried',
      existingCreditCardsCount: user?.existingCreditCardsCount ?? 1,
      activeLoansCount: user?.activeLoansCount ?? 0,
      outstandingLoanAmount: user?.outstandingLoanAmount ?? 0,
      activeCreditAccountsCount: user?.activeCreditAccountsCount ?? 1,
      totalCreditLimitEstimate: 100000,
      totalCardBalanceEstimate: 25000,
      recentInquiries: 1,
    },
  });

  const onSubmit = async (values: OnboardingForm) => {
    try {
      setSubmitting(true);
      await authService.completeOnboarding(values);
      await refreshUser();
      toast.success('Profile personalized! Welcome to your CreditBoost dashboard.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-[#070d1a]">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#0B1D3A] dark:text-white">
                Personalize Your CreditBoost Profile
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Takes less than 60 seconds — transparent explanations for every field
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="font-bold">Privacy & Security Guarantee</p>
            <p className="mt-0.5 leading-relaxed">
              CreditBoost never asks for bank passwords, card numbers, CVVs, PINs, or OTPs. The figures below are used
              solely to build your illustrative credit health profile and personalized action plan.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Financial & Credit Overview</CardTitle>
            <CardDescription>
              Provide estimates below—you can add exact accounts or edit them anytime inside the dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" {...register('name')} />
                  <FieldReason text="Used to personalize your dashboard and educational PDF credit report." />
                  {errors.name && <p className="text-xs text-rose-600">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" {...register('email')} />
                  <FieldReason text="Used for account identification and payment alert preferences." />
                  {errors.email && <p className="text-xs text-rose-600">{errors.email.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="monthlyIncome">Monthly Income (₹)</Label>
                  <Input id="monthlyIncome" type="number" min={0} {...register('monthlyIncome')} />
                  <FieldReason text="Helps assess whether your monthly EMI obligations fit comfortably within cash flow." />
                  {errors.monthlyIncome && <p className="text-xs text-rose-600">{errors.monthlyIncome.message}</p>}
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
                  <FieldReason text="Tailors cash-flow and debt-to-income suggestions to your income pattern." />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="existingCreditCardsCount">Existing Credit Cards</Label>
                  <Input id="existingCreditCardsCount" type="number" min={0} {...register('existingCreditCardsCount')} />
                  <FieldReason text="Estimates revolving credit availability and credit mix diversity." />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="activeLoansCount">Active Loans</Label>
                  <Input id="activeLoansCount" type="number" min={0} {...register('activeLoansCount')} />
                  <FieldReason text="Identifies installment credit accounts (auto, personal, home, education)." />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="outstandingLoanAmount">Total Outstanding Loan Amount (₹)</Label>
                  <Input id="outstandingLoanAmount" type="number" min={0} {...register('outstandingLoanAmount')} />
                  <FieldReason text="Tracks total installment debt load and estimates monthly EMI commitments." />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="activeCreditAccountsCount">Total Active Credit Accounts</Label>
                  <Input id="activeCreditAccountsCount" type="number" min={0} {...register('activeCreditAccountsCount')} />
                  <FieldReason text="Measures overall credit portfolio breadth across cards and loans." />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="totalCreditLimitEstimate">Combined Card Credit Limit Estimate (₹)</Label>
                  <Input id="totalCreditLimitEstimate" type="number" min={0} {...register('totalCreditLimitEstimate')} />
                  <FieldReason text="Seeds your Credit Utilization baseline so you can spot >30% usage immediately." />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="totalCardBalanceEstimate">Current Card Balance Estimate (₹)</Label>
                  <Input id="totalCardBalanceEstimate" type="number" min={0} {...register('totalCardBalanceEstimate')} />
                  <FieldReason text="Paired with your credit limit to compute your initial utilization ratio." />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="recentInquiries">Recent Credit Applications / Inquiries (Last 12 Months)</Label>
                  <Input id="recentInquiries" type="number" min={0} max={30} {...register('recentInquiries')} />
                  <FieldReason text="Evaluates inquiry frequency—too many rapid applications can temporarily signal higher credit demand." />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" size="lg" disabled={submitting}>
                  {submitting ? 'Building Your Dashboard...' : 'Complete Setup & Open Dashboard'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
