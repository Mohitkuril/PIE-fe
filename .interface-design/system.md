# PIE design system: Ink & Signal

Calm paper, one deep navy "ink" panel per screen for the headline, and red used only as the signal (primary action, focus, the active icon). Everything lives in `packages/ui/src/styles.css` and the `@pie/ui` kit; screens should not invent their own colours, radii or shadows.

## Tokens (HSL, light / dark)

| Token | Light | Dark | Use |
|---|---|---|---|
| background | 220 16% 97% | 30 6% 7% | page |
| card | white | 30 4% 10% | cards, inputs, dialogs |
| foreground | 215 51% 11% (#0e1a2b) | warm white | body text |
| muted-foreground | ink at lower contrast | | secondary text |
| primary | 0 75% 52% (#e02a2a) | 4 80% 50% | one main action per area, focus, active icon |
| accent | 216 28% 93% | | neutral hover tint (never red) |
| ink / ink-foreground / ink-muted | 215 51% 11% / white / ink text 60% | 217 45% 16% | the signature panel |
| success / warning / info / destructive | 152 62% 32% / 32 95% 40% / 214 78% 46% / 0 72% 44% | | status only |

Text has four levels: foreground, muted-foreground, label-mono labels, and disabled.

## Type

- Sans: Figtree for body and UI.
- Display: Bricolage Grotesque (`font-display`) for h1 to h3, card titles and big numbers.
- Mono: JetBrains Mono for labels, table headers, ids, dates and deltas.
- Scale (Major Third): 11 (label-mono), 12, 14 (body), 15 (page description), 18 (section title), 20 (card title), 28/32 (page title), 32/40 (metric value).
- `.label-mono`: 11px, uppercase, 0.08em tracking. Use it for eyebrows and metric labels.

## Spacing and shape

- 4px grid. Page padding: `p-4 sm:p-6 lg:px-10 lg:py-8`, with 24px (`space-y-6`) between blocks. Card padding is 24px (`px-6`), or 32px (`sm:px-8`) inside the ink panel.
- Content width is `PAGE_WIDTH` (max 1440px). Screens don't set their own max width.
- Radius: cards use 22px (`rounded-card`), inputs and option tiles 14px (`rounded-lg`), small chips 10px. Buttons, tabs, filters and chips are pills (`rounded-full`).
- Depth: borders plus one soft shadow (`shadow-card`), and `shadow-pop` for dialogs and popovers. Nothing lifts on hover.

## Components (`@pie/ui`)

- **Page / PageHeader**: an `eyebrow` (product · area) in red label-mono, a display title, a one-line description, and actions on the right.
- **SectionCard**: the default container. Its header is a display title, an optional description and actions; the body runs edge to edge.
- **InkPanel**: the signature navy panel. Use one per screen for the thing that matters most, such as the workspace pulse, a hiring decision, a wallet, the current plan or a profile.
- **MetricGrid**: hairline-split numbers. Each cell has a label-mono label, a display value and a mono hint. `tone="ink"` goes inside an InkPanel and `tone="card"` inside a SectionCard. A missing value shows "—", never a made-up number.
- **Tables**: the `Table` kit or a plain `<table className="data-table">`. Headers are mono uppercase over a strong rule, rows have hairlines and a quiet hover, and numbers are tabular.
- **Segmented filters**: `SEGMENT_LIST` with `segmentClass(active)` for 2 to 8 mutually exclusive options (status, credit type, report sections).
- **Buttons**: `default` (red, for the one primary action), `outline` and `ghost`. Sizes are sm 36, default 40 and lg 44. Don't make a pill full width: put form submits in a right-aligned footer next to Cancel.
- **Badge**: tinted status chips (success, destructive, outline).
- **Field + Input/Select/Textarea**: a label above the control, then a hint, then an error. Inputs are `rounded-lg` with a `bg-card` background and a 3px soft focus ring.
- **EmptyState / ErrorState / skeletons**: every list has loading, empty, filtered-empty and error states.

## Rules

- No dummy or fallback numbers on screen. Show "—" or "N/A" when the API has no value.
- Use one primary (red) action per area. Everything else is outline or ghost.
- Keep the ink panel for headlines. Don't use it for help text or tips.
- Reach for kit pieces before writing new classes. If a pattern repeats on three screens, add it to the kit.
