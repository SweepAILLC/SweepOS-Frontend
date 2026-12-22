/**
 * Deep link into one Instagram DM thread in the Conversations inbox:
 * `/?tab=sweep_setter&thread=<id>`. The inbox reads the thread id once on mount and opens
 * it; the thread itself still needs a login and inbox access. Used by Content Studio evidence
 * chips to show the DM a theme came from. No handle or message text goes in the URL.
 */
const THREAD_PARAM = 'thread';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function inboxThreadHref(threadId: string): string {
  return `/?tab=sweep_setter&${THREAD_PARAM}=${encodeURIComponent(threadId)}`;
}

/** The thread id in the current URL, or null. Only a UUID is accepted. */
export function threadIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const id = new URLSearchParams(window.location.search).get(THREAD_PARAM);
  return id && UUID_RE.test(id) ? id : null;
}

/** Drop the thread id from the URL once the inbox has opened it, so it is not reopened later. */
export function clearThreadIdFromUrl(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has(THREAD_PARAM)) return;
  url.searchParams.delete(THREAD_PARAM);
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
}
