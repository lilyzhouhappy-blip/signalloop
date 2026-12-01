# SignalLoop Visual Design System

## 1. Design Direction

SignalLoop uses a **Dopamine Utility** design language: expressive enough to feel native to social media, but structured enough for long working sessions in calendars, databases, analytics, and experiments.

The visual system combines:

- Generous white space and warm-white work surfaces.
- Dark aubergine navigation and high-contrast structural blocks.
- Large dopamine-colored sections inspired by social-platform colors.
- Rounded cards with clear borders and restrained shadows.
- Layered product screenshots, floating data cards, and oversized editorial typography on marketing pages.
- Dense, calm, predictable layouts inside the application.

The reference images are inspiration for visual rhythm and hierarchy only. SignalLoop should not copy another product's logo, layout, illustrations, wording, or distinctive brand assets.

## 2. Brand Personality

### Approved logo: Signal

The user selected direction **02 / Signal**: an open circular feedback loop, three ascending bars, and a pink signal dot. Use the sky-blue rounded-square version on both light and dark backgrounds.

- Production component: `apps/frontend/src/components/signalloop/signal-mark.tsx`.
- Browser icon: `apps/frontend/public/signalloop-icon.svg`.
- Original vector concept: `design/logo-options/02-signal.svg`.
- Colors: sky `#BFE9FF`, aubergine `#241421`, pink `#F36AD4`.
- Keep the icon proportional; do not replace it with the earlier S/arrow placeholder.
- The logo is decorative when next to the SignalLoop wordmark. Icon-only links require an accessible name.

| Attribute | Expression |
| --- | --- |
| Energetic | Bright accents, confident type, visible momentum |
| Intelligent | Structured data, precise hierarchy, credible analytics |
| Experimental | Variant cards, comparison views, tags, visible hypotheses |
| Approachable | Rounded geometry, plain English, friendly empty states |
| Focused | One dominant action and one dominant accent per view |

## 3. Core Color Palette

### 3.1 Brand colors

| Token | Hex | Primary use |
| --- | --- | --- |
| `brand.ink` | `#241421` | Navigation, primary buttons, headings, dark surfaces |
| `brand.paper` | `#FFFDF8` | Main background, cards, editor and database surfaces |
| `brand.lime` | `#E7FF3F` | Primary highlight, active CTA text, winning variant, key metric |
| `brand.pink` | `#F36AD4` | Creative tools, content generation, selected calendar area |
| `brand.sky` | `#BFE9FF` | Planning, database sections, informational panels |
| `brand.sun` | `#FFCF3F` | Trends, attention, pending review and discovery |
| `brand.coral` | `#FF5A36` | Publishing energy, campaign accent, high-priority callout |

Recommended accessible pairs:

- `brand.ink` on `brand.paper`: 17.26:1.
- `brand.ink` on `brand.lime`: 15.68:1.
- `brand.ink` on `brand.pink`: 6.54:1.
- `brand.ink` on `brand.sky`: 13.63:1.
- `brand.ink` on `brand.sun`: 11.90:1.
- `brand.ink` on `brand.coral`: 5.65:1.
- `brand.paper` on `brand.ink`: 17.26:1.

Use dark ink text on the bright dopamine colors. Do not place white body text on coral, pink, lime, sky, or sun surfaces.

### 3.2 Neutral colors

| Token | Hex | Use |
| --- | --- | --- |
| `neutral.950` | `#241421` | Primary text |
| `neutral.700` | `#54434F` | Secondary text |
| `neutral.500` | `#81737D` | Metadata and disabled labels |
| `neutral.300` | `#D8D0D5` | Strong borders and dividers |
| `neutral.200` | `#E9E3E7` | Standard borders |
| `neutral.100` | `#F5F1F3` | Muted background |
| `neutral.50` | `#FFFDF8` | Main canvas |
| `white` | `#FFFFFF` | Elevated cards and inputs |

### 3.3 Semantic colors

Semantic colors must remain stable regardless of platform colors.

| Meaning | Background | Foreground | Notes |
| --- | --- | --- | --- |
| Success | `#D9FBE8` | `#12633B` | Published, connected, completed |
| Warning | `#FFF0B8` | `#704A00` | Needs review, partial data |
| Error | `#FFE0E4` | `#9C1830` | Failed publish, disconnected account |
| Information | `#DDEBFF` | `#174E9B` | Syncing, informational callout |
| Experiment winner | `#E7FF3F` | `#241421` | Only after sufficient evidence |
| Inconclusive | `#EEE8EC` | `#54434F` | Insufficient sample or mixed result |

