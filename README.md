# 3D Print Catalog

A modern and minimal product catalog for 3D-printed products, built with React, Vite, and Material UI.

The website is designed to showcase 3D-printed products for artistic, decorative, and engineering applications.

## Live Website

[Visit Chop3D](https://chop3d.ir)

## Features

- Persian RTL user interface (Vazirmatn typeface, RTL-aware rendering)
- Light and dark themes, following the system `prefers-color-scheme`
- Responsive design for desktop and mobile
- Minimal and professional visual design
- Product categorization (artistic and engineering categories)
- Dedicated product detail pages with a multi-image gallery (slow crossfade transitions, preloaded images)
- Interactive 3D-printer hero on the home page (react-three-fiber)
- Product ordering through a contact/order page
- Admin panel with password authentication for managing products and uploading images
- Client-side routing with React Router
- JSON-based product data
- Static hosting support with a small PHP backend for the admin API

## Product Data

Product information is managed through a separate `products.json` file.

The React application fetches product data from this file, allowing products to be added or updated without modifying the React components.

### Example

```json
{
  "id": 1,
  "name": "Geometric Vase",
  "category": "art",
  "description": "A decorative geometric vase.",
  "fulldesc": "",
  "images": [
    "/images/products/geometric-vase/01.webp",
    "/images/products/geometric-vase/02.webp",
    "/images/products/geometric-vase/03.webp"
  ]
}
```

Each product can contain multiple images using the `images` array.

The first image is used as the main image in the product catalog, while all images are available in the product detail gallery.

The `fulldesc` field is used for the full product description displayed on the product details page. The shorter `description` field is used in product cards.

## Managing Products

There are two ways to manage the catalog:

### Admin Panel (recommended)

1. Visit `/admin` and log in with the admin password.
2. Add or edit products and upload images directly from the panel.

The backend (in `api/`) writes `products.json` atomically (temp file + rename under lock), keeps timestamped backups in `api/backups/`, and re-encodes uploaded images to WebP with server-generated filenames. All mutations require an authenticated session and a CSRF token.

### Manual Editing

1. Add the product images to the appropriate directory under `public/images/products/<slug>/`.
2. Add the product information to `public/products.json`.
3. Build and deploy the project.

### Example Directory Structure

```text
public/
├── products.json
└── images/
    └── products/
        └── geometric-vase/
            ├── 01.webp
            ├── 02.webp
            └── 03.webp
```

This approach keeps product content separate from the application logic.

## Tech Stack

- React 19
- Vite
- JavaScript
- Material UI
- React Router
- react-three-fiber / three.js (3D hero)
- PHP (admin backend)
- JSON

## Project Structure

```text
src/
├── components/
│   ├── Admin/       (admin panel UI)
│   ├── Category/
│   ├── Hero/        (home hero incl. 3D scene)
│   ├── Layout/      (header, footer, grid)
│   └── Product/
├── pages/
│   ├── Home.jsx
│   ├── Products.jsx
│   ├── ProductDetails.jsx
│   ├── Order.jsx
│   └── Admin.jsx
├── theme/
└── App.jsx

public/
├── products.json
├── images/
│   └── products/
└── .htaccess

api/
├── auth.php         (session login/logout, rate limiting)
├── products.php     (list / save / delete products)
├── upload.php       (WebP image uploads)
├── lib.php, config.php
├── setup-password-hash.php
└── README.md
```

## Getting Started

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

Vite proxies `/api/` requests to a local PHP server. To get the admin panel
fully working locally, start the backend first:

```bash
cd api
php -S 127.0.0.1:8099
```

Without it, `/admin` shows `502` responses from the auth endpoint — the
frontend is fine, the backend just isn't running. A `401` on
`/api/auth.php?action=session` after starting it is the expected
logged-out response, not an error.

Local development also needs `api/config.php` (gitignored) with a password
hash — generate one with `php api/setup-password-hash.php`. See
`api/README.md` for details.

### Create Production Build

```bash
npm run build
```

The production-ready files will be generated in the `dist` directory.

## Deployment

The project is designed to work as a static React application on a standard
Linux hosting environment (cPanel / LiteSpeed), with the `api/` directory
served as `/api/`.

After creating a production build, upload the contents of the `dist`
directory to the website's public directory, and upload the `api/` directory
alongside it.

Deployment notes:

- Upload `dist/.htaccess` — it allows React Router routes to work correctly
  when users directly access or reload nested pages, and excludes `/api/`
  requests from the SPA rewrite so they reach the PHP backend.
- Do NOT upload `dist/images/` — product image binaries are managed on the
  server (via admin uploads), not in the repository.
- Do NOT overwrite the server's `api/config.php` (it holds the live password
  hash) or `api/data/`.
- Before overwriting the server's root `.htaccess`, back it up — it may
  carry hosting-specific lines the repository copy lacks.
- Expect the uploaded `dist/products.json` to replace the live catalog data;
  the API keeps automatic backups in `api/backups/` if a rollback is needed.

### Admin API Setup (required once, after first deploy)

The admin backend requires a password hash in `api/config.php`, which is NOT
included in the repository. After uploading `api/` to the server, run the
setup script once from the cPanel terminal (or an SSH session):

```bash
php api/setup-password-hash.php
```

You will be prompted for the admin password (input hidden). The script stores
only a bcrypt hash in `api/config.php` — the plaintext password is never
written anywhere. The password must be at least 12 characters.

Re-run the script any time you want to change the admin password.

## Design Goals

The project focuses on:

- Simplicity
- Performance
- Maintainability
- Responsive design
- Clear product presentation
- Easy content management

Product content is intentionally separated from the React application so that the catalog can be updated without changing the application's UI or business logic.

## License

Copyright (c) 2026 Hossein Kiumarcy. All Rights Reserved.

This source code is available for viewing and evaluation purposes only.
Copying, modifying, redistributing, or using the code in personal,
commercial, or production projects is not permitted without prior
written permission.

See the [LICENSE](LICENSE) file for the full terms.
