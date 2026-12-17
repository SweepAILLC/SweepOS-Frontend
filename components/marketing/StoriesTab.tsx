'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { apiClient, InstagramStoryReport, InstagramStorySequence } from '@/lib/api';
import { formatApiError } from '@/lib/apiError';
import PageDateRange from '@/components/ui/PageDateRange';
import StoriesToClientsCard from '@/components/marketing/StoriesToClientsCard';
import { useDateRange } from '@/contexts/DateRangeContext';

function fmtNum(n?: number | null): string {
  if (n == null || Number.isNaN(n)) return '—';
  if (Math.abs(n) >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

function fmtRate(n?: number | null): string {
  return n == null || Number.isNaN(n) ? '—' : `${n.toFixed(1)}%`;
}

/** Change in percentage points against the comparison period. */
function PointsDelta({ now, prev }: { now?: number | null; prev?: number | null }) {
  if (now == null || prev == null) return null;
  const d = now - prev;
  const up = d >= 0;
  return (
    <span className={`text-[11px] font-semibold ${up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
      {up ? '+' : ''}
      {d.toFixed(1)} pts
    </span>
  );
}

function Stat({ label, value, hint, delta }: { label: string; value: string; hint: string; delta?: ReactNode }) {
  return (
    <div className="glass-card rounded-xl p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-2xl font-bold text-gray-900 dark:text-gray-100 tabular-nums">{value}</span>
        {delta}
      </div>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 leading-snug">{hint}</p>
    </div>
  );
}

function SequenceCard({ seq, timezone }: { seq: InstagramStorySequence; timezone?: string }) {
  const [open, setOpen] = useState(false);
  const when = new Date(seq.started_at).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timezone || undefined,
  });
  return (
    <div className="glass-card rounded-xl">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <div className="min-w-[10rem]">
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{when}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {seq.frames} frame{seq.frames === 1 ? '' : 's'} · {fmtNum(seq.first_frame_views)} views on frame 1
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm ml-auto">
          <span className="text-gray-600 dark:text-gray-400">
            CTR{' '}
            <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">{fmtRate(seq.tap_forward_rate)}</span>
          </span>
          <span className="text-gray-600 dark:text-gray-400">
            Reply rate{' '}
            <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">{fmtRate(seq.reply_rate)}</span>
          </span>
          <span className="text-gray-600 dark:text-gray-400">
            Replies <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">{fmtNum(seq.replies)}</span>
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="px-4 pb-4 flex gap-3 overflow-x-auto">
          {seq.frame_list.map((f, i) => {
            const last = i === seq.frame_list.length - 1;
            return (
              <div key={f.id} className="w-28 flex-shrink-0 space-y-1">
                <a
                  href={f.permalink || undefined}
                  target="_blank"
                  rel="noreferrer"
                  className="block aspect-[9/16] rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700"
                >
                  {f.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={f.thumbnail_url}
                      alt={`Frame ${i + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : null}
                </a>
                <p className="text-[11px] font-semibold text-gray-700 dark:text-gray-300">Frame {i + 1}</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">{fmtNum(f.views)} views</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
                  {last ? 'Last frame' : `${fmtRate(f.tap_forward_rate)} tapped on`}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">{fmtNum(f.replies)} replies</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function StoriesTab() {
  const { params, compare, timezone } = useDateRange();
  const [report, setReport] = useState<InstagramStoryReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setReport(await apiClient.getInstagramStories({ ...params, ...compare }));
    } catch (e) {
      setError(formatApiError(e));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.start, params.end, compare.compare_start, compare.compare_end]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  const dateBar = (
    <div className="flex justify-end">
      <PageDateRange caption="Applies to every story metric on this page" />
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        {dateBar}
        <div className="h-28 bg-gray-200 dark:bg-gray-700 rounded-xl" />
        <div className="h-40 bg-gray-200 dark:bg-gray-700 rounded-xl" />
      </div>
    );
  }

  const s = report?.summary;
  const p = report?.previous;
  const since = report?.capturing_since
    ? new Date(report.capturing_since).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : null;

  return (
    <div className="space-y-6">
      {dateBar}
      {error && (
        <div className="glass-card border border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {report && !report.connected ? (
        <section className="glass-card rounded-xl p-5 text-sm text-gray-600 dark:text-gray-400">
          Connect Instagram on the Posts view to start capturing stories.
        </section>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Stat
              label="CTR (tap-forward)"
              value={fmtRate(s?.tap_forward_rate)}
              hint="Views that tapped on to the next frame, across every frame but the last."
              delta={<PointsDelta now={s?.tap_forward_rate} prev={p?.tap_forward_rate} />}
            />
            <Stat
              label="Opt-in rate (replies)"
              value={fmtRate(s?.reply_rate)}
              hint="Story replies per account reached on each sequence's first frame."
              delta={<PointsDelta now={s?.reply_rate} prev={p?.reply_rate} />}
            />
            <Stat label="Story replies" value={fmtNum(s?.replies)} hint="Replies to any frame in the range." />
            <Stat
              label="Sequences"
              value={fmtNum(s?.sequences)}
              hint={`${fmtNum(s?.frames)} frames. Frames posted within ${report?.sequence_gap_hours ?? 3}h of each other form one sequence.`}
            />
          </div>

          <StoriesToClientsCard range={params} />

          {report && report.sequences.length > 0 ? (
            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Sequences</h3>
              {report.sequences.map((seq) => (
                <SequenceCard key={seq.started_at} seq={seq} timezone={timezone ?? undefined} />
              ))}
            </section>
          ) : (
            <section className="glass-card rounded-xl p-5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              No story sequences in this range.{' '}
              {since ? `Stories are captured from ${since} on.` : 'Stories are captured from the next hourly Instagram sync on.'}{' '}
              Meta keeps story stats for only 24 hours, so stories posted before capture started can&apos;t be recovered.
            </section>
          )}

          <p className="text-xs text-gray-500 dark:text-gray-400">
            Stats are read hourly while each story is live and kept when it expires. Meta hides any story metric under 5 and
            reports 0 replies for accounts in Europe and Japan.
          </p>
        </>
      )}
    </div>
  );
}
