'use client';

import { useRouter } from 'next/router';
import IdeasTab, { IdeasTabProps } from '@/components/marketing/IdeasTab';
import MessagingMatrixSection from '@/components/marketing/MessagingMatrixSection';

type ContentEngineView = 'ideas' | 'matrix';

const VIEWS: { id: ContentEngineView; label: string }[] = [
  { id: 'ideas', label: 'Idea board' },
  { id: 'matrix', label: 'Messaging Matrix' },
];

function parseView(raw: string | string[] | undefined): ContentEngineView {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return v === 'matrix' ? v : 'ideas';
}

type ContentEngineTabProps = IdeasTabProps & { ideasError: string | null };

export default function ContentEngineTab({ ideasError, ...ideasProps }: ContentEngineTabProps) {
  const router = useRouter();
  // `view` is taken: pages/index.tsx clears any ?view= outside the KPI tab.
  const view = parseView(router.query.ce);

  const setView = (next: ContentEngineView) => {
    void router.replace({ pathname: router.pathname, query: { ...router.query, ce: next } }, undefined, {
      shallow: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-1 p-1 rounded-xl bg-gray-100/80 dark:bg-gray-800/60 w-fit max-w-full overflow-x-auto" role="tablist" aria-label="Content Engine">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={view === v.id}
            onClick={() => setView(v.id)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg whitespace-nowrap ${
              view === v.id
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 shadow-sm'
                : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {view === 'matrix' ? (
        <MessagingMatrixSection />
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            TOF / MOF / BOF concepts mined from calls and grounded in your top Instagram posts — not advice labels.
          </p>
        {ideasError ? (
          <div className="glass-card border border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl text-sm">
            {ideasError}
          </div>
        ) : null}
          <IdeasTab {...ideasProps} />
        </div>
      )}
    </div>
  );
}
