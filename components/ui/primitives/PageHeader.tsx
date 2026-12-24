import type { ReactNode } from 'react';
import { cx } from './cx';

export interface PageHeaderProps {
  title: ReactNode;
  /** One line on what this page is for. */
  description?: ReactNode;
  /** Right-side actions; put the primary Button last. */
  actions?: ReactNode;
  /** Optional row below the title, such as Tabs or filters. */
  children?: ReactNode;
  className?: string;
}

/** One title per page, with its actions on the same row. */
export default function PageHeader({ title, description, actions, children, className }: PageHeaderProps) {
  return (
    <header className={cx('mb-6', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">{title}</h1>
          {description ? (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children ? <div className="mt-4">{children}</div> : null}
    </header>
  );
}
