import type { ReactNode } from 'react';
import { cx } from './cx';

export interface StatTileProps {
  label: ReactNode;
  value: ReactNode;
  /** Change vs the previous period, e.g. "+12%". */
  delta?: ReactNode;
  deltaTone?: 'up' | 'down' | 'neutral';
  /** One line of context, e.g. "Last 30 days". */
  hint?: ReactNode;
  loading?: boolean;
  className?: string;
}

const DELTA = {
  up: 'text-emerald-700 dark:text-emerald-400',
  down: 'text-red-700 dark:text-red-400',
  neutral: 'text-gray-600 dark:text-gray-400',
} as const;

/** One number with its label. */
export default function StatTile({ label, value, delta, deltaTone = 'neutral', hint, loading, className }: StatTileProps) {
  return (
    <div className={cx('rounded-xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]', className)}>
      <div className="text-xs font-medium text-gray-600 dark:text-gray-400">{label}</div>
      {loading ? (
        <div className="premium-shimmer mt-2 h-7 w-24 rounded bg-gray-200/80 dark:bg-white/[0.06]" aria-label="Loading" />
      ) : (
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-2xl font-semibold tabular-nums text-gray-900 dark:text-gray-100">{value}</span>
          {delta ? <span className={cx('text-xs font-medium tabular-nums', DELTA[deltaTone])}>{delta}</span> : null}
        </div>
      )}
      {hint ? <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</div> : null}
    </div>
  );
}
