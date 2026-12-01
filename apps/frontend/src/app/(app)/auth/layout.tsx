export const dynamic = 'force-dynamic';
import { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import loadDynamic from 'next/dynamic';
import { MantineWrapper } from '@gitroom/react/helpers/mantine.wrapper';
import { Toaster } from '@gitroom/react/toaster/toaster';
import { TestimonialComponent } from '@gitroom/frontend/components/auth/testimonial.component';
import { SignalMark } from '@gitroom/frontend/components/signalloop/signal-mark';
import './auth.css';
const ReturnUrlComponent = loadDynamic(() => import('./return.url.component'));
export const metadata: Metadata = {
  title: 'SignalLoop — Welcome',
  description:
    'Your ideas, content calendar, and experiments. Together in SignalLoop.',
  icons: { icon: '/signalloop-icon.svg' },
};
export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <MantineWrapper>
      <Toaster />
      <main className="sl-auth">
        <ReturnUrlComponent />
        <section className="sl-auth-entry">
          <header className="sl-auth-header">
            <Link
              href="/"
              className="sl-auth-wordmark"
              aria-label="SignalLoop home"
            >
              <SignalMark size={36} />
              SignalLoop<sup>BETA</sup>
            </Link>
            <Link href="/" className="sl-auth-home">
              Back to site ↗
            </Link>
          </header>
          <div className="sl-auth-form">
            <p className="sl-auth-kicker">
              A LITTLE STRUCTURE. A LOT OF POSSIBILITY.
            </p>
            {children}
          </div>
          <footer className="sl-auth-footer">
            Your content. Your rhythm. Your SignalLoop.
          </footer>
        </section>
        <aside className="sl-auth-story" aria-label="About SignalLoop">
          <div className="sl-auth-story-top">
            <span>THE SPACE BETWEEN IDEA AND IMPACT.</span>
            <span aria-hidden="true">↗</span>
          </div>
          <h2 className="sl-auth-proof-heading">
            Over <em>20,000+</em> Entrepreneurs use
            <br />
            SignalLoop To Grow Their Social Presence
          </h2>
          <div className="sl-auth-reviews">
            <TestimonialComponent />
          </div>
          <div className="sl-auth-story-bottom">
            <span>PLAN WITH INTENTION.</span>
            <span>CREATE WITH CONFIDENCE.</span>
          </div>
        </aside>
      </main>
    </MantineWrapper>
  );
}
