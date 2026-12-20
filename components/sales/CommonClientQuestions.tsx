'use client';

import { useEffect, useState } from 'react';
import { apiClient, type OrgSalesContentTheme, type SalesThemeSource } from '@/lib/api';
import { formatApiError } from '@/lib/apiError';

const card = 'rounded-xl border border-gray-200 dark:border-gray-700/70 bg-white/80 dark:bg-gray-900/40 p-4';

function fmtDate(iso: string | null | undefined) {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function ThemeRow({ t, max, unit }: { t: OrgSalesContentTheme; max: number; unit: 'client' | 'thread' }) {
  const [open, setOpen] = useState(false);
  const w = max > 0 ? Math.max(4, Math.round((t.distinct_client_count / max) * 100)) : 0;
  const won = t.closed_won_count ?? 0;
  const first = fmtDate(t.first_seen_at);
  const last = fmtDate(t.last_seen_at);
  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <button type="button" onClick={() => setOpen((v) => !v)} className="w-full text-left" aria-expanded={open}>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{t.label}</span>
          <span className="text-sm tabular-nums text-gray-700 dark:text-gray-300">
            {t.distinct_client_count} {unit}
            {t.distinct_client_count === 1 ? '' : 's'}
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
          <div className="h-full rounded-full bg-amber-500/80" style={{ width: `${w}%` }} />
        </div>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {t.occurrence_count} mention{t.occurrence_count === 1 ? '' : 's'}
          {won > 0 && unit === 'client' ? ` · came up on ${won} won deal${won === 1 ? '' : 's'}` : ''}
          {first && last ? ` · ${first} to ${last}` : last ? ` · last ${last}` : ''}
        </p>
      </button>
      {open && t.sample_quotes.length > 0 ? (
        <ul className="mt-2 space-y-1.5">
          {t.sample_quotes.map((q, i) => (
            <li key={i} className="rounded-lg bg-gray-50 dark:bg-gray-800/60 px-3 py-2 text-xs italic text-gray-800 dark:text-gray-200">
              “{q}”
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

type Source = Exclude<SalesThemeSource, 'all'>;

const SOURCES: { id: Source; button: string }[] = [
  { id: 'calls', button: 'Calls' },
  { id: 'dm', button: 'DMs' },
];

const COPY: Record<Source, { hint: string; empty: string }> = {
  calls: {
    hint:
      'Questions several different clients asked on their calls in the last 120 days, whatever range is picked above. Answer them before they\u2019re asked: in onboarding, content and FAQs. Click one for their words.',
    empty: 'None yet. A question shows here once three or more clients have asked it on their calls.',
  },
  dm: {
    hint:
      'Questions prospects asked in your Instagram DMs in the last 120 days, from three or more different threads. Names, handles and links are removed from their words. Click one to see them.',
    empty:
      'None yet. A question shows here once three or more prospects have asked it in your DMs. Only threads marked as leads are read.',
  },
};

/**
 * Questions that several different people asked, org-wide: clients on their calls, or prospects
 * in Instagram DMs (switch). Not objections: a question is a point of confusion, not a reason
 * someone didn't buy. Not tied to the dashboard's date range.
 */
export default function CommonClientQuestions() {
  const [source, setSource] = useState<Source>('calls');
  const [themes, setThemes] = useState<OrgSalesContentTheme[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setThemes(null);
    setError(null);
    apiClient
      .getOrgSalesContentThemes({ detail: true, kind: 'question', source })
      .then((res) => {
        if (cancelled) return;
        const rows = Array.isArray(res?.themes) ? res.themes : [];
        // An older backend ignores `source` and answers with call themes: in DM mode keep only
        // rows it marks as DM, so call questions never show as prospects' DM questions.
        setThemes(rows.filter((t) => t.kind === 'question' && (source !== 'dm' || t.source === 'dm')));
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(formatApiError(err));
      });
    return () => {
      cancelled = true;
    };
  }, [source]);

  const max = Math.max(0, ...(themes || []).map((t) => t.distinct_client_count));

  return (
    <section className={card}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
            {source === 'dm' ? 'Common questions from prospects' : 'Common questions from clients'}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{COPY[source].hint}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1" role="group" aria-label="Where the questions come from">
          {SOURCES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSource(s.id)}
              aria-pressed={source === s.id}
              className={`text-xs px-2.5 py-1 rounded-md font-semibold ${
                source === s.id
                  ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                  : 'text-gray-500 hover:bg-gray-500/10'
              }`}
            >
              {s.button}
            </button>
          ))}
        </div>
      </div>
      {error ? (
        <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
      ) : themes == null ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : themes.length === 0 ? (
        <p className="text-sm text-gray-500">{COPY[source].empty}</p>
      ) : (
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {themes.map((t) => (
            <ThemeRow key={t.theme_key} t={t} max={max} unit={source === 'dm' ? 'thread' : 'client'} />
          ))}
        </ul>
      )}
    </section>
  );
}
