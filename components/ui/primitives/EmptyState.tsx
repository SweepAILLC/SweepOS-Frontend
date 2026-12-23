import type { ReactNode } from 'react';
import { cx } from './cx';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** The one thing to do next, usually a primary Button. */
  action?: ReactNode;
  className?: string;
}

/** What a section looks like before it has data, and how to fill it. */
export default function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cx('flex flex-col items-center justify-center px-6 py-10 text-center', className)}>
      {icon ? <div className="mb-3 text-gray-400 dark:text-gray-500">{icon}</div> : null}
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
      {description ? <p className="mt-1 max-w-sm text-sm text-gray-600 dark:text-gray-400">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
