import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Database,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/lib/theme';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/primitives';
import { PwaControls } from '@/components/common/PwaControls';
import type { Course } from '@/types';

const YEARS = [1, 2, 3, 4, 5, 6];

export function AppShell() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [courses, setCourses] = useState<Course[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api
      .get<{ courses: Course[] }>('/courses')
      .then((res) => setCourses(res.courses))
      .catch(() => {});
  }, []);

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    navigate(`/questions?search=${encodeURIComponent(q)}`);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-card">
      {/* Minimal Header */}
      <div className="px-5 pt-5 pb-4">
        <p className="text-[11px] font-medium text-muted-foreground">Workspace</p>
        <p className="font-display text-[19px] font-extrabold tracking-tight text-foreground mt-0.5">
          SE-file<span className="text-[#6624D4]">.</span>
        </p>
      </div>

      {/* Focused Clean Navigation: Home + 6 Years */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3.5 py-1">
        <NavLink
          to="/"
          end
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all',
              isActive
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
            )
          }
        >
          <Home className="h-[17px] w-[17px] shrink-0" />
          <span>Home</span>
        </NavLink>

        <div className="pt-5 pb-1.5 px-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.09em] text-muted-foreground/80">
            Academic Years
          </p>
        </div>

        {YEARS.map((yr) => {
          const count = courses.filter((c) => (c.year ?? 3) === yr).length;
          return (
            <NavLink
              key={yr}
              to={`/year/${yr}`}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'group flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3 min-w-0">
                    <GraduationCap className="h-[17px] w-[17px] shrink-0" />
                    <span className="truncate">Year {yr}</span>
                  </span>
                  {count > 0 && (
                    <span
                      className={cn(
                        'font-mono text-[10px] font-semibold rounded-full px-2 py-0.5 tabular-nums',
                        isActive
                          ? 'bg-[#6624D4] text-white'
                          : 'bg-secondary text-muted-foreground group-hover:text-foreground'
                      )}
                    >
                      {count}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom User + Settings + Brand Mark */}
      <div className="border-t border-border px-4 py-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-foreground">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-foreground leading-tight">
                {user?.name}
              </p>
              <p className="truncate text-[11px] text-muted-foreground leading-tight mt-0.5">
                {user?.email}
              </p>
            </div>
          </div>
          <div className="flex items-center shrink-0">
            <Button
              variant="ghost"
              size="icon-sm"
              title="Settings"
              onClick={() => {
                setMobileOpen(false);
                navigate('/settings');
              }}
            >
              <Settings className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              title="Sign out"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 px-0.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg btn-gold font-display text-xs font-extrabold">
            S
          </div>
          <span className="font-display text-[15px] font-extrabold tracking-tight text-foreground">
            SE-file<span className="text-[#6624D4]">.</span>
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-[240px] lg:flex-col border-r border-border bg-card">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -244 }}
              animate={{ x: 0 }}
              exit={{ x: -244 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-y-0 left-0 z-50 w-[240px] border-r border-border bg-card lg:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 rounded-lg p-1 text-muted-foreground hover:bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Right Area: Slim Top Bar + Spacious Canvas */}
      <div className="flex flex-1 flex-col lg:pl-[240px] min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/90 px-4 sm:px-8 backdrop-blur-md">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden shrink-0"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <form onSubmit={handleGlobalSearch} className="relative w-full max-w-md hidden sm:block">
              <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search questions or concepts..."
                className="h-9 w-full rounded-full bg-secondary/80 pl-10 pr-4 text-[13px] text-foreground placeholder:text-muted-foreground/80 border border-transparent transition-colors focus:border-border focus:bg-card focus:outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PwaControls />
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground/80 transition-colors hover:bg-secondary"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="hidden sm:flex items-center gap-2.5 rounded-full border border-border bg-card pl-1.5 pr-4 py-1">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-foreground">
                {initials}
              </div>
              <div className="text-left leading-tight">
                <p className="text-[12px] font-semibold text-foreground">{user?.name}</p>
                <p className="text-[10px] text-muted-foreground max-w-[140px] truncate">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 pb-24 lg:pb-6 sm:px-8 lg:px-10 max-w-[1600px] w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
          >
            <Outlet />
          </motion.div>
        </main>

        {/* Native App-Style Mobile Bottom Tab Bar */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-30 flex lg:hidden items-center justify-around border-t border-border bg-card/95 backdrop-blur-md px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        >
          {[
            { to: '/', label: 'Home', icon: Home, end: true },
            { to: '/year/3', label: 'Year 3', icon: GraduationCap, end: false },
            { to: '/questions', label: 'Bank', icon: Database, end: false },
            { to: '/analytics', label: 'Stats', icon: BarChart3, end: false },
            { to: '/settings', label: 'Settings', icon: Settings, end: false },
          ].map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-semibold transition-colors',
                  isActive ? 'text-[#6624D4] dark:text-[#C4B5FD]' : 'text-muted-foreground'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'flex h-7 w-10 items-center justify-center rounded-full transition-colors',
                      isActive ? 'bg-[#F1ECFE] dark:bg-[#6624D4]/25' : ''
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
