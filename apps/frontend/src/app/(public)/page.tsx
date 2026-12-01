import Link from 'next/link';
import { SignalMark } from '@gitroom/frontend/components/signalloop/signal-mark';

const channels = ['Instagram', 'YouTube', 'X', 'LinkedIn', 'Xiaohongshu', 'Douyin'];

export const metadata = {
  title: 'SignalLoop — Find your rhythm. Follow your signal.',
  description: 'A content operating system for discovering ideas, publishing with intent, and learning from every post.',
};

export default function HomePage() {
  return (
    <main className="sl-landing">
      <nav className="sl-landing-nav sl-shell">
        <Link className="sl-wordmark" href="/"><SignalMark size={31} /><span>SignalLoop</span><sup>BETA</sup></Link>
        <div className="sl-landing-links"><a href="#system">The system</a><a href="#capabilities">Capabilities</a><a href="#loop">The loop</a><Link href="/pricing">Plans</Link></div>
        <div className="sl-landing-actions"><Link className="sl-login" href="/auth/login">Log in</Link><Link className="sl-button sl-button-dark" href="/demo/workspace">Open workspace <span>↗</span></Link></div>
      </nav>

      <section className="sl-hero sl-shell">
        <div className="sl-hero-copy">
          <p className="sl-eyebrow"><span>●</span> The content operating system</p>
          <h1>Find your rhythm.<br /><em>Follow your signal.</em></h1>
          <p className="sl-hero-lede">A structured workspace for the work between the idea and the result: capture content, schedule the next move, measure what happened, and test what to do next.</p>
          <div className="sl-hero-actions"><Link className="sl-button sl-button-dark sl-button-large" href="/demo/workspace">Try the workspace <span>↗</span></Link><a className="sl-text-link" href="#system">See the system <span>↓</span></a></div>
          <div className="sl-proof"><span className="sl-proof-dot" /><span>Built for creators, teams, and curious operators</span></div>
        </div>
        <div className="sl-hero-art" aria-label="SignalLoop content workspace preview">
          <div className="sl-orbit sl-orbit-one" /><div className="sl-orbit sl-orbit-two" />
          <div className="sl-product-card"><div className="sl-product-top"><span className="sl-product-brand"><SignalMark size={18} /> SignalLoop</span><span className="sl-product-pill">This week⌄</span><span className="sl-product-avatar">A</span></div><div className="sl-product-body"><aside><b className="is-active">▦</b><b>▤</b><b>⌁</b><b>◌</b><b>✳</b></aside><div className="sl-product-content"><div className="sl-product-heading"><div><small>CONTENT DATABASE</small><strong>Your next great post starts here.</strong></div><button>+ Add idea</button></div><div className="sl-records"><div className="sl-record sl-record-sky"><span>Instagram</span><b>The quiet power of showing up</b><small>Published · 12.4k impressions</small></div><div className="sl-record sl-record-pink"><span>LinkedIn</span><b>One idea. Six ways to tell it.</b><small>Scheduled · Opening hooks</small></div><div className="sl-record sl-record-lime"><span>X</span><b>Small experiments, better content</b><small>Learning · Variant B</small></div></div></div></div></div>
          <div className="sl-insight"><span>↗</span><div><small>CONTENT SIGNAL</small><b>Opening hooks are winning</b><em>+18.4% this week</em></div></div>
        </div>
      </section>

      <section className="sl-channel-band"><div className="sl-shell sl-channel-inner"><span>One signal, every channel.</span><div>{channels.map((channel) => <i key={channel} title={channel}>{channel.slice(0, 1)}</i>)}</div><strong>Instagram · YouTube · X · LinkedIn · more</strong></div></section>

      <section className="sl-system sl-shell" id="system"><div className="sl-section-intro"><div><p className="sl-eyebrow">A LITTLE STRUCTURE. A LOT OF POSSIBILITY.</p><h2>Everything your<br /><em>content needs.</em></h2></div><p>SignalLoop gives every idea a place to land, every post a path to publish, and every result a way to teach you something.</p></div><div className="sl-system-grid"><article className="sl-system-card sl-card-sky"><span>01</span><div className="sl-card-icon">⌁</div><h3>Keep every<br />idea connected.</h3><p>Create, edit, duplicate, archive, search, filter, and tag every content record in one database.</p><Link href="/demo/workspace">Open content database ↗</Link><div className="sl-tag-stack"><i>Community</i><i>Repurposing</i><i>Experiment</i></div></article><article className="sl-system-card sl-card-pink"><span>02</span><div className="sl-card-icon">▦</div><h3>Plan the<br />next move.</h3><p>Schedule ideas on a calendar, switch between views, and keep the publishing rhythm visible.</p><Link href="/demo/workspace">Open calendar ↗</Link><div className="sl-prompt-card"><span>✦</span> Drag the idea into the right moment</div></article><article className="sl-system-card sl-card-dark"><span>03</span><div className="sl-card-icon">↗</div><h3>Learn what<br />actually works.</h3><p>Read performance by tag, compare variants A and B, and turn recorded results into your next hypothesis.</p><Link href="/demo/workspace">Follow the signal ↗</Link><div className="sl-sparkline"><i /><i /><i /><i /><i /><i /></div></article></div></section>

      <section className="sl-capabilities sl-shell" id="capabilities"><div className="sl-capability-intro"><p className="sl-eyebrow">WHAT YOU CAN DO TODAY</p><h2>A workspace that<br /><em>remembers.</em></h2><p>Every feature is designed to keep the loop moving without asking your team to stitch together another spreadsheet.</p><Link className="sl-text-link" href="/demo/workspace">Explore the live workspace <span>↗</span></Link></div><div className="sl-capability-list"><Link href="/demo/workspace"><span className="sl-capability-icon sl-icon-sky">▤</span><span><b>Content Database</b><small>Search, filter, edit, duplicate, archive, and organize with custom tags.</small></span><strong>↗</strong></Link><Link href="/demo/workspace"><span className="sl-capability-icon sl-icon-pink">▦</span><span><b>Calendar</b><small>Navigate months, schedule records, and see the publishing rhythm at a glance.</small></span><strong>↗</strong></Link><Link href="/demo/workspace"><span className="sl-capability-icon sl-icon-lime">⌁</span><span><b>Analytics</b><small>Track impressions, interactions, engagement rate, and tag-level performance.</small></span><strong>↗</strong></Link><Link href="/demo/workspace"><span className="sl-capability-icon sl-icon-sun">A/B</span><span><b>Experiments</b><small>Group variants, compare descriptive results, and record the next learning.</small></span><strong>↗</strong></Link><Link href="/demo/workspace"><span className="sl-capability-icon sl-icon-coral">↓</span><span><b>Portable workspace</b><small>Export your open changes as JSON and keep your content data in your hands.</small></span><strong>↗</strong></Link></div></section>

      <section className="sl-loop sl-shell" id="loop"><div className="sl-loop-card"><div><p className="sl-eyebrow">THE LOOP</p><h2>Discover.<br />Make.<br /><em>Learn.</em></h2><p>Not another place to queue posts. A working memory for your content team.</p><Link className="sl-button sl-button-lime" href="/demo/workspace">Start your loop <span>↗</span></Link></div><div className="sl-loop-steps"><div><b>01</b><strong>Discover</strong><span>Find the idea, trend, or signal worth following.</span></div><div><b>02</b><strong>Make</strong><span>Turn it into a clear, native piece of content.</span></div><div><b>03</b><strong>Publish</strong><span>Plan the right moment across every channel.</span></div><div><b>04</b><strong>Learn</strong><span>Use the result to make your next post smarter.</span></div></div></div></section>

      <section className="sl-final sl-shell"><p className="sl-eyebrow">YOUR NEXT LOOP STARTS HERE</p><h2>Make content<br /><em>compound.</em></h2><Link className="sl-button sl-button-dark sl-button-large" href="/auth/login">Build your workspace <span>↗</span></Link></section>
      <footer className="sl-footer sl-shell"><Link className="sl-wordmark" href="/"><SignalMark size={31} /><span>SignalLoop</span></Link><p>Find your rhythm. Follow your signal.</p><span>© 2026 SignalLoop</span></footer>
    </main>
  );
}
