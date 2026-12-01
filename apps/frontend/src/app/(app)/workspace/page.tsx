import type { Metadata } from 'next';
import SignalLoopWorkspace from '../../(public)/demo/workspace/workspace';
import '../../(public)/demo/workspace/workspace.css';

export const metadata: Metadata = { title: 'SignalLoop — Workspace' };

export default function WorkspacePage() {
  return <SignalLoopWorkspace shared />;
}
