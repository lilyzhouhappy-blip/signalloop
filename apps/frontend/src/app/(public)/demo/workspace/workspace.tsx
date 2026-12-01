'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { signalChannelProviders } from '@gitroom/helpers/signalloop/channels';
import { MetricHistory } from '@gitroom/frontend/components/signalloop/metric-history';
import { ContentStudio } from '@gitroom/frontend/components/signalloop/content-studio';
import { SignalMark } from '@gitroom/frontend/components/signalloop/signal-mark';
import { AddChannelDialog } from '@gitroom/frontend/components/signalloop/add-channel';
import {
  useSignalAccounts,
  useSignalContent,
} from '@gitroom/frontend/components/signalloop/use-content';

const channels = [
  'Instagram',
  'YouTube',
  'X',
  'LinkedIn',
  'Xiaohongshu',
  'Douyin',
] as const;
const statuses = [
  'Idea',
  'Draft',
  'Scheduled',
  'Published',
  'Archived',
] as const;
const sections = [
  'Overview',
  'Content Database',
  'Content Studio',
  'Calendar',
  'Analytics',
  'Experiments',
  'Channels & Accounts',
] as const;
type Section = (typeof sections)[number];
const recordSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  body: z.string(),
  channel: z.enum(channels),
  status: z.enum(statuses),
  date: z.string(),
  tags: z.array(z.string()),
  experiment: z.string(),
  variant: z.enum(['', 'A', 'B']),
  impressions: z.number().nonnegative().nullable(),
  interactions: z.number().nonnegative().nullable(),
  revision: z.number().int().nonnegative().optional(),
  integrationId: z.string().nullable().optional(),
  parentId: z.string().nullable().optional(),
  workspaceId: z.string().optional(),
});
export type Content = z.infer<typeof recordSchema>;
const storageSchema = z.object({
  version: z.literal(1),
  records: z.array(recordSchema),
});
const STORAGE_KEY = 'signalloop.workspace.v1';
const copy = {
  Overview: [
    'A LITTLE STRUCTURE. A LOT OF POSSIBILITY.',
    'Your next great post starts here.',
  ],
  'Content Database': ['YOUR CONTENT, CONNECTED.', 'A home for every idea.'],
  'Content Studio': [
    'A FRESH PERSPECTIVE, ON DEMAND.',
    'Make room for your next idea.',
  ],
  Calendar: ['FIND YOUR PUBLISHING RHYTHM.', 'Make room for great content.'],
  Analytics: ['FOLLOW THE SIGNAL.', 'See what resonates.'],
  Experiments: [
    'LESS GUESSING. MORE LEARNING.',
    'Make your next post smarter.',
  ],
  'Channels & Accounts': [
    'YOUR CHANNELS, TOGETHER.',
    'One workspace. Many voices.',
  ],
} satisfies Record<Section, string[]>;

function dateInput(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(date.getDate()).padStart(2, '0')}T${String(
    date.getHours()
  ).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
function sampleRecords(): Content[] {
  const samples = [
    [
      'The quiet power of showing up',
      'Instagram',
      'Published',
      'Storytelling,Community',
      'Opening hooks',
      'A',
      12400,
      620,
    ],
    [
      'Stop waiting for the perfect idea',
      'Instagram',
      'Published',
      'Tutorial,Community',
      'Opening hooks',
      'B',
      9800,
      686,
    ],
    [
      'One idea. Six ways to tell it.',
      'LinkedIn',
      'Scheduled',
      'Tutorial,Repurposing',
      '',
      '',
      null,
      null,
    ],
    [
      'Inside the creative process',
      'YouTube',
      'Draft',
      'Behind the scenes',
      '',
      '',
      null,
      null,
    ],
    [
      'Small experiments, better content',
      'X',
      'Scheduled',
      'Experiment,Build in public',
      '',
      '',
      null,
      null,
    ],
    [
      'A creator’s weekly reset',
      'Xiaohongshu',
      'Idea',
      'Tutorial,Lifestyle',
      '',
      '',
      null,
      null,
    ],
  ];
  return samples.map((row, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index - 2);
    date.setHours(10 + index, 0, 0, 0);
    return {
      id: `sample-${index}`,
      title: row[0],
      body: `${row[0]}\n\nBuild a creative habit that works for you. Save this idea for your next planning session.`,
      channel: row[1],
      status: row[2],
      tags: String(row[3]).split(','),
      experiment: row[4],
      variant: row[5],
      impressions: row[6],
      interactions: row[7],
      date: dateInput(date),
    } as Content;
  });
}
function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    Overview: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    'Content Database': 'M3 4h18v16H3zM3 10h18M9 4v16',
    Calendar: 'M4 5h16v16H4zM8 3v4M16 3v4M4 11h16',
    Analytics: 'M4 3v18h18M8 16l4-5 4 2 5-8',
    Experiments: 'M8 3h8M10 3v7L4 20h16l-6-10V3M7 15h10',
    plus: 'M12 5v14M5 12h14',
    arrow: 'M5 19L19 5M5 5h14v14',
    search: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    close: 'M6 6l12 12M18 6L6 18',
    export: 'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',
  };
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.arrow} />
    </svg>
  );
}
function Channel({ name }: { name: Content['channel'] }) {
  return (
    <span className="sl-channel">
      <span className={`sl-channel-dot sl-${name.toLowerCase()}`} />
      {name}
    </span>
  );
}
function rate(record: Content) {
  return record.impressions && record.interactions !== null
    ? (record.interactions / record.impressions) * 100
    : null;
}
function percent(value: number | null) {
  return value === null ? '—' : `${value.toFixed(1)}%`;
}
function humanDate(value: string) {
  return value
    ? new Date(value).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : 'Unscheduled';
}

