# Design system — Proton EventWeek 2026

Status: current. Written from the built sheet (`css/styles.css`), not from a proposal.
World: **student laboratory notebook** — a ruled sheet, not a dark stage. Seed `04af7ae734a31377` (direction roll, "Laboratory Notebook", chosen over the rolled Programme Specification).
Platform: web. Static, no build step.

## Materials

| Role | Light | Dark |
|---|---|---|
| Ground (`--paper`) | `#f4f3ee` | `#111315` |
| Inset / plate ground (`--paper-2`, `--plate`) | `#eae8e0` · `#eeece5` | `#191c1f` |
| Ink (`--ink`) | `#14161a` | `#eceae4` |
| Secondary ink (`--ink-2`) | `#4c5157` | `#b3b6b4` |
| Tertiary ink (`--ink-3`) | `#676c73` | `#8d918f` |
| Rule (`--rule`) | `#d6d4ca` | `#2b3033` |
| Strong rule (`--rule-2`) | `#b6b3a6` | `#414749` |
| Signal yellow (`--yellow`) | `#f5c133` | `#f5c133` |
| Yellow wash (`--yellow-soft`) | `rgba(245,193,51,.38)` | `rgba(245,193,51,.28)` |
| Annotation / link (`--blue`) | `#23407a` | `#9db6e8` |
| Reserved (`--danger`) | `#b3261e` | `#e8726a` |
| Focus (`--focus`) | `#23407a` | `#f5c133` |

Rules of the palette:

- Yellow is never text on the ground. It is a fill behind ink (the highlighter, the primary action), or a tick.
- Blue carries links and annotations only. The status stamp is ink on a yellow fill; red is reserved and unused in this edition.
- Every text pair was measured per text node (composited backgrounds) at ≥4.5:1 body and ≥3:1 large, in both themes.
- `color-scheme` is declared per theme; `::selection`, the caret and the scrollbar are themed from the palette.

## Type

- **Archivo** (self-hosted variable, 100–900) — display, headings, body. `assets/fonts/archivo-*.woff2`, latin + latin-ext (Serbian diacritics never fall back).
- **JetBrains Mono** (self-hosted variable, 400–700) — dates, document numbers, spec keys, captions, measurements. Never prose.
- Display: `clamp(3rem, 13vw, 11rem)`, weight 800, line-height .82, tracking −.05em, two stacked lines.
- Section titles: `clamp(1.5rem, 1.6vw + .9rem, 2.35rem)`, 700, −.025em.
- Entry titles: `clamp(1.125rem, .7vw + .95rem, 1.5rem)`, 700, −.02em, `text-wrap: balance`.
- Body: 16–17px, line-height 1.6, measure capped at 64ch in entries and 66ch in the organiser; `.notes__lead` at 34ch.
- Mono: 12px (0.75rem) and 11px (0.6875rem) floor, `font-variant-numeric: tabular-nums`.
- Copy is Serbian (latinica); headings sentence case; the only uppercase object is the stamp.

## Layout

- `.sheet` — max 1240px, `--gutter: clamp(1rem, 4vw, 3.5rem)`.
- Twelve-column cover: copy 1–7, atom plate 8–12; the seven-day scale spans 12 below both. The cover plate is the one square plate on the page (`aspect-ratio: 1/1`), so the turning atom can fill the frame.
- Programme ≥1024px: 17rem sticky index + entries. The index sticks at `top: 5.25rem` under the 3.5rem header.
- Entries are rules, not boxes: `border-top` + a 1px margin rule at `--entry-num-col` (2.75rem), number in the margin, date above the title, level chip right, spec table under the description.
- Entry body ≥760px: text column + `clamp(11rem, 22vw, 17rem)` plate; below that, stacked with the plate capped at 21rem.
- Calendar scale: seven equal columns at every width, so the week always reads as one line; cells tighten padding and type below 560px and again below 380px. A day with two terms (Friday 11.12.) stacks both times under one date in the cell, the session names staying for screen readers only under 560px.

## Components

- **Title block** — definition grid (`Predmet` / `Dokument` / `Period`), mono, `max-content` label column, strong rule beneath.
- **Stamp** — mono, tracked, ink on `--yellow`, 1.5px ink border, `rotate: -2.5deg`, placed with the registration status line (never above a heading).
- **Entry** — `article`; `h3` title; spec `dl` rows Mesto / Tip / Softver / Potrebno / Prijava / Kotizacija, only where they apply; apparatus names and versions inline, download links behind the dialog. The Prijava row carries the entry's one action: `Prijavi se` as a button — mono uppercase ink on `--yellow`, 1px ink border, arrow after the label — while every other spec value stays a plain link.
- **Plate** — 1px frame, 3:2 locked art area (the cover plate 1:1), ruled caption `Slika N — …` where one is used.
- **Notes** — one lead statement at display scale plus three staggered columns separated by rules.
- **Dialog** — native `<dialog>` + `showModal()`: focus moves in, background inert, Tab contained, Escape and backdrop close, focus restored. Closed dialog is `display:none`, so its links never enter the tab order.
- **Menu** — native `<details>`/`<summary>`; opens without JavaScript; Escape and outside click close it.

