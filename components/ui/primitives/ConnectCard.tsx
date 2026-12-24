import type { ReactNode } from 'react';
import Badge from './Badge';
import { cx } from './cx';

export type ConnectStatus = 'connected' | 'not_connected' | 'error' | 'checking';

export interface ConnectCardProps {
  /** Provider logo (img or svg), 32px. */
  logo?: ReactNode;
  name: ReactNode;
  /** What connecting this unlocks, one line. */
  description?: ReactNode;
  status: ConnectStatus;
  /** Account detail when connected, e.g. the connected email. */
  detail?: ReactNode;
  /** Connect / Manage / Reconnect buttons. */
  actions?: ReactNode;
  className?: string;
}

const STATUS: Record<ConnectStatus, { tone: 'green' | 'neutral' | 'red' | 'blue'; label: string }> = {
  connected: { tone: 'green', label: 'Connected' },
  not_connected: { tone: 'neutral', label: 'Not connected' },
  error: { tone: 'red', label: 'Needs attention' },
  checking: { tone: 'blue', label: 'Checking' },
};

/** One third-party integration: logo, what it does, status, action. */
export default function ConnectCard({ logo, name, description, status, detail, actions, className }: ConnectCardProps) {
  const s = STATUS[status];
  return (
    <div className={cx('flex flex-col rounded-xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]', className)}>
      <div className="flex items-start gap-3">
        {logo ? <div className="flex h-8 w-8 shrink-0 items-center justify-center">{logo}</div> : null}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{name}</h3>
            <Badge tone={s.tone}>{s.label}</Badge>
          </div>
          {description ? <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{description}</p> : null}
          {detail ? <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">{detail}</p> : null}
        </div>
      </div>
      {actions ? <div className="mt-4 flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
