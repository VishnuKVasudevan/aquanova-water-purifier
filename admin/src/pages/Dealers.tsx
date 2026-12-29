import { useState } from 'react';
import { Building2, CheckCircle2, XCircle, Mail, Phone, FileBadge } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { formatTimeAgo, updateDealerStatus } from '../lib/dataService';
import type { DealerStatus, UserProfile } from '../types';

export function Dealers({ dealers }: { dealers: UserProfile[] }) {
  const [tab, setTab] = useState<'all' | DealerStatus>('all');
  const [busyUid, setBusyUid] = useState<string | null>(null);

  const visible = dealers.filter((d) => (tab === 'all' ? true : d.dealerStatus === tab));

  const handleAction = async (uid: string, status: DealerStatus) => {
    setBusyUid(uid);
    try {
      await updateDealerStatus(uid, status);
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dealer Approvals</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Review B2B wholesale dealer registrations and approve or reject access.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((t) => {
          const count =
            t === 'all' ? dealers.length : dealers.filter((d) => d.dealerStatus === t).length;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${
                tab === t
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {t} ({count})
            </button>
          );
        })}
      </div>

      {/* Cards grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {visible.map((d) => (
          <div
            key={d.uid}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {d.businessName || d.name}
                    </h3>
                    <p className="text-xs text-slate-500">Contact: {d.name}</p>
                  </div>
                </div>
                <StatusBadge status={d.dealerStatus || 'pending'} />
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" /> {d.email}
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400" /> {d.phone}
                </div>
                <div className="flex items-center gap-2">
                  <FileBadge className="h-3.5 w-3.5 text-slate-400" /> GST:{' '}
                  <span className="font-mono font-semibold">{d.gstNumber || 'Not provided'}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
              <span className="text-[11px] text-slate-400">
                Applied {formatTimeAgo(d.createdAt)}
              </span>
              <div className="flex items-center gap-2">
                {d.dealerStatus !== 'rejected' && (
                  <button
                    disabled={busyUid === d.uid}
                    onClick={() => handleAction(d.uid, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                )}
                {d.dealerStatus !== 'approved' && (
                  <button
                    disabled={busyUid === d.uid}
                    onClick={() => handleAction(d.uid, 'approved')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-700">
            No dealers in this status category.
          </div>
        )}
      </div>
    </div>
  );
}
