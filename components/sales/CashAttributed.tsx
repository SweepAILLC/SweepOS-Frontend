'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import {
  apiClient,
  type SalesCommissionLinesResponse,
  type SalesCommissionRep,
  type SalesCommissionsResponse,
} from '@/lib/api';
import { formatApiError } from '@/lib/apiError';
import { useDateRange } from '@/contexts/DateRangeContext';

const card = 'rounded-xl border border-gray-200 dark:border-gray-700/70 bg-white/80 dark:bg-gray-900/40 p-4';
const th = 'px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400';
const thNum = `${th} text-right`;
const td = 'px-3 py-2.5 text-sm text-gray-800 dark:text-gray-200 whitespace-nowrap';
const tdNum = `${td} text-right tabular-nums`;
const input =
  'w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-2.5 py-1.5 text-sm text-gray-900 dark:text-gray-100';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const usdCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function money(cents: number | null | undefined, exact = false) {
  if (cents == null) return '—';
  return (exact ? usdCents : usd).format(cents / 100);
}

function pct(v: number | null) {
  if (v == null) return '—';
  return `${Number.isInteger(v) ? v : Number(v.toFixed(2))}%`;
}

function fmtDay(ymd: string) {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 px-3 py-2.5">
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-0.5 text-xl font-bold tabular-nums text-gray-900 dark:text-gray-100">{value}</p>
      {sub ? <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{sub}</p> : null}
    </div>
  );
}

const RATE_RE = /^\d{1,3}(\.\d{1,2})?$/;
const validRate = (v: string) => v.trim() === '' || (RATE_RE.test(v.trim()) && Number(v) <= 100);

/** Rate editor for one rep (admins). First rate covers all history; changes start today by default. */
function RateEditor({
  rep,
  today,
  onSaved,
  onCancel,
}: {
  rep: SalesCommissionRep;
  today: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const firstRate = rep.closer_pct == null && rep.setter_pct == null;
  const [closer, setCloser] = useState(rep.closer_pct == null ? '' : String(rep.closer_pct));
  const [setter, setSetter] = useState(rep.setter_pct == null ? '' : String(rep.setter_pct));
  const [mode, setMode] = useState<'all' | 'from'>(firstRate ? 'all' : 'from');
  const [from, setFrom] = useState(today);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ratesOk = validRate(closer) && validRate(setter);
  const canSave = ratesOk && (mode === 'all' || /^\d{4}-\d{2}-\d{2}$/.test(from)) && !saving;

  const save = async () => {
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      await apiClient.setSalesCommissionRate(rep.rep_user_id, {
        closer_pct: Number(closer || 0),
        setter_pct: Number(setter || 0),
        all_history: mode === 'all',
        effective_from: mode === 'from' ? from : null,
      });
      onSaved();
    } catch (e) {
      setError(formatApiError(e));
      setSaving(false);
    }
  };

  return (
    <form
      className="grid grid-cols-2 sm:grid-cols-[repeat(4,minmax(0,1fr))_auto] gap-3 items-end"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onCancel();
      }}
    >
      <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
        Closer %
        <input
          className={`${input} mt-1`}
          inputMode="decimal"
          value={closer}
          onChange={(e) => setCloser(e.target.value)}
          placeholder="0"
          aria-invalid={!validRate(closer)}
          autoFocus
        />
      </label>
      <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
        Setter %
        <input
          className={`${input} mt-1`}
          inputMode="decimal"
          value={setter}
          onChange={(e) => setSetter(e.target.value)}
          placeholder="0"
          aria-invalid={!validRate(setter)}
        />
      </label>
      <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
        Applies to
        <select className={`${input} mt-1`} value={mode} onChange={(e) => setMode(e.target.value as 'all' | 'from')}>
          <option value="all">All payments</option>
          <option value="from">Payments from…</option>
        </select>
      </label>
      <label className={`text-xs font-medium text-gray-600 dark:text-gray-400 ${mode === 'all' ? 'invisible' : ''}`}>
        Starting
        <input type="date" className={`${input} mt-1`} value={from} onChange={(e) => setFrom(e.target.value)} />
      </label>
      <div className="col-span-2 sm:col-span-1 flex gap-2">
        <button
          type="submit"
          disabled={!canSave}
          className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-3 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          Cancel
        </button>
      </div>
      <p className="col-span-full text-xs text-gray-500 dark:text-gray-400" aria-live="polite">
        {mode === 'all'
          ? 'Recalculates every past payout for this rep at these rates.'
          : 'Payments before this date keep the rate that applied then.'}
        {!ratesOk ? (
          <span className="ml-1 text-rose-600 dark:text-rose-400">Rates are 0–100, up to two decimals.</span>
        ) : null}
        {error ? <span className="ml-1 text-rose-600 dark:text-rose-400">{error}</span> : null}
      </p>
    </form>
  );
}

