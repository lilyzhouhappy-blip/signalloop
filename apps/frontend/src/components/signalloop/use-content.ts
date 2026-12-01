'use client';

import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import type { Content } from '@gitroom/frontend/app/(public)/demo/workspace/workspace';

type ServerContent = Omit<Content, 'date'> & {
  scheduledAt: string | null;
  organizationId: string;
};
type Account = {
  id: string;
  name: string;
  providerIdentifier: string;
  disabled: boolean;
};

function fromServer(record: ServerContent): Content {
  const date = record.scheduledAt ? new Date(record.scheduledAt) : null;
  return {
    ...record,
    workspaceId: record.organizationId,
    date: date
      ? new Date(date.getTime() - date.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16)
      : '',
  };
}

async function readResponse<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      Array.isArray(result.message)
        ? result.message.join(' ')
        : result.message || 'The request failed. Please try again.'
    );
  return result as T;
}

export function useSignalContent(enabled: boolean) {
  const fetch = useFetch();
  const context = useSWR<{ id: string; name: string }>(
    enabled ? '/signalloop/context' : null,
    async () =>
      readResponse<{ id: string; name: string }>(
        await fetch('/signalloop/context')
      )
  );
  const content = useSWR<Content[]>(
    enabled && context.data ? ['/signalloop/content', context.data.id] : null,
    async () => {
      const records: Content[] = [];
      let cursor: string | null = null;
      do {
        const page = await readResponse<{
          records: ServerContent[];
          nextCursor: string | null;
        }>(
          await fetch(
            `/signalloop/content?workspaceId=${encodeURIComponent(
              context.data!.id
            )}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`
          )
        );
        records.push(...page.records.map(fromServer));
        cursor = page.nextCursor;
      } while (cursor);
      return records;
    }
  );
  async function save(record: Content) {
    const { date, ...fields } = record;
    const response = await fetch('/signalloop/content', {
      method: 'POST',
      body: JSON.stringify({
        id: fields.id,
        workspaceId: fields.workspaceId,
        revision: fields.revision ?? 0,
        title: fields.title,
        body: fields.body,
        channel: fields.channel,
        status: fields.status,
        tags: fields.tags,
        experiment: fields.experiment,
        variant: fields.variant,
        impressions: fields.impressions,
        interactions: fields.interactions,
        integrationId: fields.integrationId || null,
        parentId: fields.parentId || null,
        scheduledAt: date ? new Date(date).toISOString() : null,
      }),
    });
    if (response.status === 409) void content.mutate().catch(() => {});
    const result = fromServer(await readResponse<ServerContent>(response));
    await content.mutate(
      (current) =>
        current?.some((item) => item.id === result.id)
          ? current.map((item) => (item.id === result.id ? result : item))
          : [...(current || []), result],
      { revalidate: false }
    );
    return result;
  }
  return {
    ...content,
    error: context.error || content.error,
    workspace: context.data,
    retry: async () => {
      await context.mutate();
      await content.mutate();
    },
    save,
  };
}

export function useSignalSnapshots(contentId?: string, workspaceId?: string) {
  const fetch = useFetch();
  return useSWR<MetricSnapshot[]>(
    contentId && workspaceId
      ? ['/signalloop/snapshots', workspaceId, contentId]
      : null,
    async () =>
      readResponse<MetricSnapshot[]>(
        await fetch(`/signalloop/content/${contentId}/snapshots`)
      )
  );
}
type MetricSnapshot = {
  id: string;
  impressions: number | null;
  interactions: number | null;
  recordedAt: string;
  source: string;
};

export function useSignalAccounts(enabled: boolean, workspaceId?: string) {
  const fetch = useFetch();
  return useSWR<Account[]>(
    enabled && workspaceId ? ['/signalloop/accounts', workspaceId] : null,
    async () =>
      readResponse<Account[]>(
        await fetch(
          `/signalloop/accounts?workspaceId=${encodeURIComponent(workspaceId!)}`
        )
      )
  );
}
