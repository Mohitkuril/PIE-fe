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

## Public website (`website/` remote)

The same tokens and kit, laid out for reading rather than working:

- **Intent**: a hiring lead deciding whether to use PIE, Hire or both. It is one site with one brand, PieHire, and one home page. Every number is a real count from the product (six dimensions, three interview modes, three ways to start); no sample candidates, scores or outcome percentages, and no prices unless they exist in code.
- **Signature**: one full-width ink hero with a `MetricGrid tone="ink"` number strip under it. After it come the numbered sections: What is PieHire, PIE, Hire, Together, Choose what you need, Contact. Everything between sits on paper.
- **Sections**: a numbered label (`01`, mono, ink) with a hairline and the eyebrow, then a display heading of 30/36/44px and a 16 to 18px intro. Sub-sections inside PIE and Hire use `h3` and no number. Sections are 64px apart on mobile and 96px on desktop. The hero is the only `h1`.
- **Content groups**: hairline-split grids (`gap-px` over `bg-border`) inside one `rounded-card` surface, not separate floating cards. The plan options are the exception: three separate cards. Interactive pickers (the six dimensions, the four-step flow) are a list on the left and the selected item on the right.
- **Width**: 1440px max with 20/32/48px side padding, the same as `PAGE_WIDTH`.
- **Contrast**: the signal red is 4.3:1 on paper and 3.8:1 on ink, so small text (labels, counters, links) stays ink, white or muted. Red is used for icons, the one or two emphasised words in a large headline, and the primary action.
- **Motion**: plain CSS and `IntersectionObserver`, no animation library. Scroll reveals (fade up, staggered lists), hero headline word rise, a decorative orbit/scan/pulse visual, count-up on the number strip, cursor spotlight and mouse-only tilt, smooth anchor scrolling. Transform and opacity only, 150 to 700ms, and everything is off under `prefers-reduced-motion: reduce`. No scroll-jacking or parallax. Every motion rule is a `.piehire-*` class in `website.css`, inside the reduced-motion media query.
- **Visuals**: below the hero, sections pair text with an original illustration from `website/src/components/visuals/` (dimensions hexagon, numbered step flow, Hire pipeline, interview modes, integrity signals, PIE and Hire together, access layers). Inline SVG and CSS plus lucide-react icons only, no images, no invented scores or names. Cards are icon, title and one line. `Section` takes a `visual` (and `flip` to put it on the left).
- **Theme**: `ThemeToggle` from `@pie/ui`, saved under `vite-ui-theme` like the app.

