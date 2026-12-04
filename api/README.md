# Admin API (PHP) — skeleton

This directory will host the small plain-PHP backend for the admin panel
(see docs/admin-and-redesign-plan.md, decision [D1]). It runs on the same
cPanel shared hosting as the static site — no Node process, no database.

Planned files (T2–T4):

- `auth.php`    — login/logout, PHP session, CSRF token, file-based rate limit.
                  Single admin password as a bcrypt hash in a config file
                  outside the web-servable tree.
- `products.php` — GET list / POST create-update-delete on `public/products.json`.
                  flock lock -> schema validation -> temp-file write -> atomic
                  rename -> timestamped backup in `backups/products-*.json`.
- `upload.php`  — multipart image uploads: extension + finfo MIME + <=5 MB size
                  checks, webp normalization when GD/Imagick is available,
                  storage at `images/products/<slug>/NN.webp`. Never trusts the
                  client filename.
- `.htaccess`   — deny direct access to config/backups; deny PHP execution in
                  image directories.

Deployment note: the contents of `dist/` (which already includes `public/`,
so the SPA `.htaccess` and `images/` ship with the build) are uploaded to the
site's public directory, and this `api/` directory is uploaded alongside them.
URLs under `/api/` are excluded from the SPA rewrite rule in `public/.htaccess`.
