import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from './cx';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Section title, 14px semibold, sentence case. */
  title?: ReactNode;
  description?: ReactNode;
  /** Right side of the title row. */
  actions?: ReactNode;
  /** Remove inner padding, e.g. for a table that runs edge to edge. */
  flush?: boolean;
  as?: 'section' | 'div' | 'article';
}

/** A bordered surface for one block of content. */
export default function Card({ title, description, actions, flush, as: Tag = 'section', className, children, ...rest }: CardProps) {
  return (
    <Tag
      className={cx(
        'rounded-xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]',
        className,
      )}
      {...rest}
    >
      {title || actions ? (
        <div className={cx('flex items-start justify-between gap-3', flush ? 'px-4 pt-4' : 'px-4 pt-4 sm:px-5 sm:pt-5')}>
          <div className="min-w-0">
            {title ? <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h2> : null}
            {description ? <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-400">{description}</p> : null}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={flush ? (title || actions ? 'mt-3' : '') : 'p-4 sm:p-5'}>{children}</div>
    </Tag>
  );
}
