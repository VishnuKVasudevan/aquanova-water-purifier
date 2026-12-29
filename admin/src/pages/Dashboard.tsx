import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingCart,
  Users,
  Wrench,
  ArrowRight,
  Package,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { formatINR, formatTimeAgo } from '../lib/dataService';
import type { Order, Product, ServiceBooking, UserProfile } from '../types';

const PIE_COLORS = ['#0284c7', '#0d9488', '#6366f1', '#f59e0b', '#ec4899'];

interface DashboardProps {
  orders: Order[];
  dealers: UserProfile[];
  bookings: ServiceBooking[];
  products: Product[];
}

export function Dashboard({ orders, dealers, bookings, products }: DashboardProps) {
  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const dealerRevenue = orders
      .filter((o) => o.role === 'dealer' && o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const pendingDealers = dealers.filter((d) => d.dealerStatus === 'pending').length;
    const openTickets = bookings.filter(
      (b) => b.status !== 'completed' && b.status !== 'cancelled'
    ).length;

    return { totalRevenue, dealerRevenue, pendingDealers, openTickets };
  }, [orders, dealers, bookings]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [products]);

  const revenueByChannel = useMemo(() => {
    const customer = orders
      .filter((o) => o.role === 'customer' && o.status !== 'cancelled')
      .reduce((s, o) => s + o.total, 0);
    const dealer = orders
      .filter((o) => o.role === 'dealer' && o.status !== 'cancelled')
      .reduce((s, o) => s + o.total, 0);
    return [
      { channel: 'Customer (Retail)', revenue: customer },
      { channel: 'Dealer (Bulk)', revenue: dealer },
    ];
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Operations Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time overview of customer orders, dealer bulk orders, and service tickets.
          </p>
        </div>
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-700"
        >
          Manage Orders <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatINR(stats.totalRevenue)}
          subtitle={`Wholesale: ${formatINR(stats.dealerRevenue)}`}
          icon={IndianRupee}
          accent="emerald"
        />
        <StatCard
          title="Total Orders"
          value={String(orders.length)}
          subtitle={`${orders.filter((o) => o.status === 'placed').length} awaiting confirmation`}
          icon={ShoppingCart}
          accent="sky"
        />
        <StatCard
          title="Pending Dealers"
          value={String(stats.pendingDealers)}
          subtitle={`${dealers.filter((d) => d.dealerStatus === 'approved').length} approved partners`}
          icon={Users}
          accent="violet"
        />
        <StatCard
          title="Open Service Tickets"
          value={String(stats.openTickets)}
          subtitle={`${products.length} catalog SKUs active`}
          icon={Wrench}
          accent="amber"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold">Revenue by Sales Channel</h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Retail customer checkout vs. approved dealer bulk orders (INR)
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByChannel}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="channel" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Bar dataKey="revenue" fill="#0284c7" radius={[8, 8, 0, 0]} maxBarSize={90} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Catalog Mix</h2>
            <Package className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
            {products.length} total items across 5 categories
          </p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {categoryData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                />
                <span className="text-slate-600 dark:text-slate-300">
                  {d.name} ({d.count})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Live Orders */}
      <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold">Recent Orders</h2>
          <Link to="/orders" className="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400">
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Buyer</th>
                <th className="px-5 py-3">Channel</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold">{o.orderNumber}</td>
                  <td className="px-5 py-3.5">
                    <div className="font-medium">{o.businessName || o.userName}</div>
                    <div className="text-xs text-slate-500">{o.items.length} line item(s)</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={o.role} />
                  </td>
                  <td className="px-5 py-3.5 font-semibold">{formatINR(o.total)}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{formatTimeAgo(o.createdAt)}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    No orders yet. Place one from the mobile app to see it appear live!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
