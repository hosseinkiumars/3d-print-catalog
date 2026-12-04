# Plan: Redesign v2 — "Artistic Gallery" (structure, not tokens)

Status: IN PROGRESS (2026-12-04) — [D5] confirmed (Direction A, §8); R1–R6 DONE; R7 open
Supersedes the *UI* portion of docs/admin-and-redesign-plan.md section 6 (T6a–T6d, shipped in
commit 467c9f5). The admin work (T1–T5, T7) is unaffected and stays as-is.

---

## 1. Post-mortem: why v1 redesign disappointed

- The T6 scope was restyle-only (palette, glass header, shadows, motion). Layout, grid, card
  anatomy and hero composition were untouched — so the result is the same page with warmer paint.
- Concrete defect: `ProductCard.jsx` CardContent uses `px: 0` with no inset, so in RTL all text
  sits flush against the right card border (verified on live chop3d.ir, 2026-12-04).
- Structural weaknesses confirmed on the live site:
  - Hero is text-on-white for a VISUAL product — no product imagery anywhere above the fold.
  - Cards are the boilerplate "white box + shadow" MUI pattern; zero accent usage inside cards,
    no imagery in some grid cells, description clipping, no price/CTA signal.
  - Page rhythm is uniform: same-size cards, same alignment — no editorial tension.
  - Header/hero read "template", not "gallery".

Lesson recorded for the skill: a redesign that only swaps tokens will read as "the same page".
A redesign must change LAYOUT, CARD ANATOMY and COMPOSITION, not just colors.

## 2. Design vision

One sentence: the site should feel like walking into a small design gallery — the products are
the art, the UI is the wall.

Principles:
1. **Image-first, chrome-last.** Every screen leads with photography. Boxes, borders and shadows
   are reduced to the minimum; the image IS the card.
2. **Editorial typography.** Oversized display type (Vazirmatn 800/900 at large clamp sizes),
   big line-height contrast, tiny mono-feel labels, index numbers (۰۱، ۰۲ …) — tension between
   huge and small.
3. **Asymmetry with purpose.** Varied tile sizes (a featured piece spans 2 cells), staggered
   vertical offsets, deliberate whitespace — not a uniform 3-col grid.
4. **Motion as material.** Scroll-driven reveals, image parallax-lite, hover states that
   uncover information (name/price slide over image) instead of underlining text below.
5. Everything stays RTL, Vazirmatn, MUI-based, no rewrite of routing/admin/backend.

## 3. Direction options

**[D5-A] "Gallery White" (recommended)** — evolve the warm studio into a true gallery:
borderless image cards (text overlaid on image bottom with a soft gradient scrim, revealed on
hover), asymmetric grid with featured tiles, oversized editorial hero with one hero product
photo composition, index-numbered catalog feel, generous whitespace, existing warm palette.
Risk: lowest — same palette/DOM shape, new anatomy.