function Lines({ repId, start, end, version }: { repId: string; start?: string; end: string; version: number }) {
  const [data, setData] = useState<SalesCommissionLinesResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setData(null);
    setError(null);
    apiClient
      .getSalesCommissionLines({ rep_user_id: repId, start, end })
      .then((d) => {
        if (live) setData(d);
      })
      .catch((e) => {
        if (live) setError(formatApiError(e));
      });
    return () => {
      live = false;
    };
  }, [repId, start, end, version]);

  if (error) return <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>;
  if (!data) return <p className="text-sm text-gray-500 animate-pulse">Loading payments…</p>;
  if (data.lines.length === 0) return <p className="text-sm text-gray-500">No attributed payments in this range.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-xs">
        <thead>
          <tr className="text-gray-500 dark:text-gray-400">
            <th className="py-1 pr-3 text-left font-medium">Paid</th>
            <th className="py-1 pr-3 text-left font-medium">Client</th>
            <th className="py-1 pr-3 text-left font-medium">As</th>
            <th className="py-1 pr-3 text-left font-medium">Source</th>
            <th className="py-1 pr-3 text-right font-medium">Cash</th>
            <th className="py-1 pr-3 text-right font-medium">Rate</th>
            <th className="py-1 text-right font-medium">Earned</th>
          </tr>
        </thead>
        <tbody className="text-gray-700 dark:text-gray-300">
          {data.lines.map((l) => (
            <tr key={`${l.source}-${l.payment_id}-${l.role}`}>
              <td className="py-1 pr-3 whitespace-nowrap">{fmtDay(l.day)}</td>
              <td className="py-1 pr-3">
                {l.client_name}
                <span className="text-gray-400"> · closed {fmtDay(l.close_day)}</span>
              </td>
              <td className="py-1 pr-3 capitalize">{l.role}</td>
              <td className="py-1 pr-3 capitalize">{l.source}</td>
              <td className="py-1 pr-3 text-right tabular-nums">{money(l.cash_cents, true)}</td>
              <td className="py-1 pr-3 text-right tabular-nums">{pct(l.pct)}</td>
              <td className="py-1 text-right tabular-nums font-medium">{money(l.payout_cents, true)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.truncated ? (
        <p className="mt-2 text-xs text-gray-500">
          Showing the latest {data.lines.length} of {data.total} payments. Narrow the date range to see the rest.
        </p>
      ) : null}
    </div>
  );
}

/**
 * Cash collected in the page's date range from clients each rep closed or set, and the
 * commission it earns at their rates (docs/features/SALES_COMMISSIONS_PRD.md).
 */
export default function CashAttributed() {
  const { params, today } = useDateRange();
  const { start, end } = params;
  const [data, setData] = useState<SalesCommissionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  // Bumped after a rate save so an open payment list re-reads its rates.
  const [version, setVersion] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await apiClient.getSalesCommissions({ start, end }));
    } catch (e) {
      setError(formatApiError(e));
    } finally {
      setLoading(false);
    }
  }, [start, end]);

  useEffect(() => {
    void load();
  }, [load]);

  const admin = !!data?.can_edit;
  const t = data?.totals;
  const reps = data?.reps ?? [];
  const cols = admin ? 7 : 6;

  return (
    <section className={card} aria-labelledby="cash-attributed-title">
      <div className="mb-3">
        <h3 id="cash-attributed-title" className="text-base font-semibold text-gray-900 dark:text-gray-100">
          Cash attributed
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          {admin
            ? 'Cash collected in this date range from clients each rep closed or set, including payment-plan installments, and the commission it earns.'
            : 'Cash collected in this date range from clients you closed or set, and the commission it earns.'}
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {loading && !data ? <div className="h-28 rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse" /> : null}

      {data && t ? (
        <div className={`space-y-4 ${loading ? 'opacity-60 transition-opacity' : ''}`}>
          <div className={`grid gap-3 ${admin ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2'}`}>
            {admin ? (
              <>
                <Tile label="Attributed cash" value={money(t.attributed_cash_cents)} sub="Each payment counted once" />
                <Tile label="Commission payout" value={money(t.payout_cents, true)} sub="At each rep's rates" />
                <Tile
                  label="Unattributed cash"
                  value={money(t.unattributed_cash_cents)}
                  sub="From clients with no logged close yet"
                />
              </>
            ) : (
              <>
                <Tile label="Your attributed cash" value={money(t.closer_cash_cents + t.setter_cash_cents)} />
                <Tile label="Your payout" value={money(t.payout_cents, true)} />
              </>
            )}
          </div>

          {reps.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No closes logged yet. Cash shows here once a Close Survey or Call Library logs a closed deal.
            </p>
          ) : (
            <div className="overflow-x-auto -mx-4 px-4">
              <table className="min-w-full">
                <thead className="border-b border-gray-200 dark:border-gray-800">
                  <tr>
                    <th className={th}>Rep</th>
                    <th className={thNum}>Closer cash</th>
                    <th className={thNum}>Setter cash</th>
                    <th className={thNum}>Closer %</th>
                    <th className={thNum}>Setter %</th>
                    <th className={thNum}>Payout</th>
                    {admin ? (
                      <th className={th}>
                        <span className="sr-only">Rates</span>
                      </th>
                    ) : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {reps.map((r) => {
                    const isOpen = open === r.rep_user_id;
                    const isEditing = editing === r.rep_user_id;
                    const noRate = r.closer_pct == null && r.setter_pct == null;
                    return (
                      <Fragment key={r.rep_user_id}>
                        <tr className={isOpen ? 'bg-gray-50/70 dark:bg-gray-800/30' : undefined}>
                          <td className={td}>
                            <button
                              type="button"
                              onClick={() => setOpen(isOpen ? null : r.rep_user_id)}
                              aria-expanded={isOpen}
                              className="flex items-center gap-1.5 font-medium text-gray-900 dark:text-gray-100 hover:text-violet-600 dark:hover:text-violet-400"
                              title={r.rep_email ?? undefined}
                            >
                              <span
                                className={`inline-block text-gray-400 transition-transform ${isOpen ? 'rotate-90' : ''}`}
                                aria-hidden
                              >
                                ▸
                              </span>
                              {r.rep_name}
                            </button>
                          </td>
                          <td className={tdNum}>
                            {money(r.closer_cash_cents)}
                            {r.closer_clients ? (
                              <span className="ml-1 text-xs text-gray-500" title="Clients">
                                · {r.closer_clients}
                              </span>
                            ) : null}
                          </td>
                          <td className={tdNum}>
                            {money(r.setter_cash_cents)}
                            {r.setter_clients ? (
                              <span className="ml-1 text-xs text-gray-500" title="Clients">
                                · {r.setter_clients}
                              </span>
                            ) : null}
                          </td>
                          <td className={tdNum}>{pct(r.closer_pct)}</td>
                          <td className={tdNum}>{pct(r.setter_pct)}</td>
                          <td className={`${tdNum} font-semibold text-gray-900 dark:text-gray-100`}>
                            {money(r.payout_cents, true)}
                            {r.rate_changed_in_range ? (
                              <span
                                className="block text-[11px] font-normal text-amber-600 dark:text-amber-400"
                                title="This rep's rate changed during the range; each payment uses the rate in force on its day."
                              >
                                rate changed in range
                              </span>
                            ) : null}
                          </td>
                          {admin ? (
                            <td className={`${td} text-right`}>
                              <button
                                type="button"
                                onClick={() => setEditing(isEditing ? null : r.rep_user_id)}
                                aria-expanded={isEditing}
                                className={`text-xs font-medium ${
                                  noRate
                                    ? 'text-violet-600 dark:text-violet-400'
                                    : 'text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400'
                                }`}
                              >
                                {noRate ? 'Set rates' : 'Edit rates'}
                              </button>
                            </td>
                          ) : null}
                        </tr>
                        {isEditing ? (
                          <tr>
                            <td colSpan={cols} className="px-3 pb-3 pt-1">
                              <RateEditor
                                rep={r}
                                today={today}
                                onCancel={() => setEditing(null)}
                                onSaved={() => {
                                  setEditing(null);
                                  setVersion((v) => v + 1);
                                  void load();
                                }}
                              />
                            </td>
                          </tr>
                        ) : null}
                        {isOpen ? (
                          <tr>
                            <td colSpan={cols} className="px-3 pb-3 pt-1">
                              <Lines repId={r.rep_user_id} start={start} end={end} version={version} />
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