## Motion

**Thesis: the sheet is set once, then one figure keeps turning.** One authored sequence on load, then motion reports position, acknowledges action, and leaves the cover atom alive. Everything is CSS; there are no scroll listeners, no third-party libraries, no scroll-linked timelines.

*The sequence* (60–1100 ms): the pen draws the title-block rule (`pen-draw`, scaleX from the left) while the block rises; `Event` and `Week` are exposed from the baseline upward (`type-set`: the clip window's top edge climbs from the box bottom, so glyphs rise rather than lose their feet); the atom plate is inked left-to-right inside its frame (`ink-in`); the PRIJAVE OTVORENE stamp presses down from above (`stamp-press`: scale 1.32→1 plus a translate settle); the seven calendar ticks stamp in a 34 ms cascade (`tick-stamp`). Reading copy lands first — title by ~420 ms, hook by ~580 ms — and the stamp and ticks, which are ornament, arrive after it.

*Continuity:* the header carries a running head — `EW-2026 / 02 · NN` — whose clause number follows the entry being read, the way a page number does, so position in the document is legible at every scroll position. The programme-index highlighter sweeps between rows as a `scaleX` from the left; the entry being read turns its margin rule yellow; and when the cover is still on screen its calendar tick thickens (`scaleX(0.3333)` → `1`, never `width`). The tick's entrance animation uses `backwards` fill so it releases when the stamp ends and the resting/current widths stay live.

*Feedback:* the primary action presses 1 px and darkens instead of lifting; the software disclosure solidifies its dashed underline; the dialog rises 8 px and fades over 230 ms (`cubic-bezier(.16,1,.3,1)`) with the backdrop in lockstep, dismissing over 150 ms; the mobile menu uncovers by `clip-path` from its top edge over 200 ms — the panel is opaque from frame zero, so the page never reads through it.

*Reveal:* each entry's top rule draws once and its plate settles 12 px + 0.5→1 opacity, triggered once per entry by IntersectionObserver (not a scroll timeline). With JavaScript off everything renders in its final state.

*The one living figure:* once the ink-in has laid the cover plate down, the orbit group turns at `360deg / 44s` linear (`atom-spin`) around the viewBox centre and the yellow core breathes between 1 and 1.18 over 6 s (`core-pulse`). The figure has three-fold symmetry, so the turn reads as a slow gyroscope rather than a load spinner. Everything else comes to rest.

*Budget:* `transform`, `opacity` and `clip-path`; `translate`/`scale` where they avoid fighting `rotate`. No `will-change`, no `backdrop-filter`, no perpetual loop except the cover atom, no other animation left running at rest. `prefers-reduced-motion: reduce` removes every entrance and scroll reveal, stops the atom dead and zeroes transitions (including `::backdrop`), leaving instant state changes and full legibility.

Motion evidence lives in `.impeccable/review/motion/` (`load/`, `menu/`, `normal/`, `reduced/`, and the reduced variants), captured with `impeccable motion-capture` for interaction states.

## Imagery

No photography exists yet. Each plate carries an authored line-work figure in one stroke language: 1.5px strokes, 9–10px mono labels, yellow only as a highlight fill, `role="img"` with a Serbian `aria-label` describing what it shows.

**Photo swap contract:** replace the `.plate__art > svg` with `<img src="…" alt="…">`. The art area is `aspect-ratio: 3/2` with `overflow:hidden`; the `img` rule positions it `absolute; inset:0; object-fit:cover`, so any supplied crop fills the frame and the entry never reflows. Keep the caption, changing it from "Slika N — Šema: …" to "Slika N — …".

## Constraints future work must keep

- No blur, glass, glow, gradient fills or decorative grids. The rule is the layout, not a texture.
- No equal-card grids and no card containers for the programme.
- No kicker or eyebrow above a heading; a heading carries its own weight.
- Nothing on the page may depend on JavaScript or a third-party library to be read.
- No invented photographs, counts, testimonials, outcomes or prizes.
- Motion stays in the vocabulary above: a pen drawing a rule, type exposed from its baseline, a stamp pressed, ink laid into a frame, a highlighter swept, a tick stamped, and the cover atom turning. No lift-on-hover, no parallax layers, no scroll-linked timelines, no perpetual loop other than the cover atom.
- Anything animated must be visible in its final state when JavaScript is off or `prefers-reduced-motion: reduce` is set.
