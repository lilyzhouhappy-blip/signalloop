'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';

type Field = { key: string; label: string; type: 'text' | 'password'; defaultValue?: string; hint?: string; validation?: string };
type Provider = { identifier: string; name: string; isExternal?: boolean; isWeb3?: boolean; isChromeExtension?: boolean; customFields?: Field[]; supported?: boolean };
type Account = { id: string; name: string; providerIdentifier: string; disabled: boolean };
// Discovery cards are never presented as working connectors until the server supplies an adapter.
const roadmap: Provider[] = [
  ['xiaohongshu', 'Xiaohongshu'], ['douyin', 'Douyin'], ['wechat', 'WeChat Official Accounts'],
  ['wechat-channels', 'WeChat Channels'], ['kuaishou', 'Kuaishou'], ['bilibili', 'Bilibili'],
  ['weibo', 'Weibo'], ['line', 'LINE'], ['snapchat', 'Snapchat'],
  ['whatsapp', 'WhatsApp Channels'], ['vimeo', 'Vimeo'], ['substack', 'Substack'],
].map(([identifier, name]) => ({ identifier, name }));
const preview: Provider[] = ['Instagram', 'YouTube', 'X', 'LinkedIn', 'TikTok', 'Facebook'].map((name) => ({ name, identifier: name.toLowerCase() }));
function category(id: string) {
  if (/^(xiaohongshu|douyin|wechat|wechat-channels|kuaishou|bilibili|weibo|line)$/.test(id)) return 'Asia';
  if (/^(youtube|tiktok|tiktok-business|instagram|instagram-standalone|facebook|threads|pinterest|dribbble|kick|twitch|vimeo|snapchat)$/.test(id)) return 'Video & visual';
  if (/^(medium|devto|hashnode|wordpress|listmonk|substack|tumblr)$/.test(id)) return 'Writing';
  if (/^(discord|slack|telegram|whatsapp|skool|whop|mewe|moltbook)$/.test(id)) return 'Communities';
  return 'Social';
}

