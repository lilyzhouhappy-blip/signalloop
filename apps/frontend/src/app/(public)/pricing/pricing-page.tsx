'use client';

import { CSSProperties, useState } from 'react';
import { SignalMark } from '@gitroom/frontend/components/signalloop/signal-mark';

type Billing = 'monthly' | 'yearly';

const plans = [
  { name: 'Standard', eyebrow: 'Best for content creators', monthly: 29, yearly: 23, channels: '5', accent: 'blue', popular: false, features: ['5 channels', 'Unlimited posts per month', 'Advanced Picture Editor', 'AI copilot', '3 AI videos per month', '60 minutes of AI video clipping per month', 'Custom integrations', 'API & webhooks'] },
  { name: 'Team', eyebrow: 'Best for small brands', monthly: 39, yearly: 31, channels: '10', accent: 'violet', popular: false, features: ['10 channels', 'Unlimited posts per month', 'Unlimited team members', 'AI copilot', '100 AI images per month', '10 AI videos per month', 'Analytics & customer groups', 'Everything in Standard'] },
  { name: 'Pro', eyebrow: 'Best for large businesses', monthly: 49, yearly: 39, channels: '30', accent: 'pink', popular: false, features: ['30 channels', 'Unlimited posts per month', 'Unlimited team members', 'AI copilot', '300 AI images per month', '30 AI videos per month', 'Advanced analytics', 'Everything in Team'] },
  { name: 'Ultimate', eyebrow: 'Best for agencies', monthly: 99, yearly: 79, channels: '100', accent: 'orange', popular: true, features: ['100 channels', 'Unlimited posts per month', 'Unlimited team members', 'AI copilot', '500 AI images per month', '60 AI videos per month', 'Priority support', 'Everything in Pro'] },
] as const;

