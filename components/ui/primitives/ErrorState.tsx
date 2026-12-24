import type { ReactNode } from 'react';
import Button from './Button';
import { cx } from './cx';

export interface ErrorStateProps {
  title?: ReactNode;
  /** What went wrong, in plain words. */
  message?: ReactNode;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

/** A failed load, with a way to try again. */
export default function ErrorState({
  title = 'Couldn’t load this',
  message,
  onRetry,
  retrying,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cx(
        'rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm dark:border-red-500/30 dark:bg-red-500/10',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-red-800 dark:text-red-200">{title}</p>
          {message ? <p className="mt-0.5 text-red-700 dark:text-red-300">{message}</p> : null}
        </div>
        {onRetry ? (
          <Button size="sm" variant="secondary" onClick={onRetry} loading={retrying}>
            Try again
          </Button>
        ) : null}
      </div>
    </div>
  );
}
