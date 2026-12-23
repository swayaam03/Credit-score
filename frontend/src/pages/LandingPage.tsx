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
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { getApiErrorMessage } from '@/services/api';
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
    <div className="min-h-screen bg-white text-slate-900 dark:bg-[#070d1a] dark:text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur-md sticky top-0 z-30 dark:border-slate-800 dark:bg-[#070d1a]/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-[#0B1D3A] dark:text-white">
              CreditBoost
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            {user ? (
              <Link to={user.onboardingCompleted ? '/dashboard' : '/onboarding'}>
                <Button>Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button>Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="navy-gradient text-white relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <Badge className="bg-blue-500/20 text-blue-200 border border-blue-400/30 px-3 py-1">
                Smart Credit Health & Improvement Platform
              </Badge>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
                Understand Your Credit Health. Take Smarter Action Every Month.
              </h1>
              <p className="max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
                CreditBoost helps you diagnose utilization pressure, stay ahead of EMI and credit card due dates,
                simulate balance payoffs, and follow personalized, transparent recommendations—without connecting
                sensitive banking credentials.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  size="lg"
                  onClick={handleDemo}
                  disabled={demoLoading}
                  className="bg-blue-500 hover:bg-blue-400 text-white shadow-lg shadow-blue-600/30"
                >
                  <Sparkles className="h-4 w-4" />
                  {demoLoading ? 'Launching Demo...' : 'Explore Live Demo Account'}
                </Button>
                <Link to="/register">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/25 bg-white/10 text-white hover:bg-white/20"
                  >
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-3 text-xs sm:text-sm text-blue-200">
                <span className="flex items-center gap-1.5">
                  <Lock className="h-4 w-4" /> Zero Bank Passwords Required
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> Transparent Illustrative Scoring Model
                </span>
              </div>
            </div>

            {/* Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md shadow-2xl space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
                      Illustrative Credit Health
                    </p>
                    <p className="text-3xl font-extrabold text-white mt-1">
                      688 <span className="text-sm font-normal text-blue-200">/ 900</span>
                    </p>
                  </div>
                  <Badge className="bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                    +14 pts trend
                  </Badge>
                </div>

                <div className="space-y-3">
                  {[
                    { label: 'Payment History', pct: '92%', status: 'Helping' },
                    { label: 'Credit Utilization', pct: '40.0%', status: 'Actionable' },
                    { label: 'Credit History Length', pct: '2.3 yrs', status: 'Growing' },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl bg-slate-950/35 p-3 flex items-center justify-between">
                      <span className="text-sm text-slate-200">{item.label}</span>
                      <div className="text-right">
                        <span className="text-sm font-bold text-white">{item.pct}</span>
                        <span className="ml-2 text-xs text-blue-300">{item.status}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-slate-300 leading-relaxed border-t border-white/10 pt-3">
                  Note: Scores displayed in CreditBoost are simulated educational estimates—not official CIBIL or
                  bureau reports.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1D3A] dark:text-white">
            Everything You Need to Build Stronger Credit Habits
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Designed with clarity, transparent math, and actionable workflows from day one.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: 'Personalized Recommendation Engine',
              desc: 'Identifies high utilization, overdue bills, inquiry spikes, and EMI burden with step-by-step prioritized actions.',
            },
            {
              icon: CreditCard,
              title: 'Interactive Utilization Simulator',
              desc: 'Track per-card and overall credit utilization and simulate how paying down balances impacts your ratio.',
            },
            {
              icon: CalendarCheck,
              title: 'Payment & EMI Reminder System',
              desc: 'Monitor upcoming, due-soon, and overdue obligations with instant status updates and dashboard alerts.',
            },
            {
              icon: Activity,
              title: 'Transparent Score Analysis',
              desc: 'Inspect factor-by-factor contributions and customize educational model weights to see how factors interact.',
            },
            {
              icon: TrendingUp,
              title: 'Credit Progress & Milestones',
              desc: 'Separate recorded activity from illustrative projections while earning habit-building milestones.',
            },
            {
              icon: FileText,
              title: 'Educational PDF Credit Report',
              desc: 'Review your complete credit summary and export a clean educational PDF report anytime.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="fintech-card rounded-2xl p-6 transition hover:-translate-y-0.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
