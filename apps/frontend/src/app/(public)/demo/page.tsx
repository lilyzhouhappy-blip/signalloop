import SignalLoopWorkspace from './workspace/workspace';
import './workspace/workspace.css';

export const metadata = {
  title: 'SignalLoop — Content workspace',
  description: 'Plan your content. Learn from every post.',
};

export default function DemoPage() {
  return <SignalLoopWorkspace />;
}
