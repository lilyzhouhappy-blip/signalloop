import type { Metadata } from 'next';
import SignalLoopWorkspace from './workspace';
import './workspace.css';

export const metadata: Metadata = {
  title: 'SignalLoop — Content workspace',
  description: 'Plan your content. Learn from every post.',
};

export default function WorkspacePage() {
  return <SignalLoopWorkspace />;
}
