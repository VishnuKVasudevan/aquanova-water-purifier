import { useMemo, useState } from 'react';
import { Search, MapPin, CreditCard, Eye, X } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { formatINR, formatTimeAgo, updateOrderStatus } from '../lib/dataService';
import type { Order, OrderStatus } from '../types';

const STATUS_OPTIONS: OrderStatus[] = [
  'placed',
  'confirmed',
  'dispatched',
  'delivered',
  'cancelled',
];

export function Orders({ orders }: { orders: Order[] }) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'customer' | 'dealer'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selected, setSelected] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (roleFilter !== 'all' && o.role !== roleFilter) return false;
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.userName.toLowerCase().includes(q) ||
        (o.businessName || '').toLowerCase().includes(q) ||
        o.userEmail.toLowerCase().includes(q)
      );
    });
  }, [orders, search, roleFilter, statusFilter]);

  const handleStatusChange = async (order: Order, next: OrderStatus) => {
    setUpdatingId(order.id);
    try {
      await updateOrderStatus(order.id, next, order.userId);
      if (selected?.id === order.id) {
        setSelected({ ...order, status: next });
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders Management</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Live Customer retail & Dealer wholesale orders synced from Firestore.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, buyer, business, email..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-9 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'all' | 'customer' | 'dealer')}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="all">All Channels</option>
          <option value="customer">Customer (Retail)</option>
          <option value="dealer">Dealer (Bulk)</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm capitalize outline-none dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Buyer</th>
                <th className="px-5 py-3">Items</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3.5">
                    <div className="font-mono text-xs font-bold">{o.orderNumber}</div>
                    <div className="text-[11px] text-slate-500">{formatTimeAgo(o.createdAt)}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{o.businessName || o.userName}</span>
                      <StatusBadge status={o.role} />
                    </div>
                    <div className="text-xs text-slate-500">{o.userPhone}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    {o.items.reduce((acc, i) => acc + i.quantity, 0)} unit(s)
                  </td>
                  <td className="px-5 py-3.5 font-semibold">{formatINR(o.total)}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={o.paymentStatus} />
                    <div className="mt-0.5 text-[10px] text-slate-500 uppercase">
                      {o.paymentMethod === 'razorpay_test' ? 'Razorpay Test' : 'COD'}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      disabled={updatingId === o.id}
                      value={o.status}
                      onChange={(e) => handleStatusChange(o, e.target.value as OrderStatus)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold capitalize outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-800"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => setSelected(o)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    No matching orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order detail drawer/modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h2 className="font-mono text-lg font-bold">{selected.orderNumber}</h2>
                <p className="text-xs text-slate-500">
                  Placed {new Date(selected.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3.5 text-sm dark:bg-slate-800/60">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase">
                  <MapPin className="h-3.5 w-3.5" /> Delivery Address
                </div>
                <p className="mt-1.5 font-medium">{selected.businessName || selected.userName}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {selected.address.line1}, {selected.address.city}, {selected.address.state}{' '}
                  {selected.address.pincode}
                </p>
                <p className="mt-1 text-xs text-slate-500">{selected.userPhone}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 text-sm dark:bg-slate-800/60">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase">
                  <CreditCard className="h-3.5 w-3.5" /> Payment Info
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <StatusBadge status={selected.paymentStatus} />
                  <StatusBadge status={selected.role} />
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  {selected.paymentId || 'Cash on Delivery'}
                </p>
                <p className="mt-1 text-xs text-slate-500">Email: {selected.userEmail}</p>
              </div>
            </div>

            <h3 className="mt-5 mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Line Items
            </h3>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {selected.items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3 p-3">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-12 w-12 rounded-lg bg-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.sku} · {formatINR(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <div className="text-sm font-semibold">{formatINR(item.totalPrice)}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1 text-right text-sm">
              <div className="text-slate-500">Subtotal: {formatINR(selected.subtotal)}</div>
              {selected.discount > 0 && (
                <div className="text-emerald-600">
                  Discount ({selected.referralCodeUsed || 'PROMO'}): -{formatINR(selected.discount)}
                </div>
              )}
              <div className="text-lg font-bold">Total: {formatINR(selected.total)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
