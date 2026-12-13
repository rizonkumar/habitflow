# HabitFlow design system

The source of truth for how HabitFlow looks and behaves. If the CSS or a
component disagrees with this file, this file wins and the code is fixed.

## Discovery

- **Artifact:** a SaaS productivity app (tasks, project boards, habits, focus,
  health) plus a marketing homepage.
- **Audience:** individuals and small teams who plan in the morning, work in
  blocks and check in at night. Keyboard users first.
- **Primary action:** in the app, get today's work done and tick it off.
  On the homepage, start a workspace or open the demo.
- **Adjectives:** calm, exact, quietly warm, fast, honest.
- **Essence:** _graphite, one ember._

## Aesthetic and signature move

A dense, low-chroma graphite interface in the tradition of tools like Linear,
with a single warm accent instead of the default indigo. Colour is reserved
for meaning: the accent marks progress and the one primary action, never
decoration.

**Signature: the tick grid.** A day is a small rounded square. Empty days are
graphite and active days fill with ember. The same square appears everywhere,
in the logo (three climbing ticks), the dashboard's year of activity, each
habit's history, the 404 page (a week with one dashed, missing day), the
hero's last-14-days strip, the window chrome on product shots, and the Open
Graph card. The grid also tells the product's story without any copy: miss a
day and the streak resets, but the year doesn't.

## Typography

| Role | Face | Notes |
| --- | --- | --- |
| UI and display | Geist (variable) | Tight tracking on headings (−0.03 to −0.045em) |
| Figures, keys, dates, codes | Geist Mono | Project keys, shortcut chips, time labels, chapter times |

The scale is roughly a 1.2 ratio on a 13px UI base, because an app is read at
arm's length and dense: `2xs 11 · xs 12 · sm 13 · base 15 · lg 18 · xl 22 ·
2xl 28 · 3xl 36`. Marketing headings step outside the scale on purpose
(40/52/72px). Every number uses `tabular-nums`.

## Colour (OKLCH)

Neutrals sit at hue 260 with chroma ≤ 0.012, so the grey is cool but never
blue. The accent is **ember**, `oklch(0.67 0.185 44)` in light and
`oklch(0.72 0.16 46)` in dark, outside the crowded indigo and violet band.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `bg` | 0.985 | 0.158 | Page |
| `surface` / `-2` / `-3` | 1 / 0.967 / 0.94 | 0.188 / 0.218 / 0.255 | Elevation by lightness |
| `fg` / `fg-muted` / `fg-subtle` | 0.22 / 0.47 / 0.56 | 0.94 / 0.71 / 0.57 | Text hierarchy (all ≥ 4.5:1 on `bg`) |
| `border` / `border-strong` | 0.915 / 0.85 | 0.262 / 0.33 | Hairlines, inputs |
| `primary` | graphite 0.24 | near-white 0.93 | The one main button per view |
| `accent` | ember | ember, lighter and desaturated | Progress, streaks, selection, homepage CTA |
| `success` `warning` `danger` `info` | per state | lifted for dark | Always paired with an icon or text |
| `tick-0 … tick-4` | graphite → deep ember | graphite → bright ember | The tick grid ramp |
| `hue-*` | moss, sky, iris, rose, sand | lifted | Habit colours, health log types |

The mix is about 60% neutral, 30% primary graphite and 10% ember. Dark mode
is designed on its own terms, not inverted: near-black, not pure black;
off-white text; surfaces step up in lightness; the accent rises in lightness
and drops in chroma; the tick ramp runs from dark to bright.

## Tokens

- **Spacing:** a 4px base. Tight inside groups (6–12), generous between
  sections (24–32 in app, 80–112 on marketing).
- **Radii:** 4 (chips), 6 (controls), 10 (panels, dialogs). Ticks use 2–3px.
- **Elevation:** one approach per element. Panels and cards use a hairline
  border and no shadow. Only overlays (dialogs, menus, popovers, toasts)
  carry `shadow-overlay`.
- **Motion:** 150ms for colour and opacity and 200ms for overlays (`pop`,
  `slide-in`), ease-out, transform and opacity only. Reduced motion turns
  animations off. High-frequency actions (checking a box, toggling a day)
  change state at once, without animation.

## Craft decisions

- **Layout:** a 240px collapsible sidebar (52px rail) with the content capped
  at 1024px or 1400px for boards. Views follow the header → stat strip →
  two-column (1.55fr / 1fr) pattern. The homepage uses a 4/8 asymmetric
  grid, told as one day (08:30 Plan, 10:00 Build, 14:00 Focus, 21:30 Check
  in), with monospace times as chapter markers.
- **Components:** every interactive part has hover, focus-visible (2px
  accent-soft ring), active, disabled and loading states. Buttons are ranked
  by importance (primary, secondary, ghost), not coloured by meaning. Forms
  use real labels, inline errors tied with `aria-describedby`, and keep the
  user's input. Each view has a shaped skeleton, an empty state with the way
  forward, and an error state with retry.
- **Iconography:** Hugeicons stroke set, one 1.6 stroke, 13–18px, from a
  single semantic registry (`components/ui/icon.tsx`) so the set stays
  consistent.
- **Imagery:** real product screenshots only, in both themes and framed by
  a quiet window with three tick "lights". No stock photos, blobs or
  illustrations.
- **Accessibility:** WCAG 2.2 AA. There is a skip link and visible focus
  everywhere. Every action is reachable by keyboard (⌘K palette, `g`
  sequences, `c`, `?`, Space and S on the timer). Targets are at least 24px,
  colour is never the only signal (overdue carries an icon and a word), and
  `prefers-reduced-motion` is respected.

## Slop audit (December 2026)

| Check | Result |
| --- | --- |
| Inter, Roboto or system as the primary face | No: Geist and Geist Mono |
| Indigo or violet gradients, gradient text | None |
| Hero, three feature cards, testimonials | No: a day timeline with real screenshots, a year grid, a keyboard section |
| Icon tile above heading cards | None |
| Border plus soft shadow on the same element | Only overlays have shadows |
| Glassmorphism, blobs, glows, grid backgrounds | Only the sticky header uses backdrop blur, for legibility |
| Bounce easing, animating everything | None; reduced motion respected |
| States only at rest | Full matrices; skeleton, empty and error states per view |
| Inverted dark mode | Designed separately |
| Accessibility gate | Pass (focus, keyboard, contrast, targets, colour independence) |

## Changelog

- **2.0 (December 2026):** full redesign. Graphite plus ember, Geist, the tick
  grid signature, a new homepage, dark mode designed on its own terms.
