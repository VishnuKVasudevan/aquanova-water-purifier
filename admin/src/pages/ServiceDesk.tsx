import { useState } from 'react';
import { Calendar, Clock, MapPin, Phone, UserCheck } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { formatTimeAgo, updateServiceBooking } from '../lib/dataService';
import type { ServiceBooking, ServiceStatus } from '../types';

const STATUS_OPTIONS: ServiceStatus[] = [
  'requested',
  'scheduled',
  'in_progress',
  'completed',
  'cancelled',
];

const TECHNICIANS = [
  'Arjun Deshmukh',
  'Sandeep Kumar',
  'Karthik Reddy',
  'Rakesh Yadav',
  'Imran Sheikh',
];

export function ServiceDesk({ bookings }: { bookings: ServiceBooking[] }) {
  const [filter, setFilter] = useState<'all' | ServiceStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = bookings.filter((b) => (filter === 'all' ? true : b.status === filter));

  const patchTicket = async (
    id: string,
    patch: { status?: ServiceStatus; technicianName?: string }
  ) => {
    setBusyId(id);
    try {
      await updateServiceBooking(id, patch);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Service Desk</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage installations, filter replacements, repairs, and AMC requests.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', ...STATUS_OPTIONS] as const).map((s) => {
          const count = s === 'all' ? bookings.length : bookings.filter((b) => b.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                filter === s
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {s.replace(/_/g, ' ')} ({count})
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {visible.map((b) => (
          <div
            key={b.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400">
                    {b.ticketNumber}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold dark:bg-slate-800">
                    {b.serviceType}
                  </span>
                  <StatusBadge status={b.status} />
                  <span className="text-[11px] text-slate-400">{formatTimeAgo(b.createdAt)}</span>
                </div>

                <div>
                  <h3 className="text-base font-semibold">{b.productModel}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{b.issueNotes}</p>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                    <Phone className="h-3.5 w-3.5" /> {b.userName} ({b.userPhone})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> {b.preferredDate}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> {b.timeSlot}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" /> {b.address}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
                <label className="flex items-center gap-2 text-xs text-slate-500">
                  <UserCheck className="h-3.5 w-3.5" />
                  <select
                    disabled={busyId === b.id}
                    value={b.technicianName || ''}
                    onChange={(e) =>
                      patchTicket(b.id, {
                        technicianName: e.target.value,
                        status: b.status === 'requested' && e.target.value ? 'scheduled' : b.status,
                      })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="">Assign technician...</option>
                    {TECHNICIANS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

                <select
                  disabled={busyId === b.id}
                  value={b.status}
                  onChange={(e) => patchTicket(b.id, { status: e.target.value as ServiceStatus })}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-800"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-700">
            No service tickets match this filter.
          </div>
        )}
      </div>
    </div>
  );
}
