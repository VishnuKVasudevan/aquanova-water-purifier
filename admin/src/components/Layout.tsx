import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Droplets,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Wrench,
  Moon,
  Sun,
  Menu,
  X,
  Radio,
} from 'lucide-react';
import { isFirebaseConfigured } from '../lib/firebase';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/dealers', label: 'Dealers', icon: Users },
  { to: '/service-desk', label: 'Service Desk', icon: Wrench },
  { to: '/catalog', label: 'Catalog (55)', icon: Package },
];

interface LayoutProps {
  children: ReactNode;
  dark: boolean;
  onToggleDark: () => void;
  pendingOrders: number;
  pendingDealers: number;
  openTickets: number;
}

export function Layout({
  children,
  dark,
  onToggleDark,
  pendingOrders,
  pendingDealers,
  openTickets,
}: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const badgeCount = (path: string) => {
    if (path === '/orders') return pendingOrders;
    if (path === '/dealers') return pendingDealers;
    if (path === '/service-desk') return openTickets;
    return 0;
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-sm">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight">AquaNova</span>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Admin Operations
              </span>
            </div>
          </div>
          <button
            className="rounded-lg p-1 text-slate-500 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const count = badgeCount(to);
            return (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4.5 w-4.5" />
                  {label}
                </span>
                {count > 0 && (
                  <span className="rounded-full bg-sky-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {count}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/70">
            <div className="flex items-center gap-2 font-semibold">
              <Radio
                className={`h-3.5 w-3.5 ${
                  isFirebaseConfigured ? 'text-emerald-500 animate-pulse' : 'text-amber-500'
                }`}
              />
              <span>{isFirebaseConfigured ? 'Firestore Live Sync' : 'Local Wi-Fi Live Sync'}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {isFirebaseConfigured
                ? 'Connected to Firebase real-time listeners.'
                : 'Orders from Expo Go sync live on the same Wi-Fi.'}
            </p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm sm:px-6 dark:border-slate-800 dark:bg-slate-900/90">
          <button
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex dark:text-slate-400">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            <span>Auto-refreshing live orders, dealers & service tickets</span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <button
              onClick={onToggleDark}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              aria-label="Toggle dark mode"
            >
              {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
                A
              </div>
              <span className="text-xs font-semibold">Admin</span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