## 4. Platform-Inspired Accent Palette

Platform colors are identity accents, not SignalLoop's primary brand colors. They may be used on account avatars, channel filters, badges, narrow card rails, icons, and chart series.

| Channel family | Accent | Suggested use |
| --- | --- | --- |
| Instagram-inspired | `#FF2D8D` | Creative content and image-post channel marker |
| TikTok/Douyin-inspired cyan | `#17C3E5` | Short-video channel marker |
| TikTok/Douyin-inspired pink | `#FF3B72` | Secondary short-video accent |
| YouTube-inspired red | `#E60023` | Video channel marker; use white text only at large sizes |
| LinkedIn-inspired blue | `#0866FF` | Professional channel marker |
| WeChat-inspired green | `#00C86F` | WeChat and official-account marker |
| Xiaohongshu-inspired red | `#FF2D55` | Xiaohongshu channel marker |
| X-inspired black | `#111111` | X channel marker |

Rules:

- Use official platform logos only according to each platform's brand guidelines.
- Do not recolor official logos to match SignalLoop.
- Do not use a platform accent as a global button or system status color.
- When multiple platforms appear together, keep accents to small visual areas and retain neutral card surfaces.
- Always pair color with a platform icon and text label.

## 5. Color Allocation by Product Module

Each top-level module receives one dominant accent so users can build spatial memory without turning every screen into a rainbow.

| Module | Accent | Example surface |
| --- | --- | --- |
| Workspace | `brand.sky` | Overview header and onboarding |
| Content Database | `brand.sky` | Table selection, linked-record chips |
| Trends & Ideas | `brand.sun` | Trend score, discovery cards |
| Content Studio | `brand.pink` | AI generation panel and creative canvas |
| Calendar | `brand.pink` | Selected date and drag target |
| Publishing | `brand.coral` | Publish review and queue header |
| Analytics | `brand.lime` on `brand.ink` | KPI highlights and chart focus |
| Experiments | `brand.lime` | Variant winner and hypothesis indicator |
| Media Library | `brand.sky` | Asset collection and filters |
| Settings | Neutral | Configuration surfaces |

Only one module accent should dominate a screen. Platform colors can coexist as small identifiers within that module.

## 6. Usage Ratio

Use the palette with a practical 60/30/10 balance:

- **60% neutral surfaces:** warm white, white, light gray.
- **30% structural color:** aubergine navigation, headers, text, borders.
- **10% dopamine accents:** lime, pink, sky, sun, coral, and platform identifiers.

Marketing pages may increase dopamine color coverage to approximately 25–35%. Core application pages should keep it around 8–15% so long sessions remain comfortable.

## 7. Layout and Composition

### Marketing site

- Use large editorial headlines with short line lengths.
- Build feature sections as oversized rounded blocks rather than many small cards.
- Alternate pink, sky, lime, and dark aubergine sections.
- Layer app screenshots with one or two floating insight cards.
- Keep generous white margins between saturated sections.
- Use asymmetry intentionally, but keep the reading order clear.

### Product application

- Use a dark aubergine sidebar or top navigation.
- Keep databases, editors, calendars, and forms on neutral surfaces.
- Use color for selection, grouping, platform identity, and meaningful state.
- Avoid full-screen saturated backgrounds behind dense tables.
- Use 12-column desktop grids and responsive single-column stacking on mobile.
- Recommended page maximum width: 1440–1600px for dashboards; data tables may use the full viewport.

## 8. Shape, Borders, and Elevation

| Element | Radius | Border/elevation |
| --- | --- | --- |
| Large marketing section | 32–40px | No shadow or very soft shadow |
| Main app panel | 20–24px | 1px `neutral.200` |
| Standard card | 16px | 1px `neutral.200` |
| Input and button | 12px | 1px `neutral.300` |
| Tag and status chip | Full pill | Strong text label; optional icon |
| Floating insight card | 20px | Soft 12–24px shadow with low opacity |

Do not use shadows as the only boundary. Dense app screens should rely primarily on borders and spacing.

## 9. Typography

The interface language is English.

Recommended stack:

- Display and UI: `Manrope`, with `Inter`, `Arial`, and `sans-serif` fallbacks.
- Data and numeric comparisons: `IBM Plex Mono` or tabular numerals from the UI font.

Suggested scale:

