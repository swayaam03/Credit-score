import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  FileText,
  Lock,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { getApiErrorMessage } from '@/services/api';
import { CreditBoostLogo } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function LandingPage() {
  const { user, loginAsDemo } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemo = async () => {
    try {
      setDemoLoading(true);
      await loginAsDemo();
      toast.success('Welcome to the CreditBoost Demo Account!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F2F1] text-[#17191D] dark:bg-[#0D1017] dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#E8E9E8] bg-[#F1F2F1]/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#0D1017]/90">
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <CreditBoostLogo />

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-full px-3 py-1.5 text-xs font-medium text-[#777D85] hover:bg-white hover:text-[#17191D] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer transition"
            >
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            {user ? (
              <Link to={user.onboardingCompleted ? '/dashboard' : '/onboarding'}>
                <Button variant="navy">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button variant="navy">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-[1380px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="rounded-[28px] border border-[#E8E9E8] bg-white p-8 sm:p-12 lg:p-14 shadow-sm dark:border-slate-800 dark:bg-[#151922]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <Badge variant="blue" className="px-3 py-1 text-xs">
                Smart Credit Health & Improvement Platform
              </Badge>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-[#17191D] dark:text-white">
                Understand Your Credit Health. Build Stronger Habits Every Month.
              </h1>
              <p className="max-w-2xl text-base sm:text-lg text-[#777D85] dark:text-slate-300 leading-relaxed">
                CreditBoost diagnoses utilization pressure, tracks EMI and card due dates, simulates balance payoffs,
                and generates transparent personalized recommendations—without ever asking for bank passwords or card
                credentials.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  size="lg"
                  variant="navy"
                  onClick={handleDemo}
                  disabled={demoLoading}
                >
                  <Sparkles className="h-4 w-4" />
                  {demoLoading ? 'Launching Demo...' : 'Explore Live Demo Account'}
                </Button>
                <Link to="/register">
                  <Button size="lg" variant="outline">
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs sm:text-sm text-[#777D85] dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-[#29A66F]" /> Zero Bank Passwords Required
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#4267E8]" /> Transparent Illustrative Scoring Model
                </span>
              </div>
            </div>

            {/* Preview Card inspired by reference */}
            <div className="lg:col-span-5">
              <div className="insights-gradient-card rounded-[24px] p-6 sm:p-7 text-white shadow-xl space-y-5 relative overflow-hidden">
                <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-[28px] border-[10px] border-white/25 rotate-12" />
                <div className="flex items-center justify-between relative z-10">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/80 font-semibold">
                      Illustrative Credit Health
                    </p>
                    <p className="font-display text-4xl font-extrabold text-white mt-1 tabular-nums">
                      688 <span className="text-sm font-medium text-white/75">/ 900</span>
                    </p>
                  </div>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                    +14 pts trend
                  </span>
                </div>

                <div className="space-y-2.5 relative z-10">
                  {[
                    { label: 'Payment History', pct: '92%', status: 'Healthy' },
                    { label: 'Credit Utilization', pct: '40.0%', status: 'Actionable' },
                    { label: 'Credit History Length', pct: '2.3 yrs', status: 'Growing' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl bg-white/14 backdrop-blur-xs px-4 py-3 flex items-center justify-between"
                    >
                      <span className="text-sm text-white/90">{item.label}</span>
                      <div className="text-right tabular-nums">
                        <span className="text-sm font-bold text-white">{item.pct}</span>
                        <span className="ml-2 text-xs text-white/80">{item.status}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="relative z-10 text-[11px] text-white/80 leading-relaxed border-t border-white/20 pt-3">
                  Note: Scores displayed in CreditBoost are simulated educational estimates—not official CIBIL or
                  bureau reports.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-[1380px] px-4 pb-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#17191D] dark:text-white">
            Everything You Need to Build Stronger Credit Habits
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#777D85] dark:text-slate-400">
            Designed with clarity, transparent math, and actionable workflows from day one.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: 'Personalized Recommendation Engine',
              desc: 'Identifies high utilization, overdue bills, inquiry spikes, and EMI burden with step-by-step prioritized actions.',
              tone: 'bg-[#E5EDFF] text-[#4267E8]',
            },
            {
              icon: CreditCard,
              title: 'Interactive Utilization Simulator',
              desc: 'Track per-card and overall credit utilization and simulate how paying down balances impacts your ratio.',
              tone: 'bg-[#E1F3E9] text-[#29A66F]',
            },
            {
              icon: CalendarCheck,
              title: 'Payment & EMI Reminder System',
              desc: 'Monitor upcoming, due-soon, and overdue obligations with instant status updates and dashboard alerts.',
              tone: 'bg-[#FBE9D8] text-[#E6A447]',
            },
            {
              icon: Activity,
              title: 'Transparent Score Analysis',
              desc: 'Inspect factor-by-factor contributions and customize educational model weights to see how factors interact.',
              tone: 'bg-[#E5EDFF] text-[#4267E8]',
            },
            {
              icon: TrendingUp,
              title: 'Credit Progress & Milestones',
              desc: 'Separate recorded activity from illustrative projections while earning habit-building milestones.',
              tone: 'bg-[#F9E6EE] text-[#E16B79]',
            },
            {
              icon: FileText,
              title: 'Educational PDF Credit Report',
              desc: 'Review your complete credit summary and export a clean educational PDF report anytime.',
              tone: 'bg-[#E1F3E9] text-[#29A66F]',
            },
          ].map(({ icon: Icon, title, desc, tone }) => (
            <div key={title} className="fintech-card fintech-card-hover p-6">
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#17191D] dark:text-white">{title}</h3>
              <p className="mt-2 text-sm text-[#777D85] dark:text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
