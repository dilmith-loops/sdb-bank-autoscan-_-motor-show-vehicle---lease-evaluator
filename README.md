# Sampath Bank AutoScan

Motor Show vehicle valuation and lease evaluator. Visitors photograph a car; Gemini
identifies it, inspects its condition and estimates its Sri Lankan market value, and
the app calculates an indicative Sampath Bank lease.

- **Backend:** Laravel 12 (PHP 8.2+). The only server logic is a JSON API that sends
  the photo to Google Gemini. No database, sessions or logins.
- **Frontend:** React 19 + Tailwind CSS 4, built with Vite into `public/build`.

## Project layout

| Path | What it is |
| --- | --- |
| `app/Services/GeminiVehicleInspector.php` | Gemini prompt, model fallback and timeouts |
| `app/Http/Controllers/Api/` | `POST /api/scan-vehicle`, `GET /api/health` |
| `routes/web.php`, `routes/api.php` | Page and API routes |
| `resources/views/app.blade.php` | HTML shell that mounts the React app |
| `resources/js/` | React app (`main.tsx` entry, `App.tsx`, `components/`, `utils/`, `data/`) |
| `resources/css/app.css` | Design system (Tailwind + custom tokens) |
| `public/` | Logos, icons, manifest and the compiled `build/` assets |
| `.htaccess` (root) | Routes every request into `public/` when hosted in a sub-folder |

## Run locally

Requires PHP 8.2+, Composer and Node.js 20+.

```bash
composer install
npm install
cp .env.example .env      # then set GEMINI_API_KEY and APP_URL=http://localhost:8000
php artisan key:generate
npm run dev               # Vite dev server (hot reload)
php artisan serve         # http://localhost:8000
```

Run the tests with `php artisan test`, and type-check the React code with `npm run typecheck`.

## Deploy to cPanel (uat.loopsintegrated.co/sampath)

The server only needs PHP 8.2+; Node.js is **not** required.

1. Build locally: `npm run build` and `composer install --no-dev --optimize-autoloader`.
2. Upload the project (including `vendor/` and `public/build/`, excluding `node_modules/`
   and `.env`) into `uat.loopsintegrated.co/sampath` and extract it.
3. Create `.env` in that folder from `.env.example` and set `GEMINI_API_KEY`.
4. In **MultiPHP Manager**, make sure the domain uses PHP 8.2 or newer.

The root `.htaccess` sends all traffic into `public/`, and `public/index.php` detects the
`/sampath` prefix automatically, so the same build also works at a domain root.

Alternatively, cPanel **Git Version Control** can deploy with `.cpanel.yml`, which copies
the app and runs `composer install` on the server.