const comparison = [
  ['Channels', 'Number of social accounts you can connect', '5', '10', '30', '100'],
  ['Posts per month', 'Schedule as much content as you need', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited'],
  ['Team members', 'Invite your team to collaborate', '—', 'Unlimited', 'Unlimited', 'Unlimited'],
  ['AI images per month', 'Generate on-brand visuals in a few clicks', '—', '100', '300', '500'],
  ['AI videos per month', 'Create short-form video content', '3', '10', '30', '60'],
  ['Video clipping minutes', 'Turn long videos into captioned clips', '60', '120', '300', '600'],
  ['Analytics', 'Track performance across all your channels', '—', '✓', '✓', '✓'],
  ['Smart Agent', 'Plan and publish with natural language', '✓', '✓', '✓', '✓'],
];

const faqs = [
  ['Can I use SignalLoop for free?', 'Yes. Every plan starts with a 7-day free trial. Explore the full content loop before choosing the plan that fits.'],
  ['What is included in every plan?', 'Every plan includes the hosted MCP server, CLI, public API and webhooks, so your favorite AI agent can schedule for you at no extra charge.'],
  ['Can I change or cancel my plan?', 'Absolutely. You can switch plans or cancel at any time. Annual plans save around 20% compared with monthly billing.'],
  ['Which social platforms are supported?', 'SignalLoop supports X, LinkedIn, Instagram, Facebook, TikTok, YouTube, Threads, Pinterest, Reddit, Discord, Bluesky and many more.'],
];

function Check() {
  return <span className="check" aria-hidden="true">↗</span>;
}

export default function PricingPage() {
  const [billing, setBilling] = useState<Billing>('monthly');
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main className="pricing-page">
      <div className="noise" />
      <nav className="pricing-nav shell">
        <a className="brand" href="#top" aria-label="SignalLoop home"><SignalMark size={27} /><span>SignalLoop</span></a>
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <a href="#plans">Plans</a><a href="#compare">Compare features</a><a href="#faq">FAQ</a>
        </div>
        <div className="nav-actions"><a className="login" href="/auth/login">Log in</a><a className="nav-cta" href="#plans">Start free trial <span>↗</span></a></div>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? '×' : '☰'}</button>
      </nav>

      <section className="hero shell" id="top">
        <div className="hero-kicker"><span className="spark">✦</span> Social publishing, with a little more magic</div>
        <h1>Simple pricing.<br /><em>Serious momentum.</em></h1>
        <p className="hero-copy">One calm place to plan, create, and publish everywhere.<br />Choose a plan that grows with your ideas.</p>
        <div className="billing-toggle" role="group" aria-label="Billing period">
          <button className={billing === 'monthly' ? 'active' : ''} onClick={() => setBilling('monthly')}>Monthly</button>
          <button className={billing === 'yearly' ? 'active' : ''} onClick={() => setBilling('yearly')}>Yearly <span className="save">Save 20%</span></button>
        </div>
        <div className="hero-orbit orbit-a" /><div className="hero-orbit orbit-b" />
      </section>

      <section className="plans shell" id="plans">
        {plans.map((plan, index) => (
          <article className={`plan-card ${plan.popular ? 'popular' : ''} accent-${plan.accent}`} key={plan.name} style={{ '--delay': `${index * 80}ms` } as CSSProperties}>
            {plan.popular && <div className="popular-tag">Most popular <span>✦</span></div>}
            <div className="plan-head"><div><p className="plan-name">{plan.name}</p><p className="plan-eyebrow">{plan.eyebrow}</p></div><span className="plan-index">0{index + 1}</span></div>
            <div className="price"><span className="currency">$</span>{billing === 'monthly' ? plan.monthly : plan.yearly}<span className="per">/mo</span></div>
            {billing === 'yearly' && <p className="billed">billed annually · 7-day free trial</p>}
            <a href="/auth/login" className="plan-cta">Start for $0 <span>↗</span></a>
            <div className="feature-list"><p className="feature-label">Everything you need to move faster</p>{plan.features.map((feature) => <div className="feature" key={feature}><Check />{feature}</div>)}</div>
          </article>
        ))}
      </section>

      <section className="compare shell" id="compare">
        <div className="section-heading"><div><p className="section-label">THE DETAILS</p><h2>Compare every<br /><em>little advantage.</em></h2></div><p className="section-note">Every plan comes with the tools to turn a good idea into a consistent presence.</p></div>
        <div className="compare-wrap"><table><thead><tr><th>Feature</th>{plans.map((p) => <th key={p.name}>{p.name}<strong>${billing === 'monthly' ? p.monthly : p.yearly}<small>/mo</small></strong></th>)}</tr></thead><tbody>{comparison.map((row) => <tr key={row[0]}><th>{row[0]}<span>{row[1]}</span></th>{row.slice(2).map((value, i) => <td key={`${row[0]}-${i}`} className={value === '✓' ? 'yes' : ''}>{value}</td>)}</tr>)}</tbody></table></div>
      </section>

      <section className="faq shell" id="faq"><div className="section-heading"><div><p className="section-label">NO FINE PRINT</p><h2>Questions,<br /><em>answered.</em></h2></div></div><div className="faq-list">{faqs.map(([question, answer], i) => <div className={`faq-item ${openFaq === i ? 'open' : ''}`} key={question}><button onClick={() => setOpenFaq(openFaq === i ? -1 : i)}><span>{question}</span><b>{openFaq === i ? '−' : '+'}</b></button>{openFaq === i && <p>{answer}</p>}</div>)}</div></section>

      <section className="bottom-cta shell"><div className="cta-star">✦</div><p className="section-label">READY WHEN YOU ARE</p><h2>Make your next post<br /><em>the one they remember.</em></h2><a className="nav-cta large" href="/auth/login">Start your 7-day trial <span>↗</span></a></section>
      <footer className="pricing-footer shell"><a className="brand" href="#top"><SignalMark size={27} /><span>SignalLoop</span></a><p>Find your rhythm. Follow your signal.</p><span>© 2026 SignalLoop</span></footer>
    </main>
  );
}
