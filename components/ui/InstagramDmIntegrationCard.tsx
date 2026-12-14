'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiClient } from '@/lib/api';
import { formatApiError } from '@/lib/apiError';
import type { InstagramDmStatus } from '@/types/instagramInbox';

const muted = 'text-xs text-zinc-700 dark:text-zinc-300';
const panel =
  'space-y-2 rounded-xl border-2 border-zinc-200 bg-zinc-50/80 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-900/40';

/**
 * The org's Instagram connection through Sweep's own Meta app. Instagram Login feeds the
 * Conversations inbox (SWEEP Setter tab) and, once insights are granted, content
 * performance in Marketing Intel. Facebook Login (a Page) remains a DM-only fallback.
 */
export default function InstagramDmIntegrationCard({
  canManage,
  onConnectionChange,
  initialError = null,
  contentSource = null,
}: {
  canManage: boolean;
  onConnectionChange?: () => void;
  /** A failed connect's reason, from the OAuth return URL. */
  initialError?: string | null;
  /** Where content performance syncs from today (null: not syncing). */
  contentSource?: 'instagram_login' | 'composio' | null;
}) {
  const [status, setStatus] = useState<InstagramDmStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<'connect' | 'connect_fb' | 'resubscribe' | 'disconnect' | null>(null);
  const [error, setError] = useState<string | null>(initialError);
  const [notice, setNotice] = useState<string | null>(null);
  const changed = useRef(onConnectionChange);
  changed.current = onConnectionChange;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setStatus(await apiClient.getInstagramDmStatus());
    } catch {
      setStatus(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /** Instagram Login is the simple path (no Facebook Page); Facebook Login is the fallback. */
  const connect = async (via: 'instagram' | 'facebook' = 'instagram') => {
    setBusy(via === 'instagram' ? 'connect' : 'connect_fb');
    setError(null);
    try {
      const { redirect_url } =
        via === 'instagram' ? await apiClient.connectInstagramDmWithInstagram() : await apiClient.connectInstagramDm();
      window.location.href = redirect_url;
    } catch (e) {
      setError(formatApiError(e, 'Could not start the Facebook login'));
      setBusy(null);
    }
  };

  const resubscribe = async () => {
    setBusy('resubscribe');
    setError(null);
    setNotice(null);
    try {
      setStatus(await apiClient.resubscribeInstagramDm());
      setNotice('Message delivery is back on.');
      changed.current?.();
    } catch (e) {
      setError(formatApiError(e, 'Meta refused to turn delivery back on. Reconnect the account.'));
      await load();
    } finally {
      setBusy(null);
    }
  };

  const disconnect = async () => {
    if (!window.confirm('Disconnect Instagram DMs? New messages stop arriving in Conversations.')) return;
    setBusy('disconnect');
    setError(null);
    try {
      await apiClient.disconnectInstagramDm();
      await load();
      setNotice('Instagram DMs disconnected.');
      changed.current?.();
    } catch (e) {
      setError(formatApiError(e, 'Disconnect failed'));
    } finally {
      setBusy(null);
    }
  };

  const connected = status?.connected === true;
  const deliveryOff = connected && status?.webhook_subscribed === false;

  return (
    <div className="space-y-5">
      <p className={muted}>
        One connection for your Instagram professional account, through Sweep&apos;s own Meta app. Your DMs come into the
        Conversations inbox: every thread, which ad or link started it, and who is still waiting on a reply. Your posts
        and their insights feed content performance in Marketing Intel.
      </p>

      <div className={panel}>
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-700 dark:text-zinc-300">Status</p>
        {loading ? (
          <p className={muted}>Checking…</p>
        ) : connected ? (
          <div className="space-y-1">
            <p className="text-sm text-emerald-800 dark:text-emerald-200">
              Connected{status?.ig_username ? ` · @${status.ig_username}` : ''}
            </p>
            {deliveryOff ? (
              <p className="text-xs font-medium text-amber-800 dark:text-amber-200">
                Meta is not delivering new messages for this account. Turn delivery back on below.
              </p>
            ) : status?.webhook_subscribed ? (
              <p className={muted}>New messages arrive within seconds.</p>
            ) : null}
            {contentSource === 'instagram_login' ? (
              <p className={muted}>Content performance syncs through this connection.</p>
            ) : status?.login_type !== 'facebook_login_for_business' ? (
              <p className="text-xs font-medium text-amber-800 dark:text-amber-200">
                Reconnect to also sync content performance from this account
                {contentSource === 'composio' ? ' (it syncs through Composio until then)' : ''}.
              </p>
            ) : null}
          </div>
        ) : (
          <p className={muted}>
            {status?.configured === false
              ? 'The Meta app is not configured on the server. Contact Sweep support.'
              : 'Not connected yet. You will log in with your Instagram professional account (Business or Creator).'}
          </p>
        )}
      </div>

      {error ? <p className="text-sm text-red-700 dark:text-red-300">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-700 dark:text-emerald-300">{notice}</p> : null}

      <div className="flex flex-wrap gap-2">
        {connected ? (
          <>
            {deliveryOff ? (
              <button
                type="button"
                disabled={!canManage || busy !== null}
                onClick={() => void resubscribe()}
                className="glass-button rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50"
              >
                {busy === 'resubscribe' ? 'Working…' : 'Turn delivery back on'}
              </button>
            ) : null}
            <button
              type="button"
              disabled={!canManage || busy !== null}
              onClick={() => void connect(status?.login_type === 'facebook_login_for_business' ? 'facebook' : 'instagram')}
              className="rounded-lg border-2 border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 disabled:opacity-50 dark:border-zinc-600 dark:text-zinc-200"
            >
              {busy === 'connect' || busy === 'connect_fb' ? 'Redirecting…' : 'Reconnect'}
            </button>
            <button
              type="button"
              disabled={!canManage || busy !== null}
              onClick={() => void disconnect()}
              className="rounded-lg border-2 border-red-300 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-50 dark:border-red-700 dark:text-red-300"
            >
              {busy === 'disconnect' ? 'Disconnecting…' : 'Disconnect'}
            </button>
          </>
        ) : (
          <>
            {status?.instagram_login_available !== false ? (
              <button
                type="button"
                disabled={!canManage || busy !== null}
                onClick={() => void connect('instagram')}
                className="glass-button rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50"
              >
                {busy === 'connect' ? 'Redirecting…' : 'Connect with Instagram'}
              </button>
            ) : null}
            <button
              type="button"
              disabled={!canManage || busy !== null || status?.configured === false}
              onClick={() => void connect('facebook')}
              className="rounded-lg border-2 border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 disabled:opacity-50 dark:border-zinc-600 dark:text-zinc-200"
            >
              {busy === 'connect_fb' ? 'Redirecting…' : 'Use a Facebook Page instead'}
            </button>
          </>
        )}
      </div>
      {!canManage ? (
        <p className="text-[11px] font-medium text-amber-800 dark:text-amber-200">
          Only admins and owners can connect Instagram.
        </p>
      ) : null}
    </div>
  );
}
