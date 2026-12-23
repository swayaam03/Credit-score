import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  ChevronDown,
  CreditCard,
  FileText,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
  ArrowUpRight,
  CalendarClock,
  Activity,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { authService } from '@/services/authService';
import { dashboardService } from '@/services/dashboardService';
import { getApiErrorMessage } from '@/services/api';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/utilities/formatters';
import type { DashboardResponse, NotificationItem } from '@/types';

const PRIMARY_NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview' },
  { to: '/analysis', label: 'Credit Health' },
  { to: '/utilization', label: 'My Accounts' },
  { to: '/payments', label: 'Payments' },
  { to: '/recommendations', label: 'Recommendations' },
  { to: '/report', label: 'Credit Reports' },
];

const SECONDARY_NAV_ITEMS = [
  { to: '/progress', label: 'Progress & Milestones', icon: Award },
  { to: '/education', label: 'Financial Education & FAQ', icon: BookOpen },
  { to: '/settings', label: 'Profile & Settings', icon: Settings },
];

export function CreditBoostLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#F4A261] via-[#E6A447] to-[#4267E8] p-[1.5px] shadow-xs">
        <div className="flex h-full w-full items-center justify-center rounded-[8.5px] bg-[#17191D]">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 17L10 11L14 14L20 7" />
            <path d="M16 7H20V11" />
          </svg>
        </div>
      </div>
      {!compact && (
        <span className="font-display text-[17px] font-bold tracking-tight text-[#17191D] dark:text-white">
          CreditBoost
        </span>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout, setSession } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dashboardCache, setDashboardCache] = useState<DashboardResponse | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [resettingDemo, setResettingDemo] = useState(false);

  useEffect(() => {
    let active = true;
    dashboardService
      .getDashboard()
      .then((res) => {
        if (active) {
          setNotifications(res.notifications || []);
          setDashboardCache(res);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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

  const initials = useMemo(() => {
    const clean = (user?.name || 'U').replace(/\(Demo\)/gi, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }, [user?.name]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const pages = [...PRIMARY_NAV_ITEMS, ...SECONDARY_NAV_ITEMS.map(({ to, label }) => ({ to, label }))].filter((p) =>
      !q || p.label.toLowerCase().includes(q)
    );
    const accounts = (dashboardCache?.accounts || [])
      .filter((a) => !q || a.lenderName.toLowerCase().includes(q) || a.accountType.toLowerCase().includes(q))
      .slice(0, 4);
    const payments = (dashboardCache?.payments || [])
      .filter((p) => !q || p.title.toLowerCase().includes(q))
      .slice(0, 4);
    const recs = (dashboardCache?.recommendations || [])
      .filter((r) => !q || r.title.toLowerCase().includes(q))
      .slice(0, 4);

    return { pages, accounts, payments, recs };
  }, [searchQuery, dashboardCache]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F2F1] text-[#17191D] dark:bg-[#0D1017] dark:text-slate-100">
      {/* Sleek Horizontal Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E8E9E8]/90 bg-[#F1F2F1]/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0D1017]/90">
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E9E8] bg-white text-[#17191D] hover:bg-[#F7F8F7] dark:border-slate-800 dark:bg-[#151922] dark:text-slate-200 cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <Link to="/dashboard" className="shrink-0">
              <CreditBoostLogo />
            </Link>
          </div>

          {/* Center: Pill Navigation */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full bg-white/75 p-1 border border-[#E8E9E8] shadow-2xs dark:bg-[#151922] dark:border-slate-800">
            {PRIMARY_NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#17191D] text-white shadow-xs dark:bg-white dark:text-[#17191D]'
                      : 'text-[#777D85] hover:text-[#17191D] hover:bg-[#F1F2F1]/70 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Search, Notifications, Avatar Dropdown */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(true);
                setNotifOpen(false);
                setProfileOpen(false);
              }}
              aria-label="Search platform"
              title="Search (Ctrl+K)"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E9E8] bg-white text-[#17191D] shadow-2xs transition hover:border-[#D4D6D4] hover:bg-[#FAFAFA] dark:border-slate-800 dark:bg-[#151922] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E9E8] bg-white text-[#17191D] shadow-2xs transition hover:border-[#D4D6D4] hover:bg-[#FAFAFA] dark:border-slate-800 dark:bg-[#151922] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E16B79] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E16B79]" />
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 z-40 mt-2.5 w-80 sm:w-96 rounded-[20px] border border-[#E8E9E8] bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-[#151922] animate-page-in">
                    <div className="flex items-center justify-between pb-3 border-b border-[#EFEFEF] dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-[#17191D] dark:text-white">Alerts & Reminders</h4>
                        {notifications.length > 0 && (
                          <Badge variant="danger">{notifications.length} unread</Badge>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-medium text-[#777D85] hover:text-[#17191D] dark:text-slate-400 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-[#777D85] dark:text-slate-400">
                          All clear! No urgent payment or utilization alerts.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            to={n.link}
                            onClick={() => setNotifOpen(false)}
                            className={`block rounded-2xl border p-3 transition hover:-translate-y-0.5 ${
                              n.type === 'danger'
                                ? 'border-[#F2CFD9] bg-[#F9E6EE]/60 dark:border-[#E16B79]/30 dark:bg-[#E16B79]/10'
                                : 'border-[#F5D9BC] bg-[#FBE9D8]/60 dark:border-[#E6A447]/30 dark:bg-[#E6A447]/10'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-[#17191D] dark:text-white">{n.title}</p>
                              <ArrowUpRight className="h-3.5 w-3.5 text-[#777D85]" />
                            </div>
                            <p className="mt-0.5 text-xs text-[#5B6068] dark:text-slate-300">{n.message}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Profile Avatar & Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                aria-label="User profile menu"
                className="flex items-center gap-1.5 rounded-full border border-[#E8E9E8] bg-white p-1 pr-2.5 shadow-2xs transition hover:border-[#D4D6D4] dark:border-slate-800 dark:bg-[#151922] cursor-pointer"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#4267E8] to-[#29A66F] text-[11px] font-bold text-white">
                  {initials}
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#777D85]" />
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 z-40 mt-2.5 w-68 rounded-[20px] border border-[#E8E9E8] bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-[#151922] animate-page-in">
                    <div className="rounded-2xl bg-[#F7F8F7] p-3 dark:bg-slate-800/60">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-[#17191D] dark:text-white">{user?.name}</p>
                        {user?.isDemo && <Badge variant="blue">Demo</Badge>}
                      </div>
                      <p className="truncate text-xs text-[#777D85] dark:text-slate-400">{user?.email}</p>
                    </div>

                    <div className="mt-2 space-y-0.5">
                      {SECONDARY_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                        <Link
                          key={to}
                          to={to}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#17191D] hover:bg-[#F1F2F1] dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Icon className="h-4 w-4 text-[#777D85]" />
                          <span>{label}</span>
                        </Link>
                      ))}

                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-[#17191D] hover:bg-[#F1F2F1] dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          {theme === 'light' ? (
                            <Moon className="h-4 w-4 text-[#777D85]" />
                          ) : (
                            <Sun className="h-4 w-4 text-[#777D85]" />
                          )}
                          {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                        </span>
                        <span className="text-[11px] text-[#777D85] capitalize">{theme}</span>
                      </button>

                      {user?.isDemo && (
                        <button
                          type="button"
                          onClick={handleResetDemo}
                          disabled={resettingDemo}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#4267E8] hover:bg-[#E5EDFF]/60 dark:text-blue-400 dark:hover:bg-[#4267E8]/15 transition-colors cursor-pointer"
                        >
                          <RotateCcw className={`h-4 w-4 ${resettingDemo ? 'animate-spin' : ''}`} />
                          <span>{resettingDemo ? 'Resetting Demo...' : 'Reset Demo Data'}</span>
                        </button>
                      )}
                    </div>

                    <div className="mt-2 border-t border-[#EFEFEF] pt-2 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#C24557] hover:bg-[#F9E6EE]/70 dark:text-[#F49AA5] dark:hover:bg-[#E16B79]/15 transition-colors cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E8E9E8] bg-white px-4 py-4 dark:border-slate-800 dark:bg-[#151922] animate-page-in">
            <div className="grid grid-cols-2 gap-1.5">
              {PRIMARY_NAV_ITEMS.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-full px-3.5 py-2 text-center text-xs font-semibold transition ${
                      isActive
                        ? 'bg-[#17191D] text-white dark:bg-white dark:text-[#17191D]'
                        : 'bg-[#F7F8F7] text-[#5B6068] dark:bg-slate-800 dark:text-slate-300'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#EFEFEF] pt-3 dark:border-slate-800">
              {SECONDARY_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E9E8] px-3 py-1.5 text-xs font-medium text-[#5B6068] dark:border-slate-700 dark:text-slate-300"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div className="fixed inset-0 bg-[#17191D]/40 backdrop-blur-[2px]" onClick={() => setSearchOpen(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-[22px] border border-[#E8E9E8] bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-[#151922] animate-page-in">
            <div className="flex items-center gap-2.5 border-b border-[#EFEFEF] pb-3 dark:border-slate-800">
              <Search className="h-4 w-4 text-[#777D85]" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pages, accounts, payments, or recommendations..."
                className="w-full bg-transparent text-sm text-[#17191D] placeholder:text-[#9BA1A8] focus:outline-none dark:text-white"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-[#F1F2F1] text-[#777D85] dark:bg-slate-800 cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="mt-3 max-h-80 space-y-4 overflow-y-auto">
              {searchResults.pages.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#9BA1A8]">Pages</p>
                  <div className="mt-1 space-y-1">
                    {searchResults.pages.map((p) => (
                      <button
                        key={p.to}
                        type="button"
                        onClick={() => {
                          navigate(p.to);
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium text-[#17191D] hover:bg-[#F7F8F7] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Activity className="h-3.5 w-3.5 text-[#4267E8]" />
                          {p.label}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#9BA1A8]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.accounts.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#9BA1A8]">My Accounts</p>
                  <div className="mt-1 space-y-1">
                    {searchResults.accounts.map((acc) => (
                      <button
                        key={acc._id}
                        type="button"
                        onClick={() => {
                          navigate('/utilization');
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-[#F7F8F7] dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span className="flex items-center gap-2 text-[#17191D] dark:text-slate-200">
                          <CreditCard className="h-3.5 w-3.5 text-[#29A66F]" />
                          {acc.lenderName}
                        </span>
                        <span className="text-xs font-semibold tabular-nums text-[#777D85]">
                          {formatCurrency(acc.outstandingBalance)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.payments.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#9BA1A8]">Payments</p>
                  <div className="mt-1 space-y-1">
                    {searchResults.payments.map((pay) => (
                      <button
                        key={pay._id}
                        type="button"
                        onClick={() => {
                          navigate('/payments');
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-[#F7F8F7] dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span className="flex items-center gap-2 text-[#17191D] dark:text-slate-200">
                          <CalendarClock className="h-3.5 w-3.5 text-[#E6A447]" />
                          {pay.title}
                        </span>
                        <span className="text-xs font-semibold tabular-nums text-[#777D85]">
                          {formatCurrency(pay.amount)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.recs.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#9BA1A8]">
                    Recommendations
                  </p>
                  <div className="mt-1 space-y-1">
                    {searchResults.recs.map((rec) => (
                      <button
                        key={rec._id}
                        type="button"
                        onClick={() => {
                          navigate('/recommendations');
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-[#F7F8F7] dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span className="flex items-center gap-2 truncate text-[#17191D] dark:text-slate-200">
                          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#4267E8]" />
                          <span className="truncate">{rec.title}</span>
                        </span>
                        <Badge variant={rec.priority === 'High' ? 'danger' : rec.priority === 'Medium' ? 'warning' : 'blue'}>
                          {rec.priority}
                        </Badge>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.pages.length === 0 &&
                searchResults.accounts.length === 0 &&
                searchResults.payments.length === 0 &&
                searchResults.recs.length === 0 && (
                  <p className="py-6 text-center text-xs text-[#777D85]">No matching items found.</p>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-1 mx-auto w-full max-w-[1380px] px-4 py-6 sm:px-6 lg:px-8 animate-page-in">
        {children}
      </main>

      {/* Subtle Footer */}
      <footer className="mx-auto w-full max-w-[1380px] px-4 py-5 sm:px-6 lg:px-8 border-t border-[#E8E9E8]/70 dark:border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#777D85] dark:text-slate-500">
        <span>CreditBoost — Smart Credit Health & Improvement Platform (Educational Simulation)</span>
        <div className="flex items-center gap-4">
          <Link to="/progress" className="hover:text-[#17191D] dark:hover:text-slate-300">Progress</Link>
          <Link to="/education" className="hover:text-[#17191D] dark:hover:text-slate-300">Learn & FAQ</Link>
          <Link to="/report" className="hover:text-[#17191D] dark:hover:text-slate-300 flex items-center gap-1">
            <FileText className="h-3 w-3" /> Credit Report
          </Link>
        </div>
      </footer>
    </div>
  );
}