export function AddChannelDialog({ open, onClose, shared, accounts = [] }: {
  open: boolean; onClose: () => void; shared: boolean; accounts?: Account[];
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const fetch = useFetch();
  const providers = useSWR<{ social: Provider[] }>(open && shared ? '/integrations' : null, async () => {
    const response = await fetch('/integrations');
    if (!response.ok) throw new Error('Could not load available channels.');
    return response.json();
  });
  const [selected, setSelected] = useState<Provider | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [instanceUrl, setInstanceUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (open && !ref.current?.open) { setError(''); ref.current?.showModal(); }
    if (!open && ref.current?.open) ref.current.close();
    return () => requestRef.current?.abort();
  }, [open]);
  function close() { requestRef.current?.abort(); setBusy(false); setSelected(null); onClose(); }
  const available = shared ? providers.data?.social || [] : preview;
  const catalog = useMemo(() => {
    const ids = new Set(available.map((item) => item.identifier));
    return [...available.map((item) => ({ ...item, supported: true })),
      ...roadmap.filter((item) => !ids.has(item.identifier)).map((item) => ({ ...item, supported: false }))]
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [available]);
  const filtered = catalog.filter((item) => (filter === 'All' || category(item.identifier) === filter) &&
    `${item.name} ${item.identifier}`.toLowerCase().includes(search.toLowerCase().trim()));
  const supported = !!selected && available.some((item) => item.identifier === selected.identifier);
  const connected = selected ? accounts.filter((item) => item.providerIdentifier === selected.identifier) : [];

  async function start(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const form = event?.currentTarget;
    if (!selected || !shared || !supported || busy) return;
    if (selected.isWeb3 || selected.isChromeExtension) { window.location.assign('/launches'); return; }
    const request = new AbortController(); requestRef.current = request; setBusy(true); setError('');
    try {
      let values: Record<string, string> = {};
      if (selected.customFields?.length) {
        if (!form) throw new Error('Enter the account details first.');
        const data = new FormData(form);
        values = Object.fromEntries(selected.customFields.map((field) => [field.key, String(data.get(field.key) || '')]));
        for (const field of selected.customFields) {
          if (!field.validation) continue;
          const rule = field.validation;
          const end = rule.lastIndexOf('/');
          const regex = rule.startsWith('/') && end > 0
            ? new RegExp(rule.slice(1, end), rule.slice(end + 1))
            : new RegExp(rule);
          if (!regex.test(values[field.key])) throw new Error(`Enter a valid ${field.label.toLowerCase()}.`);
        }
      }
      const params = new URLSearchParams({ redirectUrl: `${window.location.origin}/workspace` });
      if (selected.isExternal) {
        const url = new URL(instanceUrl);
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Enter a valid instance URL.');
        params.set('externalUrl', url.href);
      }
      const response = await fetch(`/integrations/social/${encodeURIComponent(selected.identifier)}?${params}`, { signal: request.signal });
      const result = await response.json();
      if (!response.ok || result.err || !result.url) throw new Error('Authorization could not start. Check this platform’s app credentials and try again.');
      if (selected.customFields?.length) {
        const code = btoa(unescape(encodeURIComponent(JSON.stringify(values))));
        const callback = await fetch(`/integrations/social-connect/${encodeURIComponent(selected.identifier)}`, {
          method: 'POST', body: JSON.stringify({ state: result.url, code, timezone: String(-new Date().getTimezoneOffset()) }), signal: request.signal,
        });
        const outcome = await callback.json().catch(() => ({}));
        if (!callback.ok) throw new Error(outcome.message || outcome.msg || 'Could not connect this account.');
        if (outcome.inBetweenSteps) throw new Error('This connector requires an additional selection step. Complete it from the classic Channels screen.');
        window.location.assign(`/workspace?added=${encodeURIComponent(selected.identifier)}&msg=Channel%20Added`);
        return;
      }
      const url = new URL(result.url);
      const credentialKeys = ['client_id', 'api_key', 'oauth_consumer_key'];
      const incompleteCredential = credentialKeys.some((key) =>
        url.searchParams.has(key) && !url.searchParams.get(key)
      );
      if (url.protocol !== 'https:' || /undefined|null/.test(url.search) || incompleteCredential)
        throw new Error('This platform needs its app credentials configured before an account can be connected.');
      if (!request.signal.aborted) window.location.assign(url.href);
    } catch (cause) {
      if (request.signal.aborted) return;
      setError(cause instanceof Error ? cause.message : 'Could not connect this account.'); setBusy(false);
    }
  }

  return <dialog ref={ref} className="sl-dialog sl-channel-dialog" onCancel={close} onClose={close} aria-labelledby="sl-add-channel-title">
    <div className="sl-dialog-header"><div><p className="sl-eyebrow">YOUR CHANNELS, CONNECTED</p><h2 id="sl-add-channel-title">{selected ? selected.name : 'Add a channel'}</h2></div><button className="sl-icon-button" aria-label="Close add channel" onClick={close}>×</button></div>
    {selected ? <div className="sl-connect-step">
      <button className="sl-channel-back" onClick={() => { setSelected(null); setError(''); }}>← All platforms</button>
      <div className="sl-connect-hero"><span className="sl-provider-monogram">{selected.name.slice(0, 1)}</span><div><b>{selected.name}</b><small>{category(selected.identifier)} · {connected.length} account{connected.length === 1 ? '' : 's'} connected</small></div></div>
      {!shared && <p className="sl-storage-warning">Sign in to connect accounts. <a href="/workspace">Sign in →</a></p>}
      {error && <p role="alert" className="sl-editor-error">{error}</p>}
      {!supported ? <p className="sl-channel-unavailable">A direct connector for {selected.name} is not available yet. You can plan content for this platform, but account authorization and publishing require an adapter.</p> :
        selected.isWeb3 || selected.isChromeExtension ? <div><p className="sl-channel-unavailable">This connector uses {selected.isWeb3 ? 'a wallet' : 'a browser extension'} and has an additional authorization step in the classic Channels screen.</p><button className="sl-button sl-button-primary" disabled={!shared} onClick={() => start()}>Continue to connection ↗</button></div> :
        <form className="sl-connect-form" onSubmit={start}>
          {selected.isExternal && <label>Instance URL<input type="url" required value={instanceUrl} onChange={(event) => setInstanceUrl(event.target.value)} placeholder="https://your-instance.example" /></label>}
          {selected.customFields?.map((field) => <label key={field.key}>{field.label}<input name={field.key} type={field.type} required defaultValue={field.defaultValue} autoComplete="off" />{field.hint && <small>{field.hint}</small>}</label>)}
          <p className="sl-editor-note">You will authorize this account separately. Connecting an account does not publish content.</p>
          <button className="sl-button sl-button-primary" disabled={!shared || busy}>{busy ? 'Connecting…' : selected.customFields?.length ? 'Connect account' : 'Continue to authorization ↗'}</button>
        </form>}
      {!!connected.length && <div className="sl-connect-existing"><b>Already connected</b>{connected.map((item) => <span key={item.id}>{item.name} · {item.disabled ? 'Disabled' : 'Active'}</span>)}</div>}
    </div> : <>
      <p className="sl-channel-intro">Connect each account separately. Search supported connectors or explore platforms to plan for.</p>
      {!shared && <div className="sl-storage-warning">Sign in to securely connect accounts. <a href="/workspace">Sign in to connect →</a></div>}
      {providers.error && <div role="alert" className="sl-editor-error">Could not load platforms. <button onClick={() => providers.mutate()}>Try again</button></div>}
      {shared && !providers.data && !providers.error ? <p role="status">Loading platforms…</p> : <>
        <input className="sl-provider-search" aria-label="Search platforms" placeholder="Search platforms…" value={search} onChange={(event) => setSearch(event.target.value)} />
        <div className="sl-provider-filters" role="group" aria-label="Platform categories">{['All', 'Social', 'Video & visual', 'Writing', 'Communities', 'Asia'].map((item) => <button key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div>
        <p className="sl-provider-count">{available.length} supported connectors · {roadmap.filter((item) => !available.some((provider) => provider.identifier === item.identifier)).length} on the roadmap</p>
        <div className="sl-provider-grid">{filtered.map((provider) => {
          const count = accounts.filter((item) => item.providerIdentifier === provider.identifier).length;
          return <button className={`sl-provider-card sl-provider-${category(provider.identifier).toLowerCase().replace(/[^a-z]+/g, '-')} ${!provider.supported ? 'sl-provider-planned' : ''}`} key={provider.identifier} onClick={() => { setSelected(provider); setError(''); }}>
            <span className="sl-provider-monogram">{provider.name.slice(0, 1)}</span><b>{provider.name}</b><small>{count ? `${count} connected · Add another` : provider.supported ? 'Connect account ↗' : 'Planning only'}</small>
          </button>;
        })}</div>
        {!filtered.length && <p className="sl-empty">No platforms match this search.</p>}
      </>}
    </>}
  </dialog>;
}