| Role | Desktop size | Weight |
| --- | --- | --- |
| Marketing display | 64–88px | 500–650 |
| Page title | 36–48px | 600 |
| Section title | 28–36px | 600 |
| Card title | 18–22px | 600 |
| Body | 16px | 400–500 |
| Table/body compact | 14px | 400–500 |
| Metadata | 12–13px | 500 |

Body line height should be 1.5 or greater. Avoid body text below 14px in primary workflows.

## 10. Core Components

### Buttons

- Primary: aubergine background with lime label.
- Secondary: white background, aubergine label, 1px aubergine border.
- Creative action: pink background with ink label.
- Destructive: semantic error background and error foreground; never use a platform red.
- Minimum interactive size: 44×44px.
- Every state requires hover, focus, pressed, loading, disabled, and error handling.

### Cards

- Default cards stay white or warm white.
- Feature cards may use one solid dopamine background.
- Use dark aubergine cards for analytics and high-level comparisons.
- Avoid gradients inside every card; reserve gradients for campaign hero areas or small accent strips.

### Tables and databases

- Neutral table canvas with sticky headers.
- Selected rows use a very light module tint, not a saturated fill.
- Tags may be colorful, but tag text must remain readable and chips must be visually distinct beyond color.
- Platform columns always include icon plus account name.
- Experiment columns show variant, hypothesis, sample size, confidence, and status as text.

### Calendar

- Use platform color as a 3–4px event rail, not as the entire event card background.
- Selected day can use a pale pink fill.
- Drag targets use a dashed ink border and pale module tint.
- Publish status is shown with icon, text, and semantic status color.

## 11. Data Visualization

### Default chart series

Use a controlled sequence:

1. `#E7FF3F` — lime
2. `#6D72FF` — indigo
3. `#F36AD4` — pink
4. `#17C3E5` — cyan
5. `#FFCF3F` — sun
6. `#FF5A36` — coral

For charts on a light surface, use darker line/border variants where needed. For charts on `brand.ink`, use bright series with visible point markers.

Chart rules:

- Never distinguish results by color alone; add labels, line styles, point shapes, or patterns.
- Show exact values in tooltips and provide a visible summary or data-table fallback.
- Use direct labels when comparing A and B variants.
- Use lime for a winner only after the experiment meets the configured evidence threshold.
- Show inconclusive results in neutral gray, not in red.
- Reserve red for errors and negative deltas, not for a losing experiment by default.
- Limit pie/donut charts to five categories; prefer bars for precise comparison.

## 12. Motion

- Standard interaction transitions: 150–220ms.
- Card entrance or stagger: 300–450ms, only on marketing and onboarding surfaces.
- Drag-and-drop must preserve spatial continuity.
- Use transform and opacity for animation; avoid animating layout-heavy width and height properties.
- Respect `prefers-reduced-motion` and render the final state without decorative motion.
- Do not add continuous floating animations to dense product screens.

## 13. Accessibility Requirements

- Body-text contrast must meet WCAG AA 4.5:1.
- Large display text must meet at least 3:1.
- Keyboard focus rings must remain visible on every background.
- Color must never be the sole indicator for platform, status, experiment winner, or chart series.
- Icon-only controls require accessible names and tooltips.
- Every interactive target must be at least 44×44px where practical.
- Test layouts at 375px, 768px, 1024px, and 1440px widths.
- Do not disable browser zoom.

## 14. English UI Voice

The product should sound direct, calm, and useful.

Preferred:

- `Create content`
- `Schedule post`
- `Import from link`
- `Run experiment`
- `Not enough data yet`
- `Publishing failed. Review the account connection and try again.`

Avoid vague or overly playful labels in core workflows:

- Avoid `Make magic` when the action generates a post.
- Avoid `Oops!` without explaining what failed.
- Avoid different labels for the same action across modules.

## 15. Design Review Checklist

- [ ] One dominant accent per screen.
- [ ] Platform color appears only as an identity cue.
- [ ] Bright backgrounds use ink-colored text.
- [ ] Primary action is visually unambiguous.
- [ ] Dense work areas remain neutral and readable.
- [ ] Every color-coded item also has a label, icon, or pattern.
- [ ] Focus, loading, empty, error, and disabled states are designed.
- [ ] Charts have legends, direct values, and accessible fallbacks.
- [ ] Mobile layouts preserve the primary task without horizontal page scrolling.
- [ ] UI labels are concise, consistent English.
