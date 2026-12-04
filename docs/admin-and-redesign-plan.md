# Plan: Admin Panel + Modern UI Redesign — 3d-print-catalog

Status: PROPOSED (2026-12-04, Elon) — decisions marked [D1–D4] below need user confirmation before build.
Repo state grounded on 2026-12-04: React 19 + Vite + MUI v9, RTL Persian (Vazirmatn), 2 sample
products in `public/products.json`, images at `/images/products/<slug>/*.webp`. Live at chop3d.ir,
hosted on cPanel static hosting. Note: `public/.htaccess` and the product images directory are NOT
in the repo — they exist only on the server (repo/sync gap to fix in this work).

---

## 1. Problem

Today, adding a product is a manual, error-prone ritual: upload images via the cPanel file manager
into the right directory by hand, then hand-edit `products.json` (easy to break the JSON, easy to
put an image path wrong, no preview until deployed). The README itself lists this as the known
"future content management" gap. Second problem: the UI is clean but static — it undersells
physical products that live on image quality, motion, and perceived craft.

## 2. Goals

1. One screen where Hossein can add/edit/delete products, upload images (drag & drop, multi-file),
   and have them land in `/images/products/<slug>/` with `products.json` updated atomically.
2. A visible step-change in polish: modern, smooth, "premium gallery" feel — without a rewrite.
3. Everything still runs on plain cPanel shared hosting (no Node process, no database, no vendor
   lock-in — consistent with lessons from the 3d-print-manager infra decision).

## 3. Non-goals (this round)

- No categories management UI (categories stay a small fixed set: art / engineering; a free-text
  category field is enough).
- No multi-user roles. One admin (Hossein).
- No draft/publish workflow or version history (a daily timestamped JSON backup covers recovery).
- No changes to the order/contact flow logic.

## 4. Architecture decision: how does an admin write files on cPanel?

The frontend is a static React build. Something server-side must write JSON + accept uploads.

**Recommended [D1]: PHP backend, plain cPanel.**
- cPanel ships PHP by default — zero new infrastructure, zero monthly cost, no Passenger/App
  Manager lottery. This is a different product from 3d-print-manager: static site, one admin
  user, no data model — PHP is the right-sized tool here (Docker Compose would be over-engineering).
- Shape: a small `api/` PHP app (~3–6 files, no framework):
  - `auth.php` — login endpoint. Single admin password, stored as a bcrypt hash in a config file
    OUTSIDE the web-servable tree (or in api/ with .htaccess deny). PHP session cookie for
    subsequent calls. Rate-limit login attempts (simple file-based counter) + generic error
    messages. CSRF token on all mutating requests.
  - `products.php` — GET list, POST create/update/delete product entries; reads/writes
    `public/products.json` with: lock (`flock`) → validate schema → write to temp file → atomic
    `rename` over the live file → keep a timestamped backup `backups/products-YYYYMMDD-HHMM.json`.
  - `upload.php` — accepts multipart image uploads, validates extension + MIME (finfo) + size
    (≤ 5 MB), converts/normalizes to webp if GD/Imagick available (fallback: accept jpg/png/webp
    as-is), stores at `images/products/<slug>/NN.webp`, returns the path. Slug comes from the
    product; ASCII-transliterated. Never trusts the client filename or path.
  - `.htaccess` in `api/` — deny direct access to raw config/backups; deny PHP execution in the
    uploads directory (critical: never let someone upload `foo.php` into an image folder).
- Admin UI: a new React route `/admin` in the SAME app (same build, lazy-loaded) so it shares the
  theme and needs no second deployment pipeline. It's not linked from the public nav.

**Rejected alternatives:**
- Node/Flask app via cPanel Application Manager (Passenger): works, but adds a process to babysit
  on hosting that restarts unpredictably; for one admin and one JSON file it's complexity without payoff.
- Keep editing via cPanel file manager: that's the status quo problem.
- Firebase/Supabase for storage: vendor dependency + Iran-market access concerns for chop3d.ir visitors.

## 5. Admin UX (the screen)

Single page, RTL, Vazirmatn, same design language as the site:
- Left (in RTL: start side) — product list with thumbnail, name, category, drag order.
- Main pane — edit form: name, category (select), short description, full description (plain
  textarea, not a rich editor), images (drag-drop zone, multi-upload with progress, reorder by
  drag, delete, first image = cover preview).
- Slug auto-generated from name; editable; warn on duplicates.
- "Save" = one action: uploads pending images → updates JSON → shows success with backup path.
- Sessions expire after ~2h idle; "logout" button; wrong-path guessing shows 404-ish public page.

## 6. UI Redesign direction [D2]