**[D5-B] "Dark Gallery"** — dark-first (#141210), spotlight-style product photography, subtle
film-grain, orange accent glows. Very striking for 3D prints, but needs uniformly good photos
(dark mode punishes mediocre images — some current product shots are beige-background casuals).

**[D5-C] "Brutalist Catalog"** — visible grid lines, hard edges, mono labels, big numerals.
Distinctive, but risks feeling cold/technical for a shop whose customers buy decoration.

Recommendation: D5-A. It fixes "looks the same" (layout + anatomy change completely) without
betting the shop on photo quality we don't control yet. D5-B can be a later theme toggle if the
photography improves.

## 4. Card anatomy v2 (replaces ProductCard)

- No card surface: image block (aspect 4/5 for portrait pieces, 1/1 for engineering), rounded
  18px, full-bleed image.
- On the image, bottom gradient scrim; product name + category label overlaid (RTL-correct,
  with real inset padding `p: 2.5` — the px:0 bug dies here).
- Hover: image scales 1.06 slowly; a "مشاهده محصول ←" chip slides up from the bottom edge;
  category label takes the accent color.
- Featured tiles (first 2 art products): span 2 columns / taller, name at larger size.
- Grid: 12-col CSS grid (not MUI Grid), tiles of varied spans, `align-items: end` offsets for
  a staggered rhythm on desktop; clean 2-col stack on mobile.
- Description removed from the card (it lives on the detail page) — cards become quieter,
  images louder.

## 5. Page-level changes

- **Home hero**: split composition — oversized two-line display headline on the start side, a
  large hero product photo (rounded, slightly rotated? no — keep clean: rounded + soft shadow)
  on the end side, overlapping the headline block slightly. CTA "مشاهده محصولات". The 3D
  InteractivePrinter moves to a secondary band ("custom printing" teaser) instead of the hero.
- **Products page**: editorial header (huge title + count), asymmetric grid per §4, category
  filter as pill chips above the grid.
- **Detail page**: full-bleed gallery (large image, thumbnails as dots/thumbs strip), sticky
  order info column, huge product name.
- **Order page**: simplified single-column form, gallery-consistent styling.
- **Header**: keep glass blur, add full-width menu overlay with large nav type (hamburger opens
  an editorial menu, not a dropdown).
- Global: scroll-reveal on sections, `prefers-reduced-motion` respected, dark-mode variant kept
  from v1 tokens (adjusted to new surfaces).

## 6. Tasks (each = one AI session; numbering continues from T-series → R-series)

- **R1** — Grid + tokens v2: replace MUI Grid usage in Products/Home with the 12-col grid,
  define clamp() display type scale, new surface tokens. Done-when: grid renders asymmetric on
  desktop, no horizontal overflow at 360/768/1280 widths. **✅ DONE 2026-12-04** (EditorialGrid,
  --tone-1/2/3 + --display-* tokens, BackgroundTone §9 crossfade; verified eslint+build clean,
  no overflow at 360/768/1280, grid asymmetry + tone crossfade + reduced-motion in real browser).
- **R2** — ProductCard v2 anatomy (§4) incl. RTL padding fix. Done-when: screenshot shows ≥24px
  text inset in RTL; hover chip animation works; featured tile spans 2 cols.
  **✅ DONE 2026-12-04** (image-is-card anatomy, always-on scrim, RTL inset 24px verified,
  hover choreography verified in browser: chip rises/fades above label, img zoom 1.06,
  accent label tint, layered shadow; chip placed as first row of info block after a live
  collision test caught chip/name overlap; scrim strengthened 0.55→0.7 for light photos).
- **R3** — Home hero split composition + secondary printer band. Done-when: hero shows product
  imagery above the fold on mobile and desktop. **✅ DONE 2026-12-04** (new Hero.jsx: span-7
  display headline + span-4 portrait product stage, meta card overlapping the stage corner via
  `insetInlineEnd` as a sibling of the clipped image box so the overhang isn't cut; tile lifted
  `mt: -64px` — string required, numeric sx values get ×8 spacing; InteractivePrinter moved to
  a secondary "فرآیند کار" band (span-5 text + span-6 canvas). Verified eslint+build clean;
  desktop 1280 + mobile 360 screenshots: headline unclipped, imagery above the fold on both,
  no horizontal overflow, buttons OK; canvas live in the new band. Local images absent
  (live-server-only) — visuals verified with injected placeholder; hero src points at real
  product path).
- **R4** — Products page editorial header + filters as chips. Done-when: filter switching
  animates tiles without layout jump. **✅ DONE 2026-12-04** (new CategoryChips.jsx pill chips
  replace MUI Tabs — selected = filled ink, unselected = ghost outline, focus-visible accent
  ring; editorial header: eyebrow "کاتالوگ" + `--display-xl` title + Persian-numeral count
  ("۲ محصول") beside the description (shared src/lib/persianNumerals.js, ProductCard now uses
  it too); grid keyed by category so the fade-up stagger replays on filter switch — verified
  live: ?category=art URL, count ۲→۱, chip pressed state, animation caught mid-replay;
  desktop 1280 + mobile 360 screenshots clean, no overflow. CategoryTabs.jsx deleted).
- **R5** — Detail page full-bleed gallery + sticky order column. Done-when: gallery keyboard +
  swipe navigable; sticky column doesn't overlap footer. **✅ DONE 2026-12-04** (12-col grid:
  stage span-8 bleeding to viewport start edge, sticky span-4 info column (top 96px) — eyebrow
  + `--display-lg` name replaced Chip/h3 anatomy; stage: focusable group, RTL-mapped arrow keys
  (ArrowRight=prev), touch swipe (48px threshold), Persian counter pill "۰۱ / ۰۴", quiet
  translucent arrows, ghost thumbs w/ ink selection border (chips language); verified live:
  keyboard ۰۱↔۰۲, synthetic swipe both directions, arrow buttons, thumb selection border,
  info column vs footer 160px gap @1280, desktop+360 screenshots clean, no overflow.
  CTA stays theme ink (primary.main = t.ink — pre-existing theme, consistent w/ header).
- **R6** — Order page + header menu overlay polish. ✅ DONE 2026-12-04. Done-when: menu overlay accessible
  (Esc closes, focus trapped), form usable at 360px. Evidence: Order.jsx rewritten as single-column
  editorial page (borderless contact rows + dividers, ?product=ID mailto prefill w/ product name);
  Header.jsx MUI dropdown replaced by full-width overlay (large nav type, index numerals ۰۱–۰۳,
  scroll lock, Esc→close+refocus hamburger, Tab trap verified both directions). Key fix: overlay
  must render OUTSIDE the AppBar — its backdrop-filter creates a fixed-position containing block
  and collapsed the overlay to 72px. Verified live @1280 + @360: eslint clean, build exit 0,
  vision PASS ×4, no overflow, CTA 320px ≥44px touch target at 360.
- **R7** — Deploy + live visual QA against chop3d.ir with screenshots at 3 breakpoints; compare
  against this doc's principles. Done-when: Hossein approves the result.
  **✅ DONE 2026-12-04** (commit c5e5cd6 pushed; dist/ uploaded by Hossein. Verified live:
  .htaccess probes — /api/nonexistent.php 404, /api/data/ + config.php 403, endpoints 401 JSON,
  products.json 200 with real catalog; screenshots 360/768/1280 full-page on Home/Products/
  Detail/Order: no overflow, no broken images, scrims legible, category cards stacked @360 /
  side-by-side @768, printer renders. Await Hossein's final approval.)

Estimate: ~4–6 sessions. R1 → R2/R3 can partially parallelize; R7 last.

## 7. Risks

- Photo quality varies (beige-background casuals) — D5-A degrades gracefully; D5-B wouldn't.
- Editorial oversized Persian type: line breaks must be checked for each real product name
  (long Persian compounds wrap badly) — part of R2/R4 QA.
- Scope: this touches every public page; admin/backend untouched (no risk to T1–T7 work).

## 8. Decision — CONFIRMED by user (2026-12-04, revised same day)

- **[D5] Direction: A — "Gallery White"** (borderless image-first cards, text overlaid on image
  with gradient scrim, asymmetric grid, oversized editorial type, existing warm palette).
  First confirmed as B "Dark Gallery", then revised to A — A is FINAL. B/C rejected.
  Adaptations for A:
  - Light-first; the v1 dark tokens remain as an automatic `prefers-color-scheme` variant,
    adapted to the new surfaces — but ALL design decisions are made in light mode first.
  - Image presentation rules: images on a unified light stage — consistent 1/1 or 4/5 aspect
    crop, soft layered shadow on hover only, no filters/normalization needed (beige-background
    photos look natural on the warm paper palette — a key reason A was chosen).
  - Gradient scrim on card images: dark fade from transparent → rgba(20,17,12,0.55) at the
    bottom, so overlaid white text stays legible on any photo. Applied always (not hover-only)
    on cards carrying text; hover adds the "مشاهده محصول ←" chip.
  - Editorial type scale: clamp()-based display sizes (Vazirmatn 800/900), index numerals
    (۰۱، ۰۲ …) as quiet labels — tension between huge and tiny.
  - R7 QA adds: legibility of overlaid text on the lightest product photos, and the
    photo-quality audit is optional (recommendations only, not blocking).

## 9. Global surface: background color transition (user-approved 2026-12-04)

Ambient scroll-linked background shift — the page drifts between 2–3 tone stops within the
warm palette family as the user scrolls (e.g. hero slightly deeper: #f7f5f2 → #f2efe9 →
#efe9e2). Users should FEEL depth, not SEE a transition.

Rules (folded into R1):
- Fixed-position background layers that crossfade on scroll; 2–3 stops max, same palette family.
- Never per-card gradients, never visible animated/cycling gradients.
- Dark-mode variant gets the same treatment in its own family.
- Implementation preference: pure CSS layers + IntersectionObserver class toggles (no scroll
  handlers in JS rAF loops); zero layout shift.
- Disabled under `prefers-reduced-motion` (scroll-linked color change counts as motion).
- Done-when (added to R1): no visible banding or tone jump at any scroll position, no layout
  shift, no scroll jank on mobile; crossfade is smooth on 360/768/1280 widths.
