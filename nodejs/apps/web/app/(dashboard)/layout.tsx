'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/components/theme-provider';
import {
  LayoutDashboard,
  Clock,
  BarChart3,
  Users,
  LogOut,
  Moon,
  Sun,
  Monitor,
} from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, isManager, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) {
    return null;
  }

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Sessions', href: '/sessions', icon: Clock },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    ...(isManager ? [{ name: 'Manager', href: '/manager', icon: Users }] : []),
  ];

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const cycleTheme = () => {
    const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;

  return (
    <div className="min-h-screen bg-cream-100 dark:bg-charcoal-900">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-cream-50 dark:bg-charcoal-800 border-r border-cream-200 dark:border-charcoal-700 shadow-soft">
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-cream-200 dark:border-charcoal-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-md">
              <span className="text-charcoal-900 font-bold text-lg">R</span>
            </div>
            <h1 className="text-xl font-bold text-charcoal-900 dark:text-cream-50">
              RedGate
            </h1>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  flex items-center gap-3 px-5 py-3.5 rounded-2xl font-medium transition-all
                  ${
                    isActive
                      ? 'bg-charcoal-800 dark:bg-charcoal-700 text-cream-50 shadow-md'
                      : 'text-charcoal-600 dark:text-cream-200 hover:bg-cream-200 dark:hover:bg-charcoal-700/50'
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Menu */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-cream-200 dark:border-charcoal-700 bg-cream-50 dark:bg-charcoal-800">
          {/* User Info */}
          <div className="mb-3 px-5 py-4 rounded-2xl bg-white dark:bg-charcoal-700 shadow-soft">
            <p className="text-sm font-semibold text-charcoal-900 dark:text-cream-50">
              {user.name}
            </p>
            <p className="text-xs text-charcoal-500 dark:text-cream-300">
              @{user.username}
              {user.role === 'manager' && ' • Manager'}
            </p>
            {user.team && (
              <p className="text-xs text-charcoal-500 dark:text-cream-300 mt-1">
                Team: {user.team}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={cycleTheme}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-cream-200 dark:bg-charcoal-700 hover:bg-cream-300 dark:hover:bg-charcoal-600 text-charcoal-700 dark:text-cream-200 transition-all shadow-sm"
            >
              <ThemeIcon className="w-4 h-4" />
              <span className="text-sm capitalize">{theme}</span>
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 transition-all shadow-sm"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="pl-72">
        {/* Header */}
        <header className="h-20 bg-white dark:bg-charcoal-800 border-b border-cream-200 dark:border-charcoal-700 flex items-center justify-between px-8 shadow-soft">
          <div>
            <h2 className="text-2xl font-bold text-charcoal-900 dark:text-cream-50">
              {navigation.find((item) => {
                if (item.href === '/') return pathname === '/';
                return pathname.startsWith(item.href);
              })?.name || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-sm text-charcoal-600 dark:text-cream-300 font-medium">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