Keep React + MUI + RTL + Vazirmatn; this is a restyle + motion pass, not a rewrite. Moves:
1. **Design tokens**: shift from flat neutral (#171717/#fafafa) to a warmer studio palette —
   off-white paper `#f7f5f2`, ink `#141414`, keep the orange `#e85d04` as the single accent, add
   a subtle dark-mode variant (respects `prefers-color-scheme`).
2. **Depth & glass**: sticky header with backdrop-blur glass, cards with soft layered shadows +
   hover lift, larger radii (16→20), hairline borders instead of hard ones.
3. **Motion**: page-level fade/slide transitions, staggered grid entrance, image-gallery
   crossfade, hero 3D printer kept but re-lit (softer env, contact shadows) so it reads premium,
   `prefers-reduced-motion` respected everywhere.
4. **Product presentation**: bigger imagery — masonry-ish grid, hover zoom on cards, full-bleed
   product hero on detail pages, image aspect-ratio normalization via CSS (no re-encoding needed).
5. **Typography rhythm**: tighter hero tracking, clearer hierarchy between `description` (card)
   and `fulldesc` (detail), consistent RTL-friendly spacing.
6. **Order page**: cleaner multi-step feel (product → details → confirm) with the same tokens.

## 7. Task plan (each = one AI-coding session, dependency order)

- **T1** ✅ DONE (2026-12-04, commit 64f7dfc) — Repo hygiene: committed the reconstructed `public/.htaccess` + a `public/images/products/`
  placeholder + README correction. Add `api/` skeleton directory + deploy note. Done-when: fresh
  clone contains everything a deploy needs.
- **T2** ✅ DONE (2026-12-04, commit 0eb0eab) — PHP auth: `auth.php` (login/logout/session/CSRF/rate-limit), password-hash setup
  script, `.htaccess` hardening. Done-when: curl login succeeds with correct password, fails with
  wrong one, mutating calls rejected without session.
- **T3** ✅ DONE (2026-12-04, commit 7dd3685) — PHP products API: CRUD + atomic write + backup + schema validation. Done-when: curl
  script creates/updates/deletes a product and JSON stays valid; backup file appears.
- **T4** ✅ DONE (2026-12-04, commit 3be1392) — PHP uploads: validation, slug dirs, webp normalization, PHP-execution ban in image
  dirs. Done-when: uploading a `.php` disguised as an image is rejected; real images land at
  correct paths and render via public URL.
- **T5** ✅ DONE (2026-12-04) — `/admin` React route: login screen + product list + editor + drag-drop uploader wired
  to T2–T4 (lazy-loaded). Done-when: full flow works end-to-end on `vite preview` + local PHP.
- **T6** ✅ DONE (2026-12-04) — Theme tokens + dark mode + glass header (T6a), card/grid/hover treatment (T6b),
  hero re-light + motion pass (T6c), detail + order page polish (T6d). Done-when: visual pass on
  desktop + mobile, `prefers-reduced-motion` respected. VERIFIED: lint+build clean; live browser
  pass in light + dark (emulated `prefers-color-scheme`) at desktop + mobile widths on home /
  products / detail / order; keyframes + reduced-motion block in theme.js; gallery nav, stagger
  delays and `/admin` lazy route confirmed working. NOTE: product photos don't render locally —
  real images exist only on the server (runtime-uploaded via T4 API); no code defect.
- **T7** ✅ DONE (2026-12-04) — Deployed to cPanel (public_html): dist/ (T6 build) + api/
  minus config.php + data/. VERIFIED live: SPA routes 200 (/ and /products direct access);
  products.json + real product photos 200; PHP 8.4.28 executing (MultiPHP set to "inherit" —
  ea-php86 handler was broken at host level, returned 403 for all .php); auth/products endpoints
  return proper 401 JSON; all sensitive paths 403 (config.php, lib.php, setup-password-hash.php,
  both .htaccess files, api/data/); /api/ excluded from SPA rewrite. Root .htaccess on server =
  repo dist/.htaccess; old original kept as .htaccess.live-backup. Real admin round completed by
  user (login, product create, image upload, verify on live site, logout).

Estimate: ~5–7 working sessions; T1–T4 are sequential; T5 and T6 can proceed in parallel after
their prerequisites; T7 last. First showable milestone = end of T5 (admin usable locally).

## 8. Risks

- cPanel PHP version/config varies (file uploads, GD): verified during T7 deploy, fallbacks chosen
  in T4 (accept original formats if webp conversion unavailable).
- Session security on shared hosting: keep everything in `api/`, deny listing, no DB to leak.
- Single admin password = single point: strong password + rate-limit + HTTPS enforced via
  .htaccess redirect; can upgrade to OAuth later only if a second admin ever appears (unlikely).
- Images outside the repo: T1 closes the sync gap so the repo reflects production structure.

## 9. Decisions — CONFIRMED by user (2026-12-04)

- **[D1] Backend**: PHP on cPanel — CONFIRMED.
- **[D2] UI direction**: warm studio palette + subtle dark mode — CONFIRMED (redesign deferred).
- **[D3] Auth**: single strong password + session + rate limit, no TOTP — CONFIRMED.
- **[D4] Scope**: ADMIN FIRST (T1–T5, then T7 deploy). UI redesign (T6a–T6d) is a SECOND PASS,
  started only after the admin is live at chop3d.ir.
