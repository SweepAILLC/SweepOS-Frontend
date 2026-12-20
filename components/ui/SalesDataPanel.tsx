'use client';

import CallLibraryPanel from '@/components/ui/CallLibraryPanel';
import PageDateRange from '@/components/ui/PageDateRange';
import RepManagement from '@/components/sales/RepManagement';
import SalesDashboard from '@/components/sales/SalesDashboard';
import { DateRangeProvider } from '@/contexts/DateRangeContext';

export type SalesDataSub = 'dashboard' | 'reps' | 'library';

export function parseSalesDataSub(raw: string | string[] | undefined): SalesDataSub {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return v === 'library' || v === 'reps' ? v : 'dashboard';
}

const HEADINGS: Record<Exclude<SalesDataSub, 'library'>, { title: string; blurb: string }> = {
  dashboard: {
    title: 'Sales Dashboard',
    blurb:
      'Calls: close rate, objections from prospects who didn’t buy, where calls stalled, the questions clients keep asking and recurring closer weaknesses. DMs: the daily DM funnel KPIs, the questions prospects ask in DMs and where those conversations stall.',
  },
  reps: {
    title: 'Rep Management',
    blurb:
      'One profile per sales rep: the cash attributed to them and the commission it earns, a scorecard for each closer, and each team member’s daily KPIs.',
  },
};

/** Sales Data tab (?tab=call_library). Sub-view comes from the sidebar group (?sub=dashboard|reps|library). */
export default function SalesDataPanel({ sub }: { sub: SalesDataSub }) {
  if (sub === 'library') return <CallLibraryPanel />;
  const h = HEADINGS[sub];
  return (
    // The shared date-range filter (same picker as Funnels / Ads). Dashboard and Rep Management share one
    // saved range, so switching between them keeps the same window.
    <DateRangeProvider storageKey="sales-dashboard" defaultPreset="last_90" defaultCompare={null}>
      <div className="max-w-6xl mx-auto w-full px-1 pb-12 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Sales Data</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{h.title}</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{h.blurb}</p>
          </div>
          <PageDateRange caption={sub === 'reps' ? 'Applies to every rep below' : 'Applies to everything on this dashboard'} />
        </div>
        {sub === 'reps' ? <RepManagement /> : <SalesDashboard />}
      </div>
    </DateRangeProvider>
  );
}
