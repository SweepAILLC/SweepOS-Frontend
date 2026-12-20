'use client';

import { useEffect, useState } from 'react';
import { apiClient, type DmStallPoint } from '@/lib/api';
import { formatApiError } from '@/lib/apiError';

const card = 'rounded-xl border border-gray-200 dark:border-gray-700/70 bg-white/80 dark:bg-gray-900/40 p-4';

function fmtMinutes(m: number | null | undefined) {
  if (m == null || !Number.isFinite(m)) return '';
  if (m < 60) return `${Math.round(m)} min`;
  const h = m / 60;
  if (h < 48) return `${Math.round(h)} h`;
  return `${Math.round(h / 24)} days`;
}

function capitalize(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function stageLabel(stage: string | null) {
  if (!stage) return '';
  return stage.replace(/_/g, ' ');
}

function PointRow({ p }: { p: DmStallPoint }) {
  const [open, setOpen] = useState(false);
  const share = p.reached_count > 0 ? p.stalled_count / p.reached_count : 0;
  const w = p.stalled_count > 0 ? Math.max(4, Math.round(share * 100)) : 0;
  const reply = fmtMinutes(p.median_reply_minutes);
  const stage = stageLabel(p.playbook_stage);
  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <button type="button" onClick={() => setOpen((v) => !v)} className="w-full text-left" aria-expanded={open}>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {capitalize(p.label)}
            {!p.enough_data ? (
              <span className="ml-2 align-middle text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                not enough data yet
              </span>
            ) : null}
          </span>
          <span className="shrink-0 text-sm tabular-nums text-gray-700 dark:text-gray-300">
            {p.stalled_count} of {p.reached_count} silent
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
          <div className="h-full rounded-full bg-rose-500/70" style={{ width: `${w}%` }} />
        </div>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {p.revived_count} came back
          {reply ? ` · median reply ${reply}` : ''}
          {stage ? ` · ${stage} stage` : ''}
        </p>
      </button>
      {open && p.description ? (
        <p className="mt-2 rounded-lg bg-gray-50 dark:bg-gray-800/60 px-3 py-2 text-xs text-gray-800 dark:text-gray-200">
          {p.description}
        </p>
      ) : null}
    </li>
  );
}

/**
 * Where the org's Instagram DM conversations go quiet: moments learned from its own threads
 * (not a fixed list), with how many leads went silent there and how many came back. Each
 * thread counts once, at its most recent stall. Not tied to the dashboard's date range.
 */
export default function DmStallPointsCard() {
  const [points, setPoints] = useState<DmStallPoint[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .getDmStallPoints(10)
      .then((res) => {
        if (!cancelled) setPoints(Array.isArray(res?.stall_points) ? res.stall_points : []);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        // A backend without the endpoint yet answers 404: show the empty state, not an error.
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 404) setPoints([]);
        else setError(formatApiError(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className={card}>
      <div className="mb-3">
        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Where DM conversations stall</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          The moments your lead threads went quiet for 24 hours or more, learned from your own DMs. Each thread counts
          once, at the last place it stalled. The bar is the share still silent. Click one for what was on the table.
        </p>
      </div>
      {error ? (
        <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
      ) : points == null ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : points.length === 0 ? (
        <p className="text-sm text-gray-500">
          None yet. Stall points show here once lead threads in your Instagram DMs have gone quiet for a day.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {points.map((p) => (
            <PointRow key={p.key} p={p} />
          ))}
        </ul>
      )}
    </section>
  );
}
