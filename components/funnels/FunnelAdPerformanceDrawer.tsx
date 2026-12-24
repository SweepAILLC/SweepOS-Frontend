'use client';

import { useEffect, useRef } from 'react';
import FunnelCreativeGrid from '@/components/funnels/FunnelCreativeGrid';

// Slide-over opened from the "Ad performance" button in the scorecard header.
// The open panel spans from the app nav (`--app-sidebar-width`) to the right edge
// so it never slides under the left sidebar. Nothing renders while closed, so the
// creative grid only loads when someone asks for it.

const DRAWER_LEFT_OPEN = 'var(--app-sidebar-width, 14rem)';

export default function FunnelAdPerformanceDrawer({
  open,
  onClose,
  funnelId,
  linkedCampaigns,
  selectedCampaignId,
  onSelectedCampaignIdChange,
  start,
  end,
}: {
  open: boolean;
  onClose: () => void;
  funnelId: string;
  linkedCampaigns: { id: string; name: string | null }[];
  // Controlled, not local state — the same toggle also scopes the aggregate
  // scorecard's Ad Spend row (FunnelDashboard owns it so both stay in sync).
  selectedCampaignId: string | null;
  onSelectedCampaignIdChange: (id: string | null) => void;
  // The page's shared date-range picker — drives the creative grid's trend arrows.
  start: string;
  end: string;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-[45] bg-black/35 lg:left-[var(--app-sidebar-width,14rem)]"
        aria-label="Close ad performance"
        tabIndex={-1}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="funnel-ad-performance-title"
        className="fixed top-0 right-0 bottom-0 z-[46] flex flex-col border-l border-gray-200 dark:border-white/10 bg-white dark:bg-gray-950 shadow-[-8px_0_24px_rgba(0,0,0,0.06)]"
        style={{ left: DRAWER_LEFT_OPEN }}
      >
        <div className="flex-shrink-0 flex items-center gap-2 px-3 py-3 border-b border-gray-200/80 dark:border-white/10">
          <div className="min-w-0 flex-1">
            <h3 id="funnel-ad-performance-title" className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
              Ad performance
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              Spend, results, cost per result and CTR for each creative in this funnel&apos;s linked campaigns
            </p>
          </div>
          {linkedCampaigns.length > 1 ? (
            <select
              value={selectedCampaignId ?? ''}
              onChange={(e) => onSelectedCampaignIdChange(e.target.value || null)}
              aria-label="Campaign"
              className="text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent px-2 py-1"
            >
              <option value="">All linked campaigns</option>
              {linkedCampaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name || c.id}
                </option>
              ))}
            </select>
          ) : null}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
            aria-label="Close ad performance"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <FunnelCreativeGrid funnelId={funnelId} campaignId={selectedCampaignId} start={start} end={end} />
        </div>
      </aside>
    </>
  );
}
