'use client';
import { useSignalSnapshots } from './use-content';

export function MetricHistory({
  contentId,
  workspaceId,
}: {
  contentId: string;
  workspaceId?: string;
}) {
  const { data, error, mutate } = useSignalSnapshots(contentId, workspaceId);
  return (
    <details className="sl-details">
      <summary>Metric history</summary>
      {error ? (
        <p role="alert">
          Could not load history.{' '}
          <button type="button" onClick={() => mutate()}>
            Try again
          </button>
        </p>
      ) : !data ? (
        <p>Loading snapshots…</p>
      ) : !data.length ? (
        <p>No observations yet. Save metrics to record the first snapshot.</p>
      ) : (
        <div className="sl-snapshot-list">
          {data.map((snapshot) => (
            <div key={snapshot.id}>
              <time>
                {new Date(snapshot.recordedAt).toLocaleString('en-US')}
              </time>
              <span>
                {snapshot.impressions?.toLocaleString('en-US') ?? '—'}{' '}
                impressions ·{' '}
                {snapshot.interactions?.toLocaleString('en-US') ?? '—'}{' '}
                interactions
              </span>
              <small>{snapshot.source}</small>
            </div>
          ))}
        </div>
      )}
    </details>
  );
}
