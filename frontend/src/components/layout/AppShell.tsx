import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Bell,
  BookOpen,
  CalendarClock,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { authService, } from '@/services/authService';
import { dashboardService } from '@/services/dashboardService';
import { getApiErrorMessage } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { NotificationItem } from '@/types';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analysis', label: 'Score Analysis', icon: Activity },
  { to: '/recommendations', label: 'Recommendations', icon: Sparkles },
  { to: '/utilization', label: 'Utilization Tracker', icon: CreditCard },
  { to: '/payments', label: 'Payment Reminders', icon: CalendarClock },
  { to: '/progress', label: 'Progress Tracker', icon: Award },
  { to: '/report', label: 'Credit Report', icon: FileText },
  { to: '/education', label: 'Learn & FAQ', icon: BookOpen },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout, setSession } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [resettingDemo, setResettingDemo] = useState(false);

  useEffect(() => {
    let active = true;
    dashboardService
      .getDashboard()
      .then((res) => {
        if (active) setNotifications(res.notifications || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Signed out securely.');
    navigate('/login');
  };

  const handleResetDemo = async () => {
    try {
      setResettingDemo(true);
      const res = await authService.resetDemo();
      setSession(res.token, res.user);
      toast.success('Demo workspace restored to initial sample data.');
      window.location.reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setResettingDemo(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1D3A] text-slate-100">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <Link to="/dashboard" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/30">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white">CreditBoost</span>
            <p className="text-[10px] uppercase tracking-wider text-blue-300 font-semibold">Smart Credit Health</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                  : 'text-slate-300 hover:bg-white/8 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3">
        {user?.isDemo && (
          <div className="rounded-xl bg-blue-950/70 border border-blue-700/50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-200">Demo Mode Active</span>
              <Badge variant="blue" className="text-[10px]">Sample</Badge>
            </div>
            <p className="mt-1 text-[11px] text-slate-300">
              All changes persist in MongoDB. Reset anytime.
            </p>
            <button
              type="button"
              onClick={handleResetDemo}
              disabled={resettingDemo}
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {resettingDemo ? 'Resetting...' : 'Reset Demo Data'}
            </button>
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070d1a]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-66 shrink-0 border-r border-slate-200/60 dark:border-slate-800/80">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 sm:px-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                CreditBoost Platform
              </span>
              <Badge variant="blue">Educational Model</Badge>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notification Center */}
            <div className="relative">
              <Button
                variant="outline"
                size="icon"
                aria-label="Notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                    {notifications.length}
                  </span>
                )}
              </Button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 z-40 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Alerts & Reminders ({notifications.length})
                      </h4>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                          All clear! No urgent payment or utilization alerts.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            to={n.link}
                            onClick={() => setNotifOpen(false)}
                            className={`block rounded-xl border p-3 transition hover:shadow-xs ${
                              n.type === 'danger'
                                ? 'border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/30'
                                : 'border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30'
                            }`}
                          >
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</p>
                            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <Button variant="outline" size="icon" onClick={toggleTheme} aria-label="Toggle color theme">
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>

            <Button variant="ghost" size="sm" onClick={handleLogout} className="hidden sm:inline-flex">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
