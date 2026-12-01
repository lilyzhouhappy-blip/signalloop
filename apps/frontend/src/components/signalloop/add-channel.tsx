'use client';

import { useEffect, useRef, useState } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';

type Provider = {
  identifier: string;
  name: string;
  isExternal?: boolean;
  isWeb3?: boolean;
  isChromeExtension?: boolean;
  customFields?: unknown[];
};
const preview: Provider[] = [
  { identifier: 'instagram', name: 'Instagram' },
  { identifier: 'youtube', name: 'YouTube' },
  { identifier: 'x', name: 'X' },
  { identifier: 'linkedin', name: 'LinkedIn' },
];
function useChannelProviders(enabled: boolean) {
  const fetch = useFetch();
  return useSWR<{ social: Provider[] }>(
    enabled ? '/integrations' : null,
    async () => {
      const response = await fetch('/integrations');
      if (!response.ok) throw new Error('Could not load available channels.');
      return response.json();
    }
  );
}

export function AddChannelDialog({
  open,
  onClose,
  shared,
}: {
  open: boolean;
  onClose: () => void;
  shared: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const fetch = useFetch();
  const providers = useChannelProviders(open && shared);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (open && !ref.current?.open) {
      setError('');
      ref.current?.showModal();
    }
    if (!open && ref.current?.open) ref.current.close();
    return () => requestRef.current?.abort();
  }, [open]);
  function close() {
    requestRef.current?.abort();
    setBusy('');
    onClose();
  }
  async function connect(provider: Provider) {
    const request = new AbortController();
    requestRef.current = request;
    setBusy(provider.identifier);
    setError('');
    try {
      const response = await fetch(
        `/integrations/social/${encodeURIComponent(
          provider.identifier
        )}?redirectUrl=${encodeURIComponent(
          `${window.location.origin}/workspace`
        )}`,
        { signal: request.signal }
      );
      const result = await response.json();
      if (!response.ok || result.err || !result.url)
        throw new Error(
          'This channel could not start authorization. Check its server-side app credentials and try again.'
        );
      const url = new URL(result.url);
      if (url.protocol !== 'https:' || /undefined|null/.test(url.search))
        throw new Error(
          'This channel needs its app credentials configured before you can connect an account.'
        );
      if (!request.signal.aborted) window.location.assign(url.href);
    } catch (cause) {
      if (request.signal.aborted) return;
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not connect this channel.'
      );
      setBusy('');
    }
  }
  return (
    <dialog
      ref={ref}
      className="sl-dialog sl-channel-dialog"
      onCancel={close}
      onClose={close}
      aria-labelledby="sl-add-channel-title"
    >
      <div className="sl-dialog-header">
        <div>
          <p className="sl-eyebrow">YOUR CHANNELS, CONNECTED</p>
          <h2 id="sl-add-channel-title">Add a channel</h2>
        </div>
        <button
          className="sl-icon-button"
          aria-label="Close add channel"
          onClick={close}
        >
          ×
        </button>
      </div>
      <p className="sl-channel-intro">
        Choose a platform and authorize an account. You can connect multiple
        accounts from the same platform.
      </p>
      {!shared && (
        <div className="sl-storage-warning">
          Sign in to securely connect your accounts.{' '}
          <a href="/workspace">Sign in to connect →</a>
        </div>
      )}
      {providers.error && (
        <div role="alert" className="sl-editor-error">
          Could not load platforms.{' '}
          <button onClick={() => providers.mutate()}>Try again</button>
        </div>
      )}
      {error && (
        <div role="alert" className="sl-editor-error">
          {error}
        </div>
      )}
      {shared && !providers.data && !providers.error ? (
        <p role="status">Loading platforms…</p>
      ) : (
        <div className="sl-provider-grid">
          {(shared ? providers.data?.social || [] : preview).map((provider) => {
            const advanced =
              provider.isExternal ||
              provider.isWeb3 ||
              provider.isChromeExtension ||
              !!provider.customFields?.length;
            return advanced ? (
              <a
                className="sl-provider-card"
                key={provider.identifier}
                href="/launches"
              >
                <span className="sl-provider-monogram">
                  {provider.name.slice(0, 1)}
                </span>
                <b>{provider.name}</b>
                <small>Advanced connection ↗</small>
              </a>
            ) : (
              <button
                className="sl-provider-card"
                key={provider.identifier}
                disabled={!shared || !!busy}
                onClick={() => connect(provider)}
              >
                <span className="sl-provider-monogram">
                  {provider.name.slice(0, 1)}
                </span>
                <b>{provider.name}</b>
                <small>
                  {busy === provider.identifier
                    ? 'Connecting…'
                    : shared
                    ? 'Connect account ↗'
                    : 'Sign in required'}
                </small>
              </button>
            );
          })}
          <div className="sl-provider-card sl-provider-manual">
            <b>Xiaohongshu / Douyin</b>
            <small>
              Content planning is available. Direct account authorization is not
              integrated yet.
            </small>
          </div>
        </div>
      )}
      <p className="sl-editor-note">
        Adding an account does not publish any content. Each platform manages
        its own authorization permissions.
      </p>
    </dialog>
  );
}
