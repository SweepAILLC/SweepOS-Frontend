import type { UrlObject } from 'url';
import PortalKpiSnapshot from '@/components/portal/PortalKpiSnapshot';
import { useOptionalDateRange } from '@/contexts/DateRangeContext';

const FULL_KPIS_HREF: UrlObject = { pathname: '/', query: { tab: 'call_library', salesChannel: 'dms' } };

/**
 * Home's KPI snapshot. Follows Home's date range (the snapshot's own 7/30/90 toggle hides
 * when controlled). All time has no start, so it reads from 2000 and skips the live calendar sync.
 */
export default function HomeKpiSnapshot({
  canOpenSales = false,
  className = '',
}: {
  /** User can open Sales (call_library); gates the Full KPIs link. */
  canOpenSales?: boolean;
  className?: string;
}) {
  const pageRange = useOptionalDateRange()?.range ?? null;
  return (
    <PortalKpiSnapshot
      isActive
      showFlags={false}
      syncLive={pageRange ? pageRange.start != null : true}
      rangeStart={pageRange ? pageRange.start ?? '2000-01-01' : undefined}
      rangeEnd={pageRange?.end}
      emptyHint="No KPI entries logged yet. Log daily numbers in Funnels → Organic to start tracking."
      fullViewHref={canOpenSales ? FULL_KPIS_HREF : undefined}
      className={className}
    />
  );
}
