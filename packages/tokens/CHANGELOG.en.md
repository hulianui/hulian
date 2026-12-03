# @hulianui/tokens

## 0.21.0

### Minor Changes

- 0d20225: feat(pro-table,search-form,card,tokens): add stable data-slot hooks, global spacing tokens, embedded SearchForm variant, and soft shadow preset (#484)

  - **ProTable**: expose `data-slot="pro-table"` on the root element, tokenize outer padding and vertical spacing via `--hl-pro-table-pad` and `--hl-pro-table-gap` (defaulting to `1rem`), and default embedded `SearchForm` instances to `variant="embedded"` to eliminate nested card shadows.
  - **SearchForm**: add `variant` (`"card" | "embedded"`, default `"card"`) with `data-variant` on the root form; `"embedded"` renders a flat, shadowless `bg-subtle` panel with a concentric inner radius.
  - **Card**: expose `data-slot="card"` and `data-variant` on the root element (including `render` mode), and have default `size="md"` spacing fall back to global `:root` tokens (`--hl-card-px`, `--hl-card-py`, `--hl-card-header-py`, `--hl-card-footer-py`).
  - **@hulianui/tokens**: export `@hulianui/tokens/shadows-soft.css` for low-contrast airy elevation in both dark-default and light themes (preserving bidirectional theme islands), and update the `preset-core.css` container-padding safelist for `Card` and `ProTable`.

## 0.20.1

### Patch Changes

- 492c658: fix(tokens): deepen light primary `--brand-700` and hover `--brand-800` for WCAG AA contrast on tinted surfaces

  - Adjust `--brand-700` to `oklch(0.49 0.164 256)` (`#065dba`) and `--brand-800` to `oklch(0.43 0.142 256)` (`#064d9b`), keeping light `[data-accent-scope]` formulas aligned.
  - Ensures `text-primary` on light `bg-primary/10` and `bg-primary/12` over morning-mist `--gray-50` and `--gray-100` surfaces achieves `4.54–4.97:1` contrast (passing the 4.5:1 WCAG AA threshold).

## 0.20.0

### Minor Changes

- 7938df1: feat(tokens,ui): Morning Mist & Berry Blue palette, dark-default theme, flicker-free AccentScope transitions, and UI enhancements

  - **@hulianui/tokens**: replace the primary blue and neutral gray scales with Morning Mist Blue + Berry Blue (brand hue `256`, all steps within sRGB gamut), and make dark mode the global default while preserving bidirectional theme islands.
  - **Theme / AccentScope**: default `ThemeProvider` and `AnimatedThemeToggler` to `"dark"`, and update `AccentScope` brand hue to `256`.
  - **Brand / Segmented**: paint `Brand` masked glyphs and `Segmented` selected brand labels inside `AccentScope` via non-inherited `background-color` / `bg-clip-text` without nested color transitions, fixing white flash frames in Chromium during hue transitions.
  - **New layouts & sections**: add `SettingsLayout` (`SettingsPanel`, `SettingSection`, `SettingRow`), `FormSection`, and `AuthLayout`.
  - **Component enhancements**: add `size` (`sm | md | lg | xl`) to `DialogContent` and `ModalForm`; support inline tree expanders, `treeLine`, and `treeColumnId` in `Table`; add `focusable` to `TabsPanel`; refine `Command`, `RouteTabs`, `RowActions`, and `SearchForm` styling.

## 0.19.1

### Patch Changes

- fb2185c: fix(ui,tokens): fix interaction and rendering issues in ModelViewer, TargetCursor, StickerPeel, StarBorder, OrbitImages, GhostCursor, GridScan, LightRays, PillNav, and ScoreRing, plus docs demo polish

  - **ModelViewer**: invert vertical drag and inertia pitch delta (`-dy`) so upward/downward rotation matches pointer movement.
  - **TargetCursor**: drive translation, click scale, idle spin, and target framing inside a single rAF loop (eliminating origin-orbiting from independent CSS `rotate` + `transform` and misaligned paused angles), use explicit two-edge L-bracket borders, and remove `mix-blend-mode: difference` that hid the cursor in light mode.
  - **StickerPeel**: move `drop-shadow` outside `clip-path`, expand clip padding, mask white lighting to the sticker image alpha to eliminate outer gray boxes and hard shadow cuts, and align initial flap `top` with top clip padding to prevent hover-start clipping.
  - **StarBorder & tokens**: update `@keyframes hulian-star-border` and comet band geometry (`w-[200%] right-[-100%]`, `translate(0% -> -50%)`) so top and bottom border trails remain vivid throughout the cycle.
  - **OrbitImages**: lower default `radiusX` from `700` to `560` to leave horizontal clearance and prevent orbit items from clipping at container edges.
  - **GhostCursor**: fix double-alpha darkening under `premultipliedAlpha: false` and connect trail samples with capsule segments for bright, continuous smoke while keeping the 4-sample / 0.4x render-scale budget.
  - **GridScan / LightRays**: isolate the `useGlCanvas` mount element in an `absolute inset-0 z-0` layer so `h-full` `children` no longer push `<canvas>` below the viewport, and attach `GridScan` parallax listeners to the host container.
  - **ScoreRing**: scale default `thickness` proportionally with `size` and adapt inner typography to net inner diameter and row count so compact rings never overflow.
  - **PillNav**: allow callers to override `aria-label`, and adopt `PillNav` in the docs sidebar section switcher.

## 0.19.0

### Minor Changes

- 659f0c0: feat(tokens): adds the accent scope `[data-accent-scope]`. Inside the subtree only the accent **hue** changes (`--hl-accent-hue`, the OKLCH h; the brand color is 258) while lightness and chroma stay on the brand ladder. `primary`, `primary-hover`, `primary-subtle`, `primary-border`, `ring`, `signal-brand`, `code-keyword`, and the chart palette `chart-1..6` all follow, in light mode, dark mode, and theme islands nested inside the scope. `--hl-accent-hue` is registered with `@property` as a `<number>`, so it can transition. Usually paired with `<AccentScope hue>` from `@hulianui/ui`.

## 0.18.0

### Minor Changes

- 1fa6ab0: feat(tokens): adds a theme-aware `shadow-xs` (a short drop and hairline in light mode, a white inset rim in dark mode). Previously `shadow-xs` fell back to Tailwind's default flat black at 0.05, which is invisible in dark mode. preset-opinionated also turns off ligatures and contextual alternates for monospace text (`--font-mono--font-feature-settings: "liga" 0, "calt" 0`), covering `font-mono` and `code / kbd / samp / pre`. Programming fonts such as Geist Mono fold `--` and `>=` into one glyph that overhangs to the left, eating the left padding of inline code and overlapping the previous letter. Projects that want ligatures can set it back to `normal` in their own `@theme`.

## 0.17.0

### Minor Changes

- 224952c: feat(tokens): adds the serif font variable `--hl-font-serif`, mapped to `--font-serif` in the opinionated layer so the `font-serif` utility now follows it. The default matches Tailwind's serif stack exactly, so projects that do not set it render the same; Chinese text reaches the system Song face through the trailing `serif` generic family. The `Paper` body font stack becomes `var(--paper-font, "STIX Two Text", "Times New Roman", var(--hl-font-serif, serif))`: Latin text still uses STIX Two Text or Times New Roman first, while Chinese and fallbacks come from `--hl-font-serif`, so setting it also changes the Chinese serif in papers. `--paper-font` still replaces the whole stack.

## 0.16.0

### Minor Changes

- c03b065: feat(paper): adds Paper, figures for papers that move with the text (first slice). `Paper` holds the display mode (read / print) and a figure registry, and `labels` sets the paper language for caption prefixes and automatic references independently of the UI language; it switches to print mode before the browser prints and back afterwards. Figure numbers come from a CSS counter, so they exist in server rendering and in print. `PaperFigure` takes any state value plus named presets, and its `children` maps state to picture. In print mode the main figure draws `printState`, `printSubfigures` expand into (a)(b)… sub-figures, and controls are not rendered. `ProcessFigure` explains a figure step by step; `FigureStep` marks which step each part belongs to. The current step is opaque, earlier steps are half transparent, and later steps are faint but not hidden. It comes with previous / next, per-step buttons, "All", and autoplay. `FigRef` is an in-text reference: a click switches the figure to its preset, scrolls it into view, and outlines it; without JS it is a plain anchor. Tokens add the `hulian-paper-flow` keyframes for flowing dashes on the current step.

## 0.15.0

### Minor Changes

- 1393aed: feat(tokens): add the structural tokens beyond color, fix light-theme hover contrast, and separate control radius from container radius. **This changes how things look**, so review your pages after upgrading.

  **Hover contrast (fix)**: in the light theme the five `--color-*-hover` tokens used a lighter step, so white text on a hovered solid button dropped from 5.8–7.0 to 3.5–4.05, all below AA 4.5. Both themes now move one step darker (light 700 → the new 800 step), and white text on hover measures 8.1–9.4. New primitives: `--brand-800`, `--danger-800`, `--success-800`, `--warning-800`, `--info-800`.

  **Structural tokens (new)**: `--hl-radius-control`, `--hl-control-h-xs/sm/md/lg`, `--hl-duration-fast/base/slow`, `--hl-opacity-disabled`, `--hl-text-2xs/3xs`, `--hl-z-overlay`; defaults are listed in `packages/tokens/README.md`. The matching literals in components (`h-10`, `duration-300`, `disabled:opacity-50`, `text-[11px]`, `z-50`) are now arbitrary values with a fallback, such as `h-[var(--hl-control-h-md,2.5rem)]`; the fallback equals the default, so `@hulianui/ui` renders the same with an older tokens release. `className` overrides such as `h-auto`, `rounded-full`, and `z-10` still win.

  **Control radius is 8px**: buttons, inputs, select triggers, segmented tracks, tabs, icon buttons, and sidebar menu items move from `--radius` (10px) to `--hl-radius-control` (0.8× `--radius` by default); the Segmented and Tabs thumbs drop to 4px to stay concentric. Containers (Card, Dialog, Popover) are unchanged. To keep the old look: `:root { --hl-radius-control: var(--radius); }`.

  **Neutrals**: the gray hue moves from 286° to the brand axis at 258°; the light end now uses even steps (`--gray-50` 0.985 → 0.98, `--gray-100` 0.967 → 0.96), raising the card-to-page luminance ratio from 1.04 to 1.06 and hover-to-rest from 1.10 to 1.12.

  **Other**: `--radius` moves from the light theme block to `:root`, so a nested light island no longer resets a radius you changed. Seven `disabled:opacity-40` uses now follow `--hl-opacity-disabled` (0.5). Select multi-value tags used the undefined `bg-surface-raised` (no background) and now use `bg-surface-hover`. `ShimmerButton` defaults `borderRadius` to `var(--hl-radius-control, var(--radius))`.

  Tests that find Hulian overlays with selectors such as `.fixed.z-50` need updating: the class is now `z-[var(--hl-z-overlay,50)]`.

## 0.14.0

### Minor Changes

- 9327f21: feat(sequence-diagram): SequenceDiagram gains notes, invalid-input handling, an empty state, color, and motion. `messages` now accepts `{ type: "note", over }` notes that share the timeline with messages in array order; `over` with one id sits on a lifeline and with two ids spans both, and screen readers hear "Note between A and B: ". A repeated participant id no longer draws an extra empty lifeline, a repeated message id draws only the first item, and items that name a missing participant are not drawn; development builds warn once for each case, and the new pure functions `validateSequence` and `analyzeSequence` return the details. With nothing to draw it shows "No messages". Color uses semantic tokens as a second channel only: sync `primary`, async `info`, reply `muted`, notes `warning-subtle`, and a `primary` top edge on headings. Motion plays once on mount: rows fade in in order and arrow lines grow from sender to receiver; when `activeId` changes the highlight fades over and the current step scrolls into the figure horizontally; reduced motion turns all of it off. The figure joins the Tab order only when it overflows, with a visible focus ring and arrow-key scrolling. `ref` lands on the root `<figure>`. Type change: `SequenceRow` is now the union `SequenceMessageRow | SequenceNoteRow`, so check `row.type === "message"` before reading `row.message`. `@hulianui/tokens` adds the keyframes `hulian-sequence-in` and `hulian-sequence-draw`; without the tokens upgrade these animations do not run and elements render in their final state.

## 0.13.0

### Minor Changes

- 69bbb91: Add `--hl-motion-transform-factor`, a duration multiplier for movement and scaling transitions: 1 normally, 0 under `prefers-reduced-motion: reduce`.

  It pairs with the overlay transition fix in `@hulianui/ui` (#341). Transform durations are written as `calc(duration * var(--hl-motion-transform-factor, 1))`, so a reduced-motion preference settles movement and scaling instantly while fades continue. An opacity change that moves nothing is not what reduced motion sets out to avoid, and removing it would leave people unsure where focus went.

  It is a variable rather than an `!important` rule inside a media query because overlay transitions live in inline `style` (Base UI injects a `transition` shorthand into that same style during the transition lifecycle, and a longhand there would be dropped by React as shorthand and longhand mixing), and inline styles outrank media queries. The fallback value of 1 keeps behaviour unchanged for projects that do not load this layer.

## 0.12.0

### Minor Changes

- d311ad3: The preset now ships a safelist that covers container padding, closing an integration failure
  that is very hard to attribute (#336).

  The paddings of Card / Dialog / Drawer / DocumentSheet are the only family in the library
  written as arbitrary values (`px-[var(--card-body-px,1.25rem)]` and friends). Only 4 of the
  400 components do this, because density has to flow from the `size` variant through CSS
  variables while still being overridable by `className="p-0"` via tailwind-merge.

  The cost shows up when a consumer forgets `@source`. The symptom is **not** "components have
  no styling": ordinary classes such as `px-4`, `gap-2` and `rounded-xl` appear in consumer code
  too, so Tailwind emits them anyway and the components get them for free. What vanishes is only
  the family of literals unique to Hulian's source. The net effect is "borders, radii and colors
  are all correct, yet every container lost its padding" - which reads like a component bug, so
  the real cause gets bypassed and a `className="p-4"` patch lands in product code instead.

  `preset-core.css` now pins those 30 classes with `@source inline()`, so they are emitted
  whether or not the consumer scans the component source. Measured cost: 386 bytes. This is
  **not** a replacement for `@source`: the other 390 components still depend on it, so it must
  still be configured. A new gate, `pnpm check:container-padding`, keeps the list and the
  component source in sync in both directions (missing entries and stale ones both fail).

## 0.11.0

### Minor Changes

- 1d83645: Adds the typography tokens `--hl-font-sans` / `--hl-font-mono` (#319).

  Until now the token layer held no font variable at all: color, shadow, radius and easing each had two layers of tokens and could be swapped at runtime, while typography was simply missing. The only way to change fonts was to override `body { font-family }` and let it inherit downward, and the 48 components in `@hulianui/ui` that use `font-mono` (Kbd / CodeEditor / JsonViewer / LogViewer / Snippet and more) read Tailwind's `--font-mono`, which is not on that inheritance chain: after swapping fonts a page still carried a batch of components on a different monospace stack, out of reach.

  `preset-opinionated.css` now maps `--font-sans` / `--font-mono` onto these two runtime variables with `@theme inline`. One line on `:root` changes all three at once: the `font-sans` / `font-mono` utilities, the default font that Tailwind preflight gives `<html>`, and those 48 components.

  **The defaults are equivalent to the Tailwind v4 default stack**, so a project that never sets the variables renders exactly as before.

  Scoping a font to one region is asymmetric between body text and monospace, which is worth knowing before you try it: monospace needs only `--hl-font-mono` on the container, because elements using `font-mono` each declare `font-family: var(...)` and re-resolve it in their own scope. Body text needs the variable plus a `font-sans` class on the container: custom properties inherit, but a font-family that reads a variable is re-resolved only on elements that declare it, and ordinary text inherits the family already resolved at the root. See the font section of `packages/tokens/README.md`.

## 0.10.0

### Minor Changes

- 068dd0f: Signal colors (#295): a new `--color-signal-*` family that **does not follow the theme**

  `--color-signal-{danger,brand,success,warning}` and their `-foreground` counterparts are defined **only in `:root` and deliberately not redefined in the dark block**, then mapped to utilities in the `@theme` block of `preset-core.css` (`bg-signal-danger` / `text-signal-danger-foreground`).

  They exist for **tiny solid markers such as badges and unread dots**, where the color itself carries the meaning ("red = unread") rather than being a surface that should blend into the theme. The `-foreground` policy does not hold for them: in dark mode `--color-danger` moves up to the 400 step (#fc5855), so its paired foreground has to flip to near-black for contrast (white text only reaches 3.15, below AA) — on a badge that reads as "red with black text", the opposite of what Ant Design and MUI do.

  The steps were picked by contrast rather than by aligning numbers: danger and brand use 600, success and warning use 700 (green and amber are naturally lighter at the same step, and their 600 only reaches 3.97 / 3.76 against white text, short of AA 4.5). All four satisfy "white text >= 4.5" and "chip vs both light and dark page backgrounds >= 3" (1.4.11 — a small marker has to be findable). Measured for danger-600 `#d40924`: 5.43 against white text, 3.66 against a dark page, 5.21 against a light one. The light-mode danger-700 was deliberately not reused: it only reaches 2.99 on a dark page, so the chip sinks into the background.

  Larger semantic surfaces keep using the `--color-danger` family, which should follow the theme.

## 0.9.1

### Patch Changes

- Spell out that `-foreground` only matches a solid fill: on a tint the text colour is the semantic colour itself <!-- parity-id: tokens-foreground-solid-only -->

  Every semantic colour ships both `--color-x` and `--color-x-foreground`, which read like "the fill" and
  "the foreground that goes with it". But `-foreground` **only holds for a solid fill** -- in light mode
  it equals `var(--white)`. Painting a tint of your own (`bg-warning-subtle`, `bg-warning/12`) and
  reaching for `text-warning-foreground` by naming intuition gives you **white on white**, and the text
  disappears (#268).

  It also looks right in dark mode (where `-foreground` is near-black), so whoever develops in dark mode
  never sees it; nothing throws, nothing warns, and neither typecheck nor guard can see it. The correct
  recipe previously **lived only in the `compoundVariants` of `tag.tsx`** and appeared in no
  documentation at all.

  The same sentence now appears in three places, following what `--color-hairline` already does (it is
  the precedent for this class of problem):

  - a comment on the `-foreground` group in `semantic.css`, stating that it only matches a solid fill and
    what a tint should use instead
  - the colour page of the docs site: one note under each of the five solid semantic swatches (primary /
    danger / success / warning / info) -- that row already shows "solid fill plus foreground" on the
    right, and whoever reads it is usually about to paint a tint next
  - a "surface recipes" table in the `Tag` docs (see the `@hulianui/ui` entry of the same release)

  | Surface | Fill                                      | Text                      |
  | ------- | ----------------------------------------- | ------------------------- |
  | solid   | `bg-warning`                              | `text-warning-foreground` |
  | soft    | `bg-warning-subtle` (or `bg-warning/12`)  | `text-warning`            |
  | outline | `border-warning`                          | `text-warning`            |

  Documentation and comments only; not a single token value changed.

## 0.9.0

### Minor Changes

- 533c001: The preset gains the keyframes and rules two text effects need (`FlipText` / `TextReveal`)

  - `hulian-text-flip-top` / `-bottom` / `-left` / `-right`: one per direction, each with only a `to` (the start is the element's resting transform), and deliberately without `forwards` -- both faces render the same character, so once a round finishes the container returns to 0 degrees and the switch is invisible.
  - `hulian-text-reveal`: a gradient three times the element's width sliding from far right to far left. Used with `fill-mode: both` it rests "fully transparent" before the sweep starts and "fully solid" after it ends, while reduced motion removes the animation entirely and falls back to the static `background-position`, i.e. fully solid.
  - `[data-hulian-flip-back]::after` / `[data-hulian-ghost-text]::after`: `content: attr(...)` carries the text that must **not** enter the DOM (the flip component's back face, the rotating component's placeholder strings). Real nodes would duplicate a heading's `textContent` or concatenate every candidate string, polluting copy-paste and whatever a crawler reads. Written as a Tailwind arbitrary class it would depend on the scanner emitting the rule, and the failure mode there is "the flip goes blank halfway", so it ships as a plain CSS rule.

## 0.8.0

### Minor Changes

- 90c8e02: `preset.css` splits into two layers, and the info semantic color is filled in (#166 #173).

  **`preset.css` split three ways, with zero breakage**

  Of the original 697 lines, only about 30 **take over** existing consumer behavior; everything else is a safe addition. Bundled behind one entry point, a project that wanted the latter had to swallow the former too — the entire adoption cost was front-loaded to step zero while the payoff only arrives once you start swapping components in. That curve talks people out of incremental migration.

  | Entry | Contents | Nature |
  |---|---|---|
  | `@hulianui/tokens/preset-core.css` | semantic token → `--color-*` mapping, breakpoints, 42 `hulian-*` keyframes | **Pure addition.** The `hulian-` prefix cannot collide, and the breakpoints match Tailwind's defaults |
  | `@hulianui/tokens/preset-opinionated.css` | `@custom-variant dark`, `--shadow-*` rebinding, easing rebinding | **Takeover.** Changes how your existing `dark:` / `shadow-*` / bare `transition` behave |
  | `@hulianui/tokens/preset.css` | an aggregate of both | Equivalent to before the split; **existing usage needs no change** |

  The `@custom-variant dark` line is the silent one. The shadcn default is `<html class="dark">` with `@custom-variant dark (&:is(.dark *))`; once HulianUI's definition overrides it, every `dark:` utility in the project stops matching anything. It shows up as "half dark": the page background is still dark — that comes from the `.dark { --… }` token block, which does not go through the variant — while foreground colors and borders stay light. The build succeeds, the console is silent, and the rules genuinely exist in DevTools, which makes it a long walk to diagnose.

  `docs/consuming.md` gains a section with three ways out (import only core / reorder your own `@custom-variant` declaration / add a `--hl-theme` bridge). The bridge is **measured, not reasoned**: verified in Chrome 151 across four scenarios, and confirmed compatible with the theme-island semantics of #101 — elements inside a light island are not lit up when the bridge is on.

  **Info semantic color**

  Primitives gain `--info-50` … `--info-700`; the semantic layer gains `--color-info` / `-subtle` / `-border` / `-foreground` / `-hover` in both light and dark, fully aligned with success / warning / danger.

  The hue sits at **225°**, 25–33° away from brand (250–258°), with noticeably lower chroma as well (0.112 for info-500 versus 0.19 for brand-500) — so it reads as "information" rather than "brand". Without it, consumers could only borrow primary (notice strips dilute the weight of the brand color) or borrow gray (explanatory text sinks into the background). Neither is good, and once the choice is made it spreads across hundreds of call sites.

## 0.7.0

### Minor Changes

- New semantic token `--color-track`, the recessed groove behind segmented controls (#152) <!-- parity-id: color-track-token -->

  The track for `Tabs variant="solid"` and `Segmented` used to borrow `--color-surface-hover`, which sits only **3.3% away in lightness** from the pill's `--color-surface` in the light theme (about 1.06:1), leaving selection to rest on a single `shadow-sm`. The dark theme was worse: the track at `gray-800` was **lighter** than the pill at `gray-900`, inverting the elevation.

  The new token is defined by a **relationship** rather than a fixed grey: always one step deeper than `--color-surface`, with the raised element reading as closer to the viewer in both themes. It is declared in all three places — `gray-200` in light, `gray-950` in dark, and a 4% white mix on inverse panels. The last one matters: custom properties inherit after substitution, so an inverse panel that does not redeclare it would inherit the light grey already computed at `:root`.

  Retuning the depth of every track now means changing one variable, instead of `--color-surface-hover`, which would ripple through every hover state in the library.

- New `hulian-line-shadow` keyframe, used by `LineShadowText` for its drifting stripes (#151) <!-- parity-id: line-shadow-keyframe -->

  It is not attached by default (the component's `animated` prop defaults to `false`) and only applies when explicitly enabled.

- **BREAKING**: `--color-muted` flips its meaning to match shadcn/ui (#142) <!-- parity-id: muted-semantics-align-shadcn -->

  - `--color-muted` is now a **weak background** (identical to `--color-subtle`), no longer the secondary text colour
  - The secondary text colour is renamed `--color-muted-foreground`

  The two names used to mean the **opposite** of the shadcn/ui vocabulary, and shadcn is where most React admin projects start. The cost ran both ways: a project migrating from shadcn saw every `bg-muted` (Skeleton, table zebra stripes, Avatar placeholders) turn into a dark grey slab the moment Hulian tokens were imported, with no way to stop it — this is not something override order can fix, it is one name claimed by two meanings. Conversely, the library's own contributors kept writing `text-muted-foreground` out of shadcn habit.

  **Migration**: `text-muted` becomes `text-muted-foreground` (same for the `fill-`, `stroke-`, and `border-` prefixes); `bg-muted` stays as it is. `text-muted` no longer maps to a token, and Tailwind neither errors nor emits a rule for an undefined colour, so it **silently falls back to the inherited colour** — run `npx hulian-check` to list every location instead of hunting by eye.

  New semantic tints `-subtle` and `-border` (#145): `--color-primary-subtle` and `--color-primary-border`, mirrored for `danger`, `success`, and `warning`. They cover notice bars, selected rows, Tag and Badge fills, and the active sidebar item. The primitive ramps gained `--brand-50/100/200/300` (and the same steps for `danger`, `success`, and `warning`), all hand-tuned in OKLCH — sRGB `mix()` shifts the hue, every consumer picks a different percentage, and tints cover the largest area of an admin UI. In dark mode the tints **reverse direction**: instead of getting lighter, the semantic colour is mixed into the surface.

  `tailwindcss` is now an **optional** peer dependency (#144): only `preset.css` needs Tailwind v4 out of the four entries, the other three are plain CSS custom properties. Vue 2 with Element UI, plain CSS projects, and codebases still on Tailwind v3 can now run `npm i @hulianui/tokens` and consume tokens only, without an ERESOLVE failure.

## 0.6.0

### Minor Changes

- Three new semantic tokens, all filling in missing steps rather than changing existing values: <!-- parity-id: tokens-subtle-and-semantic-hover -->

  - `--color-subtle`: the **static** area background (grouping containers, board columns, swim lanes, note strips). It currently resolves to the same value as `--color-surface-hover`, but it means something different — the latter expresses "the hovered state of a surface", and writing `hover:` for a permanent background is a semantic mismatch that also leaves no handle for tuning the static weak background later. This role was widely filled by `--color-muted`, which is the secondary **text** colour: as a background it mixes into dirty grey in light mode and washed-out grey in dark mode, wrong in both themes and wrong in opposite directions.
  - `--color-danger-hover`, `--color-success-hover`, `--color-warning-hover`: hover steps for the semantic colours. Each one picks the step between the light and dark values, so it moves one step towards lower contrast in both themes, matching the existing `--color-primary-hover`. Without this step a solid semantic button could only hover back onto itself, which means **no hover feedback at all**.
  - `--hl-layout-header-h`: the header height of a full-page shell (4rem). This number used to be hard-coded in three places across `Layout.Header` and `AdminLayout`, so aligning a sidebar logo block with the header meant digging it out of the source.

## 0.5.0

### Minor Changes

- 899ff6d: Fixes #101: scoped theme overrides now hold in both directions (a dark island on a light page, a light island on a dark page)

  Light used to be only the default on `:root`, not a theme you could select. So overriding was one-way: `<div data-theme="dark">` inside a light page worked (the dark block matches a rule of its own), while `<div data-theme="light">` inside a dark page did **nothing** — with no matching rule, the subtree kept inheriting the ancestor's dark values. CodeEditor's `theme` escape hatch, PreviewSandbox previewing a fixed color scheme, and the docs site's side-by-side light/dark comparison cards were all stuck on this.

  Two changes:

  1. The light block in `semantic.css` now carries `:root, [data-theme="light"]`. Both selectors have the same specificity and `[data-theme="dark"]` comes later in the source, so a `data-theme="dark"` root still wins; a nested light island matches a rule of its own and overrides the inherited dark values.
  2. The `dark` variant in `preset.css` now resolves against the **nearest theme ancestor**, so `dark:` utilities inside an island follow the island rather than the page.

  Point 2 deliberately does **not** use the `:not([data-theme="light"] *)` exclusion the issue proposed — testing it in a real browser showed it breaks the "**explicit** light page with a dark island" combination that runs every day (`ThemeProvider` writes `light` explicitly onto `<html>`, so the inside of a dark island also matches `[data-theme="light"] *` and loses every `dark:` utility). Selectors cannot express "nearest", so the judgement moved to an inherited `--hl-theme`:

  ```css
  @custom-variant dark {
    &:where([data-theme="dark"]) { @slot; }         /* the island root itself: @container queries the parent */
    @container style(--hl-theme: dark) { @slot; }    /* everything else: nearest ancestor */
  }
  ```

  Correct at any nesting depth, including dark → light → dark.

  **Baseline**: style container queries (Chrome 111 / Safari 18 / Firefox 128). This library already depends on `:has()` and `@container`, so it is the same generation of capability.

  **Size cost**: every `dark:` utility now emits two rules instead of one. Compiling against the whole library measures 276.7KB → 278.0KB (**+1.3KB / +0.5%**) — small because components barely write `dark:` at all; semantic tokens swap their own values, which is the entire point of the token layer.

  Acceptance followed the issue's requirement of a real browser, comparing computed styles and screenshots across four combinations: default-light page with a dark island, explicit-light page with a dark island, dark page with a light island, and a three-level dark → light → dark nest. `dark:` utilities, `shadow-*` (`--hl-shadow-*`), `--color-hairline` (transparent in light, a visible hairline in dark) and `color-scheme` all follow the island; `[data-surface="inverse"]` layered inside a light island was confirmed unaffected (it only remaps neutrals).

  This also closes a silent failure: the `cssVars` shipped with injected components are scraped out of `semantic.css` with a regular expression, and changing the selector quietly scraped light down to empty — injected components would still render, just entirely in default colors. Failing to parse either theme now throws.

## 0.4.0

### Minor Changes

- b02bc6f: Add three extension points to LoginForm and introduce the ClickCaptcha point-and-click CAPTCHA (closes #50 #51)

  Two login pages in a BuildAdmin-style admin system still bypassed `LoginForm` and hand-built their own forms **even after consulting the documentation**. The problem was not discoverability: the component could not support them. Validation only covered required fields, consumers could not observe live field values, and there was nowhere to insert a CAPTCHA. The entire recommendation path built around `page-login` / `block-login` therefore broke down because the template had to be dismantled after installation. This release closes those gaps so the template is no longer useful only as a demo.

  **Three LoginForm extension points** (all backward-compatible; omitting them preserves the previous behavior):

  ```tsx
  <LoginForm
    // 1. Field-level validation using useForm's FormRule[] shape; built-in required checks always run first
    rules={{
      username: [{ pattern: /^[a-zA-Z][a-zA-Z0-9_]{2,15}$/, message: "Invalid account format" }],
      password: [{ min: 6, max: 32, message: "Password must contain 6–32 characters" }],
    }}
    // 2. Controlled escape hatch: keep live values externally (controlled writes do not retrigger onValuesChange)
    values={values}
    onValuesChange={(_changed, all) => setValues(all)}
    // 3. Async pre-submit interception plus an in-form slot, so CAPTCHA flows can finally be attached
    extra={<ClickCaptcha backgroundSrc={captcha.background} onComplete={setPoints} />}
    beforeSubmit={async () => {
      if (points.length < 3) return false; // Returning false or throwing aborts submission
      ticket.current = await api.verifyCaptcha(captcha.id, points);
    }}
    onFinish={({ username, password }) => api.login(username, password, ticket.current)}
  />
  ```

  The submit button remains in its loading state while `beforeSubmit` runs, so asynchronous steps such as opening a CAPTCHA do not need to manage a second loading state.

  **New `ClickCaptcha`**: a **pure UI layer** for point-and-click human verification. Given a background image and a prompt image, it collects the click sequence and reports **relative coordinates (x/y ∈ [0,1])**.

  Deliberate non-goals: it sends no requests and assumes no protocol. Backends such as BuildAdmin, GeeTest, and Tencent Captcha all assign different meanings to `captchaId`, encode `captchaInfo` differently, and use different endpoint paths; baking any one of them into the library would create API debt. Encode the points for your own protocol inside `onComplete`, send that payload, and set `status` to `success` or `failed` from the result.

  The component handles the parts that consume the most code and are easiest to get wrong when built in-house: coordinate conversion (relative values remain correct across container resizing, responsive layouts, and high-DPI displays), numbered markers and undo, refresh, failure shake and reset, loading overlays, image-load fallbacks, and **keyboard accessibility** (focus the region, move the crosshair with arrow keys, place a point with Enter/Space, and undo with Backspace). The shake uses `motion-safe:`, so it is disabled under `prefers-reduced-motion`; failures are still announced through `aria-live`.

  Slider-puzzle verification (`SliderCaptcha`) is intentionally outside this release. It should follow the same pure-UI principle and can be added separately when needed.

  Supporting changes: `@hulianui/tokens` adds the `hulian-captcha-shake` keyframes, and the `@hulianui/mcp` search dictionary now maps “CAPTCHA / human verification / point-and-click” to `click-captcha`. Previously those searches only returned InputOTP / Slider, which was the starting point of #51.

## 0.3.0

### Minor Changes

- 48c9f9a: Add tokens for `Annotation`, including the short `--hl-annotation-font` handwritten font stack and inherited animatable `--hl-ann-hue` property for rainbow tones.

### Patch Changes

- 4237cf3: Increase text and surface contrast for primary, danger, success, and warning semantic colors in both themes, and add reusable light and dark steps for danger and warning.

- 9f2ad65: Upgrade safe dependencies within semver ranges, update component runtime dependencies, and align the Tiptap package family to remove peer-version warnings.

## 0.2.0

### Minor Changes

- 8ff9043: Unify motion tokens and utilities: share the easing source of truth, add `--ease-drawer`, align default transitions, and support consistent trigger origins and press feedback.

## 0.1.2

### Patch Changes

- 549d24b: Document that `--color-hairline` is only for `border-*`. It is transparent in light mode, so using it for `text-*`, `bg-*`, or `fill-*` silently hides content; use `--color-border` or `--color-muted` instead.

## 0.1.1

### Patch Changes

- Add theme-aware `--color-hairline`, transparent in light mode and mapped to border in dark mode, so elevated surfaces avoid double borders in light mode and retain outlines in dark mode. <!-- parity-id: tokens-0.1.1-hairline -->
