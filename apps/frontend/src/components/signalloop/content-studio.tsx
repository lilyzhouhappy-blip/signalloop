'use client';

import { FormEvent, useState } from 'react';
import useSWR from 'swr';
import Image from 'next/image';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';

type Provider = {
  id: string;
  name: string;
  configured: boolean;
  text: boolean;
  image: boolean;
  textModels: string[];
  imageModels: string[];
};
type Draft = {
  kind: 'text';
  title: string;
  body: string;
  workspaceId?: string;
  provenance: Record<string, string>;
};
type ImageResult = {
  kind: 'image';
  image: string;
  provenance: Record<string, string>;
};
const previewProviders: Provider[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    configured: false,
    text: false,
    image: false,
    textModels: ['gpt-4.1-mini'],
    imageModels: ['gpt-image-1'],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    configured: false,
    text: false,
    image: false,
    textModels: ['deepseek-chat'],
    imageModels: [],
  },
  {
    id: 'custom',
    name: 'OpenAI-compatible API',
    configured: false,
    text: false,
    image: false,
    textModels: [],
    imageModels: [],
  },
];

function useAiProviders(enabled: boolean) {
  const fetch = useFetch();
  return useSWR<Provider[]>(
    enabled ? '/signalloop/ai/providers' : null,
    async () => {
      const response = await fetch('/signalloop/ai/providers');
      if (!response.ok) throw new Error('Could not load AI providers.');
      return response.json();
    }
  );
}

export function ContentStudio({
  enabled,
  workspaceId,
  onDraft,
}: {
  enabled: boolean;
  workspaceId?: string;
  onDraft: (draft: Draft) => void;
}) {
  const fetch = useFetch();
  const providers = useAiProviders(enabled);
  const [providerId, setProviderId] = useState('openai');
  const [kind, setKind] = useState<'text' | 'image'>('text');
  const [chosenModel, setChosenModel] = useState('');
  const [channel, setChannel] = useState('Instagram');
  const [language, setLanguage] = useState('English');
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Draft | ImageResult | null>(null);
  const available = providers.data || previewProviders;
  const selected =
    available.find((provider) => provider.id === providerId) || available[0];
  const models = kind === 'text' ? selected.textModels : selected.imageModels;
  const model = models.includes(chosenModel) ? chosenModel : models[0] || '';
  const configured = kind === 'text' ? selected.text : selected.image;

  async function generate(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const response = await fetch('/signalloop/ai/generate', {
        method: 'POST',
        body: JSON.stringify({
          provider: providerId,
          kind,
          model,
          prompt,
          channel,
          language,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(' ')
            : data.message || 'Generation failed. Try again.'
        );
      setResult({ ...data, workspaceId });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Could not generate content.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="sl-studio-layout">
      <form className="sl-panel sl-studio-form" onSubmit={generate}>
        <p className="sl-eyebrow">YOUR CREATIVE CO-PILOT</p>
        <h2>One idea. Your choice of AI.</h2>
        <p>Choose a provider, shape your brief, and make it your own.</p>
        <fieldset disabled={busy} className="sl-editor-fieldset">
          <div className="sl-form-grid">
            <label>
              Format
              <select
                value={kind}
                onChange={(event) => {
                  setKind(event.target.value as 'text' | 'image');
                  setChosenModel('');
                }}
              >
                <option value="text">Text draft</option>
                <option value="image">Image</option>
              </select>
            </label>
            <label>
              AI provider
              <select
                value={providerId}
                onChange={(event) => {
                  setProviderId(event.target.value);
                  setChosenModel('');
                }}
              >
                {available.map((provider) => (
                  <option value={provider.id} key={provider.id}>
                    {provider.name}
                    {provider.configured ? '' : ' · Not configured'}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Model
              <select
                value={model}
                onChange={(event) => setChosenModel(event.target.value)}
              >
                {!models.length && (
                  <option value="">No models configured</option>
                )}
                {models.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              Channel
              <select
                value={channel}
                onChange={(event) => setChannel(event.target.value)}
              >
                {[
                  'Instagram',
                  'YouTube',
                  'X',
                  'LinkedIn',
                  'Xiaohongshu',
                  'Douyin',
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Output language
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              <option>English</option>
              <option>Chinese</option>
              <option>Match the source</option>
            </select>
          </label>
          <label>
            Your brief
            <textarea
              minLength={5}
              maxLength={12000}
              required
              rows={7}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="What is the idea? Who is it for? Add source material, desired tone, and anything to avoid."
            />
          </label>
          {!enabled ? (
            <p className="sl-storage-warning">
              Sign in to use AI generation.{' '}
              <a href="/workspace">Open shared workspace →</a>
            </p>
          ) : providers.error ? (
            <p className="sl-storage-warning" role="alert">
              Could not load provider settings.{' '}
              <button type="button" onClick={() => providers.mutate()}>
                Try again
              </button>
            </p>
          ) : (
            !configured && (
              <p className="sl-storage-warning">
                {selected.configured
                  ? 'This provider has no model enabled for the selected format.'
                  : 'This provider needs server-side API credentials. Your administrator can configure it without sharing keys in the browser.'}
              </p>
            )
          )}
          {error && (
            <p className="sl-editor-error" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="sl-button sl-button-primary"
            disabled={
              !enabled ||
              !workspaceId ||
              !configured ||
              !model ||
              busy ||
              !providers.data
            }
          >
            {busy
              ? 'Generating…'
              : kind === 'text'
              ? 'Generate draft ↗'
              : 'Generate image ↗'}
          </button>
          <p className="sl-editor-note">
            Generation uses your configured provider and may incur its normal
            API charges.
          </p>
        </fieldset>
      </form>
      <section className="sl-panel sl-studio-result" aria-live="polite">
        {!result ? (
          <div className="sl-studio-empty">
            <span aria-hidden="true">↗</span>
            <h2>
              {busy
                ? 'Your idea is taking shape…'
                : 'A little spark goes a long way.'}
            </h2>
            <p>
              {busy
                ? 'Your provider is working on the brief.'
                : 'Generated content appears here for you to review.'}
            </p>
          </div>
        ) : result.kind === 'text' ? (
          <>
            <p className="sl-eyebrow">DRAFT PREVIEW</p>
            <h2>{result.title}</h2>
            <p className="sl-generated-body">{result.body}</p>
            <button
              className="sl-button sl-button-primary"
              onClick={() => onDraft(result)}
            >
              Review & save draft ↗
            </button>
            <p className="sl-editor-note">
              {result.provenance.provider} · {result.provenance.model} ·{' '}
              {result.provenance.promptVersion}
            </p>
          </>
        ) : (
          <>
            <p className="sl-eyebrow">IMAGE PREVIEW</p>
            <Image
              unoptimized
              width={1024}
              height={1024}
              src={result.image}
              alt={prompt}
              className="sl-generated-image"
            />
            <a
              className="sl-button sl-button-primary"
              download="signalloop-image.png"
              href={result.image}
            >
              Download image ↓
            </a>
            <p className="sl-editor-note">
              Preview only. Download the image to keep it; media-library saving
              is planned.
            </p>
          </>
        )}
      </section>
    </section>
  );
}
