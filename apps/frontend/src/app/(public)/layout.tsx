import '../global.scss';
import './pricing.css';
import './landing.css';
import type { Metadata } from 'next';

export const metadata: Metadata = { icons: { icon: '/signalloop-icon.svg' } };

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