export default function SignalLoopWorkspace({
  shared = false,
}: {
  shared?: boolean;
}) {
  const cloud = useSignalContent(shared);
  const accounts = useSignalAccounts(shared, cloud.workspace?.id);
  const [saving, setSaving] = useState(false);
  const [addingChannel, setAddingChannel] = useState(false);
  const [section, setSection] = useState<Section>('Overview');
  const [records, setRecords] = useState<Content[]>([]);
  const [localReady, setReady] = useState(false);
  const ready = shared ? cloud.data !== undefined : localReady;
  const [message, setMessage] = useState('');
  const [editorError, setEditorError] = useState('');
  const [storageProblem, setStorageProblem] = useState('');
  const [query, setQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('All channels');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [editor, setEditor] = useState<Content | null>(null);
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [tagFilter, setTagFilter] = useState('All tags');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const saveBlocked = useRef(false);
  const savedSnapshot = useRef<string | null>(null);

  useEffect(() => {
    if (shared) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      savedSnapshot.current = raw;
      setRecords(
        raw ? storageSchema.parse(JSON.parse(raw)).records : sampleRecords()
      );
    } catch {
      saveBlocked.current = true;
      setStorageProblem(
        'Saved data could not be loaded. Your stored copy has been preserved. Export any open changes before leaving.'
      );
    }
    setReady(true);
  }, [shared]);
  useEffect(() => {
    if (shared && cloud.data) setRecords(cloud.data);
  }, [shared, cloud.data]);
  useEffect(() => {
    if (shared || !ready || saveBlocked.current) return;
    try {
      if (window.localStorage.getItem(STORAGE_KEY) !== savedSnapshot.current) {
        saveBlocked.current = true;
        setStorageProblem(
          'This workspace changed in another tab. Your new changes are not saved. Export them, then reload to load the latest saved copy.'
        );
        return;
      }
      const snapshot = JSON.stringify({ version: 1, records });
      window.localStorage.setItem(STORAGE_KEY, snapshot);
      savedSnapshot.current = snapshot;
    } catch {
      saveBlocked.current = true;
      setStorageProblem(
        'Browser storage is unavailable. Export your work before leaving.'
      );
    }
  }, [records, ready, shared]);
  useEffect(() => {
    if (editor && !dialogRef.current?.open) dialogRef.current?.showModal();
    if (!editor && dialogRef.current?.open) dialogRef.current.close();
  }, [editor]);

  const active = records.filter((record) => record.status !== 'Archived');
  const tags = [...new Set(records.flatMap((record) => record.tags))].sort();
  const filtered = records.filter(
    (record) =>
      (record.status !== 'Archived' || statusFilter === 'Archived') &&
      `${record.title} ${record.body} ${record.tags.join(' ')}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (channelFilter === 'All channels' || channelFilter === record.channel) &&
      (statusFilter === 'All statuses' || statusFilter === record.status) &&
      (tagFilter === 'All tags' || record.tags.includes(tagFilter))
  );
  const measured = active.filter(
    (record) =>
      record.status === 'Published' &&
      record.impressions !== null &&
      record.interactions !== null
  );
  const impressions = measured.reduce(
    (sum, record) => sum + (record.impressions || 0),
    0
  );
  const interactions = measured.reduce(
    (sum, record) => sum + (record.interactions || 0),
    0
  );
  const upcoming = [...active]
    .filter((record) => record.status === 'Scheduled')
    .sort((a, b) => a.date.localeCompare(b.date));
  const experiments = [
    ...new Set(active.map((record) => record.experiment).filter(Boolean)),
  ];

  function create(date?: string) {
    setEditorError('');
    setEditor({
      id: crypto.randomUUID(),
      workspaceId: shared ? cloud.workspace?.id : undefined,
      title: '',
      body: '',
      channel: 'Instagram',
      status: 'Draft',
      date: date || '',
      tags: [],
      experiment: '',
      variant: '',
      impressions: null,
      interactions: null,
    });
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    if (
      (editor.status === 'Scheduled' || editor.status === 'Published') &&
      !editor.date
    ) {
      setEditorError('Choose a date for scheduled or published content.');
      return;
    }
    if (editor.variant && !editor.experiment.trim()) {
      setEditorError('Name the experiment before assigning a variant.');
      return;
    }
    const parsed = recordSchema.safeParse({
      ...editor,
      title: editor.title.trim(),
      experiment: editor.experiment.trim(),
      tags: [...new Set(editor.tags.map((tag) => tag.trim()).filter(Boolean))],
    });
    if (!parsed.success) {
      setEditorError('Check the title and metrics before saving.');
      return;
    }
    if (shared) {
      setSaving(true);
      try {
        await cloud.save(parsed.data);
        setEditor(null);
        setEditorError('');
        setMessage('Content saved to your workspace.');
      } catch (error) {
        setEditorError(
          error instanceof Error
            ? error.message
            : 'Could not save content. Your changes remain in the editor.'
        );
      } finally {
        setSaving(false);
      }
      return;
    }
    setRecords((current) =>
      current.some((item) => item.id === editor.id)
        ? current.map((item) => (item.id === editor.id ? parsed.data : item))
        : [...current, parsed.data]
    );
    setEditor(null);
    setEditorError('');
    setMessage('Content updated.');
  }
  function downloadRecords(contents: Content[]) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, records: contents }, null, 2)], {
        type: 'application/json',
      })
    );
    link.download = 'signalloop-content.json';
    link.click();
    URL.revokeObjectURL(link.href);
  }
  function exportData() {
    downloadRecords(records);
  }
  function changeSection(next: Section) {
    setSection(next);
    setQuery('');
    setChannelFilter('All channels');
    setStatusFilter('All statuses');
    setTagFilter('All tags');
  }
  function contentTable(items: Content[]) {
    return (
      <div className="sl-table-scroll">
        <table className="sl-table">
          <thead>
            <tr>
              <th>CONTENT</th>
              <th>CHANNEL</th>
              <th>STATUS</th>
              <th>TAGS</th>
              <th>DATE</th>
              <th>ENGAGEMENT</th>
            </tr>
          </thead>
          <tbody>
            {items.map((record) => (
              <tr key={record.id}>
                <td>
                  <button
                    className="sl-record-title"
                    onClick={() => setEditor(record)}
                  >
                    {record.title}
                  </button>
                  <span className="sl-subtext">
                    {record.body.split('\n').filter(Boolean)[1] ||
                      'Your next idea, taking shape.'}
                  </span>
                </td>
                <td>
                  <Channel name={record.channel} />
                </td>
                <td>
                  <span
                    className={`sl-status sl-status-${record.status.toLowerCase()}`}
                  >
                    {record.status}
                  </span>
                </td>
                <td>
                  <div className="sl-tags">
                    {record.tags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => {
                          setTagFilter(tag);
                          setSection('Content Database');
                        }}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </td>
                <td>{humanDate(record.date)}</td>
                <td className="sl-number">{percent(rate(record))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && (
          <div className="sl-empty">
            No content here yet. Create a post or adjust your filters.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="sl-app">
      <aside className="sl-sidebar">
        <a
          href={shared ? '/workspace' : '/demo/workspace'}
          className="sl-brand"
        >
          <SignalMark size={35} />
          SignalLoop<span className="sl-beta">BETA</span>
        </a>
        <div className="sl-workspace-label">
          <span className="sl-avatar">S</span>
          <div>
            {shared
              ? cloud.workspace?.name || 'Studio workspace'
              : 'Studio workspace'}
            <small>
              {shared
                ? 'Shared workspace · PostgreSQL'
                : 'Personal · Local prototype'}
            </small>
          </div>
        </div>
        <p className="sl-nav-label">YOUR WORKSPACE</p>
        <nav aria-label="Main navigation">
          {sections.map((item) => (
            <button
              key={item}
              className={section === item ? 'is-active' : ''}
              onClick={() => changeSection(item)}
              aria-current={section === item ? 'page' : undefined}
            >
              <Icon name={item} />
              {item}
              {item === 'Content Database' && (
                <span className="sl-nav-count">{active.length}</span>
              )}
            </button>
          ))}
        </nav>
        <button
          className="sl-add-channel-button"
          onClick={() => setAddingChannel(true)}
        >
          <Icon name="plus" /> Add channel
        </button>
        <div className="sl-sidebar-card">
          <span className="sl-orbit" aria-hidden="true">
            ↗
          </span>
          <h3>
            Good content.
            <br />
            Better with a system.
          </h3>
          <p>
            One place to plan, publish,
            <br />
            and find your signal.
          </p>
          <button onClick={() => changeSection('Experiments')}>
            Explore experiments <Icon name="arrow" />
          </button>
        </div>
        <a className="sl-back" href="/">
          ← Back to website
        </a>
        {!shared && (
          <a className="sl-back" href="/workspace">
            Open shared workspace →
          </a>
        )}
        <div className="sl-profile">
          <span className="sl-avatar">Y</span>
          <div>
            Your creative space
            <small>
              {shared
                ? 'English · Workspace database'
                : 'English · Browser storage'}
            </small>
          </div>
        </div>
      </aside>
      <main className="sl-main">
        <header className="sl-topbar">
          <div>
            Workspace <span>/</span> {section}
          </div>
          <div>
            <span className="sl-local-indicator" />{' '}
            {shared ? 'Shared workspace' : 'Local prototype'}{' '}
            <span className="sl-avatar sl-avatar-small">Y</span>
          </div>
        </header>
        <div className="sl-page">
          <div className="sl-heading">
            <div>
              <p className="sl-eyebrow">{copy[section][0]}</p>
              <h1>{copy[section][1]}</h1>
              <p>Turn scattered ideas into a creative rhythm.</p>
            </div>
            <button
              className="sl-button sl-button-primary"
              disabled={!ready || saving || (!!cloud.error && shared)}
              onClick={() => create()}
            >
              <Icon name="plus" /> Create content
            </button>
          </div>
          <div className="sl-local-note">
            {shared
              ? 'Content is saved to your signed-in workspace. Times use this device’s timezone. Scheduled content is a plan; publishing workflows are not connected yet.'
              : 'Sample content is included to explore the workflow. Changes stay in this browser. Scheduled posts are plans; automatic publishing is not connected.'}
          </div>
          {shared && cloud.error && (
            <div className="sl-storage-warning" role="alert">
              Could not load your workspace. {cloud.error.message}{' '}
              <button onClick={() => cloud.retry()}>Try again</button>
            </div>
          )}
          {storageProblem && (
            <div className="sl-storage-warning" role="alert">
              {storageProblem}{' '}
              <button onClick={exportData}>Export open changes</button>
            </div>
          )}
          {!ready ? (
            <div className="sl-empty" role="status">
              {cloud.error && shared
                ? 'Workspace unavailable. Your saved content has not been changed.'
                : 'Loading your workspace…'}
            </div>
          ) : (
            <>
              {section === 'Overview' && (
                <>
                  <section className="sl-feature-grid">
                    <article className="sl-feature sl-feature-pink">
                      <div>
                        <span className="sl-eyebrow">
                          MAKE SOMETHING WORTH SHARING
                        </span>
                        <h2>
                          Less scattered.
                          <br />
                          More social.
                        </h2>
                        <p>
                          A little planning makes room
                          <br />
                          for a lot more creativity.
                        </p>
                        <button
                          onClick={() => changeSection('Content Database')}
                        >
                          Open content database <Icon name="arrow" />
                        </button>
                      </div>
                      <div className="sl-art" aria-hidden="true">
                        <div className="sl-art-orbit" />
                        <div className="sl-art-card">
                          <span>THE NEXT BIG IDEA</span>
                          <b>
                            Start small.
                            <br />
                            Show up.
                            <br />
                            <em>Find your signal.</em>
                          </b>
                          <i>INSTAGRAM · DRAFT</i>
                        </div>
                        <span className="sl-art-star">✳</span>
                        <div className="sl-art-pill">Ideas → Impact</div>
                      </div>
                    </article>
                    <article className="sl-feature sl-feature-dark">
                      <span className="sl-eyebrow">YOUR CONTENT PULSE</span>
                      <div className="sl-pulse-value">
                        {impressions.toLocaleString('en-US')}
                        <span>recorded impressions</span>
                      </div>
                      <div
                        className="sl-mini-bars"
                        aria-label="Impressions by published post"
                      >
                        {measured.map((record) => (
                          <div
                            key={record.id}
                            title={`${record.title}: ${record.impressions}`}
                            style={{
                              height: `${Math.max(
                                8,
                                ((record.impressions || 0) /
                                  Math.max(
                                    ...measured.map(
                                      (item) => item.impressions || 0
                                    ),
                                    1
                                  )) *
                                  100
                              )}%`,
                            }}
                          />
                        ))}
                      </div>
                      <button onClick={() => changeSection('Analytics')}>
                        See the full picture <Icon name="arrow" />
                      </button>
                    </article>
                  </section>
                  <section className="sl-stats">
                    <article>
                      <span>Content in motion</span>
                      <b>{active.length.toString().padStart(2, '0')}</b>
                      <small>Ideas, drafts & published posts</small>
                    </article>
                    <article>
                      <span>Planned & ready</span>
                      <b>{upcoming.length.toString().padStart(2, '0')}</b>
                      <small>In your publishing calendar</small>
                    </article>
                    <article>
                      <span>Engagement rate</span>
                      <b>
                        {percent(
                          impressions
                            ? (interactions / impressions) * 100
                            : null
                        )}
                      </b>
                      <small>Weighted by recorded impressions</small>
                    </article>
                    <article>
                      <span>Active experiments</span>
                      <b>{experiments.length.toString().padStart(2, '0')}</b>
                      <small>New things to learn</small>
                    </article>
                  </section>
                  <section className="sl-panel">
                    <div className="sl-panel-heading">
                      <div>
                        <p className="sl-eyebrow">ON YOUR RADAR</p>
                        <h2>Your content, at a glance.</h2>
                      </div>
                      <button
                        className="sl-text-button"
                        onClick={() => changeSection('Content Database')}
                      >
                        View all content <Icon name="arrow" />
                      </button>
                    </div>
                    {contentTable(active.slice(0, 4))}
                  </section>
                  <section className="sl-bottom-banner">
                    <Icon name="Experiments" />
                    <div>
                      <h3>Every post is a chance to learn.</h3>
                      <p>
                        Tag your content. Compare ideas. Build on what works.
                      </p>
                    </div>
                    <button
                      className="sl-button"
                      onClick={() => changeSection('Experiments')}
                    >
                      Explore experiments <Icon name="arrow" />
                    </button>
                  </section>
                </>
              )}
              {section === 'Content Database' && (
                <section className="sl-panel">
                  <div className="sl-filterbar">
                    <label className="sl-search">
                      <Icon name="search" />
                      <input
                        aria-label="Search content"
                        placeholder="Search content or tags…"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                      />
                    </label>
                    <select
                      aria-label="Filter channel"
                      value={channelFilter}
                      onChange={(event) => setChannelFilter(event.target.value)}
                    >
                      <option>All channels</option>
                      {channels.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                    <select
                      aria-label="Filter status"
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value)}
                    >
                      <option>All statuses</option>
                      {statuses.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                    <select
                      aria-label="Filter tag"
                      value={tagFilter}
                      onChange={(event) => setTagFilter(event.target.value)}
                    >
                      <option>All tags</option>
                      {tags.map((tag) => (
                        <option key={tag}>{tag}</option>
                      ))}
                    </select>
                    <button className="sl-button" onClick={exportData}>
                      <Icon name="export" /> Export JSON
                    </button>
                  </div>
                  {contentTable(filtered)}
                  <div className="sl-table-footer">
                    {filtered.length} records · Click any title to edit
                  </div>
                </section>
              )}
              {section === 'Content Studio' && (
                <ContentStudio
                  enabled={shared}
                  workspaceId={cloud.workspace?.id}
                  onDraft={(draft) => {
                    setEditorError('');
                    setEditor({
                      id: crypto.randomUUID(),
                      workspaceId: draft.workspaceId,
                      title: draft.title,
                      body: draft.body,
                      channel: draft.provenance.channel as Content['channel'],
                      status: 'Draft',
                      date: '',
                      tags: ['AI generated'],
                      experiment: '',
                      variant: '',
                      impressions: null,
                      interactions: null,
                    });
                  }}
                />
              )}
              {section === 'Calendar' && (
                <section className="sl-panel">
                  <div className="sl-panel-heading">
                    <h2>
                      {month.toLocaleDateString('en-US', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </h2>
                    <div className="sl-calendar-actions">
                      <button
                        className="sl-button"
                        aria-label="Previous month"
                        onClick={() =>
                          setMonth(
                            new Date(
                              month.getFullYear(),
                              month.getMonth() - 1,
                              1
                            )
                          )
                        }
                      >
                        ←
                      </button>
                      <button
                        className="sl-button"
                        onClick={() =>
                          setMonth(
                            new Date(
                              new Date().getFullYear(),
                              new Date().getMonth(),
                              1
                            )
                          )
                        }
                      >
                        Today
                      </button>
                      <button
                        className="sl-button"
                        aria-label="Next month"
                        onClick={() =>
                          setMonth(
                            new Date(
                              month.getFullYear(),
                              month.getMonth() + 1,
                              1
                            )
                          )
                        }
                      >
                        →
                      </button>
                    </div>
                  </div>
                  <div className="sl-calendar-scroll">
                    <div className="sl-calendar">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                        (day) => (
                          <div className="sl-weekday" key={day}>
                            {day}
                          </div>
                        )
                      )}
                      {Array.from(
                        {
                          length:
                            Math.ceil(
                              (month.getDay() +
                                new Date(
                                  month.getFullYear(),
                                  month.getMonth() + 1,
                                  0
                                ).getDate()) /
                                7
                            ) * 7,
                        },
                        (_, index) => {
                          const date = new Date(
                            month.getFullYear(),
                            month.getMonth(),
                            index - month.getDay() + 1
                          );
                          const key = dateInput(date).slice(0, 10);
                          return (
                            <div
                              key={key}
                              className={`sl-day ${
                                date.getMonth() !== month.getMonth()
                                  ? 'sl-day-muted'
                                  : ''
                              } ${
                                key === dateInput(new Date()).slice(0, 10)
                                  ? 'sl-day-today'
                                  : ''
                              }`}
                            >
                              <div className="sl-day-heading">
                                <span>{date.getDate()}</span>
                                <button
                                  aria-label={`Create content for ${key}`}
                                  onClick={() => create(`${key}T10:00`)}
                                >
                                  +
                                </button>
                              </div>
                              {active
                                .filter((record) => record.date.startsWith(key))
                                .map((record) => (
                                  <button
                                    className="sl-calendar-post"
                                    key={record.id}
                                    onClick={() => setEditor(record)}
                                  >
                                    <Channel name={record.channel} />
                                    <b>{record.title}</b>
                                    <small>
                                      {record.date.slice(11)} · {record.status}
                                    </small>
                                  </button>
                                ))}
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                </section>
              )}
              {section === 'Analytics' && (
                <>
                  <section className="sl-stats">
                    <article>
                      <span>Measured posts</span>
                      <b>{measured.length}</b>
                      <small>Published with complete metrics</small>
                    </article>
                    <article>
                      <span>Impressions</span>
                      <b>{impressions.toLocaleString('en-US')}</b>
                      <small>Manual observations</small>
                    </article>
                    <article>
                      <span>Interactions</span>
                      <b>{interactions.toLocaleString('en-US')}</b>
                      <small>Combined recorded interactions</small>
                    </article>
                    <article>
                      <span>Engagement rate</span>
                      <b>
                        {percent(
                          impressions
                            ? (interactions / impressions) * 100
                            : null
                        )}
                      </b>
                      <small>Not a cross-platform benchmark</small>
                    </article>
                  </section>
                  <section className="sl-panel">
                    <div className="sl-panel-heading">
                      <div>
                        <p className="sl-eyebrow">FIND YOUR PATTERNS</p>
                        <h2>Performance by tag</h2>
                        <p>
                          A post can belong to multiple tags. Results are
                          descriptive.
                        </p>
                      </div>
                    </div>
                    <div className="sl-tag-performance">
                      {tags.map((tag) => {
                        const group = measured.filter((record) =>
                          record.tags.includes(tag)
                        );
                        const total = group.reduce(
                          (sum, record) => sum + (record.impressions || 0),
                          0
                        );
                        const engagement = group.reduce(
                          (sum, record) => sum + (record.interactions || 0),
                          0
                        );
                        return (
                          <div key={tag}>
                            <span>
                              {tag}
                              <small>{group.length} measured posts</small>
                            </span>
                            <div className="sl-performance-track">
                              <span
                                style={{
                                  width: `${
                                    total
                                      ? Math.min(
                                          100,
                                          (engagement / total) * 1000
                                        )
                                      : 0
                                  }%`,
                                }}
                              />
                            </div>
                            <b>
                              {percent(
                                total ? (engagement / total) * 100 : null
                              )}
                            </b>
                          </div>
                        );
                      })}
                      {!measured.length && (
                        <p className="sl-empty">
                          Add metrics to a published post to start finding
                          patterns.
                        </p>
                      )}
                    </div>
                  </section>
                </>
              )}
              {section === 'Channels & Accounts' && (
                <section className="sl-panel">
                  <div className="sl-panel-heading">
                    <div>
                      <p className="sl-eyebrow">CONNECTED ACCOUNTS</p>
                      <h2>Bring your channels together.</h2>
                      <p>
                        Account connections use the existing platform
                        authorization flow.
                      </p>
                    </div>
                    <button
                      className="sl-button sl-button-primary"
                      onClick={() => setAddingChannel(true)}
                    >
                      <Icon name="plus" /> Add channel
                    </button>
                  </div>
                  {!shared ? (
                    <div className="sl-empty">
                      Sign in to connect and select real social accounts.{' '}
                      <a href="/workspace">Open shared workspace →</a>
                    </div>
                  ) : accounts.error ? (
                    <div className="sl-empty" role="alert">
                      Could not load accounts.{' '}
                      <button onClick={() => accounts.mutate()}>
                        Try again
                      </button>
                    </div>
                  ) : !accounts.data ? (
                    <div className="sl-empty">Loading accounts…</div>
                  ) : !accounts.data.length ? (
                    <div className="sl-empty">
                      No accounts connected yet. Use Add channel to add your
                      first channel.
                    </div>
                  ) : (
                    <div className="sl-account-list">
                      {accounts.data.map((account) => (
                        <article key={account.id}>
                          <span className="sl-avatar">
                            {account.name.slice(0, 1).toUpperCase()}
                          </span>
                          <div>
                            <b>{account.name}</b>
                            <small>{account.providerIdentifier}</small>
                          </div>
                          <span
                            className={`sl-status ${
                              account.disabled
                                ? 'sl-status-idea'
                                : 'sl-status-published'
                            }`}
                          >
                            {account.disabled ? 'Disabled' : 'Connected'}
                          </span>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}
              {section === 'Experiments' && (
                <>
                  <div className="sl-experiment-intro">
                    <span className="sl-experiment-glyph">
                      <Icon name="Experiments" />
                    </span>
                    <div>
                      <h2>Small changes. Useful signals.</h2>
                      <p>
                        Give a post an experiment name and variant A or B. Add
                        metrics to compare outcomes.
                      </p>
                      <small>
                        Natural reach is not randomized. These comparisons
                        describe observations and do not establish causation.
                      </small>
                    </div>
                    <button
                      className="sl-button sl-button-primary"
                      onClick={() => create()}
                    >
                      Add a variant <Icon name="plus" />
                    </button>
                  </div>
                  <div className="sl-experiments">
                    {experiments.map((name) => (
                      <article className="sl-panel" key={name}>
                        <div className="sl-panel-heading">
                          <div>
                            <p className="sl-eyebrow">CONTENT EXPERIMENT</p>
                            <h2>{name}</h2>
                          </div>
                          <span className="sl-status sl-status-draft">
                            Exploratory
                          </span>
                        </div>
                        <div className="sl-variants">
                          {(['A', 'B'] as const).map((variant) => {
                            const group = active.filter(
                              (record) =>
                                record.experiment === name &&
                                record.variant === variant
                            );
                            const data = group.filter(
                              (record) =>
                                record.status === 'Published' &&
                                record.impressions !== null &&
                                record.interactions !== null
                            );
                            const total = data.reduce(
                              (sum, record) => sum + (record.impressions || 0),
                              0
                            );
                            const engagement = data.reduce(
                              (sum, record) => sum + (record.interactions || 0),
                              0
                            );
                            return (
                              <div key={variant}>
                                <span className="sl-variant-label">
                                  VARIANT {variant}
                                </span>
                                <strong>
                                  {percent(
                                    total ? (engagement / total) * 100 : null
                                  )}
                                </strong>
                                <p>Engagement rate</p>
                                <small>
                                  {data.length} measured posts ·{' '}
                                  {total.toLocaleString('en-US')} impressions
                                </small>
                                {group.map((record) => (
                                  <button
                                    className="sl-variant-post"
                                    key={record.id}
                                    onClick={() => setEditor(record)}
                                  >
                                    {record.title} ↗
                                  </button>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                        <p className="sl-experiment-caveat">
                          Exploratory comparison · No winner declared. Check
                          sample size, channel, timing, and observation window
                          before drawing conclusions.
                        </p>
                      </article>
                    ))}
                    {!experiments.length && (
                      <div className="sl-panel sl-empty">
                        Create your first experiment by assigning a name and
                        variant to a content record.
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}
          <footer className="sl-footer">
            <span>SignalLoop — Find your rhythm. Follow your signal.</span>
            <button onClick={exportData} disabled={!ready}>
              Export workspace
            </button>
          </footer>
        </div>
      </main>
      <AddChannelDialog
        open={addingChannel}
        onClose={() => {
          setAddingChannel(false);
          if (shared) void accounts.mutate();
        }}
        shared={shared}
      />
      <dialog
        ref={dialogRef}
        className="sl-dialog"
        aria-labelledby="sl-editor-title"
        aria-describedby={editorError ? 'sl-editor-error' : undefined}
        onCancel={(event) => {
          if (saving) event.preventDefault();
          else setEditor(null);
        }}
        onClose={() => setEditor(null)}
      >
        {editor && (
          <form onSubmit={save}>
            <fieldset disabled={saving} className="sl-editor-fieldset">
              <div className="sl-dialog-header">
                <div>
                  <p className="sl-eyebrow">CONTENT STUDIO</p>
                  <h2 id="sl-editor-title">
                    {records.some((record) => record.id === editor.id)
                      ? 'Give your idea shape.'
                      : 'Start with an idea.'}
                  </h2>
                </div>
                <button
                  className="sl-icon-button"
                  type="button"
                  aria-label="Close editor"
                  onClick={() => setEditor(null)}
                >
                  <Icon name="close" />
                </button>
              </div>
              <label>
                Title
                <input
                  autoFocus
                  required
                  maxLength={180}
                  value={editor.title}
                  onChange={(event) =>
                    setEditor({ ...editor, title: event.target.value })
                  }
                  placeholder="What is worth sharing?"
                />
              </label>
              <label>
                Content
                <textarea
                  rows={5}
                  value={editor.body}
                  onChange={(event) =>
                    setEditor({ ...editor, body: event.target.value })
                  }
                  placeholder="Write your post here…"
                />
              </label>
              <div className="sl-form-grid">
                <label>
                  Channel
                  <select
                    value={editor.channel}
                    onChange={(event) =>
                      setEditor({
                        ...editor,
                        channel: event.target.value as Content['channel'],
                        integrationId: null,
                      })
                    }
                  >
                    {channels.map((channel) => (
                      <option key={channel}>{channel}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Status
                  <select
                    value={editor.status}
                    onChange={(event) =>
                      setEditor({
                        ...editor,
                        status: event.target.value as Content['status'],
                      })
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Planned / published time
                  <input
                    type="datetime-local"
                    value={editor.date}
                    onChange={(event) =>
                      setEditor({ ...editor, date: event.target.value })
                    }
                  />
                </label>
                <label>
                  Tags (comma-separated)
                  <input
                    value={editor.tags.join(',')}
                    onChange={(event) =>
                      setEditor({
                        ...editor,
                        tags: event.target.value.split(','),
                      })
                    }
                    placeholder="Tutorial, Community"
                  />
                </label>
              </div>
              {shared && (
                <label>
                  Connected account
                  <select
                    value={editor.integrationId || ''}
                    onChange={(event) =>
                      setEditor({
                        ...editor,
                        integrationId: event.target.value || null,
                      })
                    }
                  >
                    <option value="">No account assigned</option>
                    {(accounts.data || [])
                      .filter(
                        (account) =>
                          !account.disabled &&
                          signalChannelProviders[editor.channel]?.includes(
                            account.providerIdentifier
                          )
                      )
                      .map((account) => (
                        <option value={account.id} key={account.id}>
                          {account.name} · {account.providerIdentifier}
                        </option>
                      ))}
                  </select>
                  <small>
                    {accounts.error
                      ? 'Accounts could not be loaded. Try again in Channels & Accounts.'
                      : 'Only active accounts matching the selected channel are shown.'}
                  </small>
                </label>
              )}
              {shared && (
                <label>
                  Parent content
                  <select
                    value={editor.parentId || ''}
                    onChange={(event) =>
                      setEditor({
                        ...editor,
                        parentId: event.target.value || null,
                      })
                    }
                  >
                    <option value="">Standalone content</option>
                    {records
                      .filter(
                        (record) => record.id !== editor.id && !record.parentId
                      )
                      .map((record) => (
                        <option key={record.id} value={record.id}>
                          {record.title}
                        </option>
                      ))}
                  </select>
                  <small>Link platform versions to one original idea.</small>
                </label>
              )}
              <details
                className="sl-details"
                open={!!editor.experiment || editor.status === 'Published'}
              >
                <summary>Metrics & experiment</summary>
                <div className="sl-form-grid">
                  <label>
                    Impressions
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={editor.impressions ?? ''}
                      onChange={(event) =>
                        setEditor({
                          ...editor,
                          impressions:
                            event.target.value === ''
                              ? null
                              : Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label>
                    Total interactions
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={editor.interactions ?? ''}
                      onChange={(event) =>
                        setEditor({
                          ...editor,
                          interactions:
                            event.target.value === ''
                              ? null
                              : Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label>
                    Experiment name
                    <input
                      value={editor.experiment}
                      onChange={(event) =>
                        setEditor({ ...editor, experiment: event.target.value })
                      }
                      placeholder="e.g. Opening hooks"
                    />
                  </label>
                  <label>
                    Variant
                    <select
                      value={editor.variant}
                      onChange={(event) =>
                        setEditor({
                          ...editor,
                          variant: event.target.value as Content['variant'],
                        })
                      }
                    >
                      <option value="">Not assigned</option>
                      <option>A</option>
                      <option>B</option>
                    </select>
                  </label>
                </div>
              </details>
              {shared && !!editor.revision && (
                <MetricHistory
                  contentId={editor.id}
                  workspaceId={editor.workspaceId}
                />
              )}
              {editorError && (
                <p
                  className="sl-editor-error"
                  id="sl-editor-error"
                  role="alert"
                >
                  {editorError}
                </p>
              )}
              <p className="sl-editor-note">
                {shared
                  ? 'Saved to your workspace. AI generation and automatic publishing will be connected in a later delivery.'
                  : 'Manual content editor · AI generation and platform connections are coming in a later delivery.'}
              </p>
              <div className="sl-dialog-footer">
                {shared && (
                  <button
                    type="button"
                    className="sl-button"
                    onClick={() => downloadRecords([editor])}
                  >
                    Export draft
                  </button>
                )}
                {records.some((record) => record.id === editor.id) && (
                  <button
                    type="button"
                    className="sl-button"
                    onClick={() =>
                      setEditor({
                        ...editor,
                        id: crypto.randomUUID(),
                        revision: 0,
                        parentId: shared
                          ? editor.parentId || editor.id
                          : undefined,
                        title: `${editor.title} (copy)`,
                        status: 'Draft',
                        impressions: null,
                        interactions: null,
                      })
                    }
                  >
                    Duplicate
                  </button>
                )}
                <button
                  type="button"
                  className="sl-button"
                  onClick={() => setEditor(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="sl-button sl-button-primary">
                  {saving ? 'Saving…' : 'Save content'} <Icon name="arrow" />
                </button>
              </div>
            </fieldset>
          </form>
        )}
      </dialog>
      {message && (
        <div className="sl-toast" role="status">
          <span>{message}</span>
          <button
            aria-label="Dismiss notification"
            onClick={() => setMessage('')}
          >
            <Icon name="close" />
          </button>
        </div>
      )}
    </div>
  );
}
