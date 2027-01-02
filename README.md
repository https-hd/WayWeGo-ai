# WayWeGo

WayWeGo is a sustainable carpooling product concept for university students commuting across the UAE, with locations in all seven emirates.

The repository contains a local-first, mobile-friendly React + TypeScript interactive prototype focused on rider and driver journeys. It is a product prototype, not a production backend.

## Project documentation

See [Project overview](docs/project-overview.md) for the complete implementation inventory and the source-separated research, design, business-model, and publication notes. That document distinguishes code-verified behavior from document-stated claims and unresolved or conflicting information.

## Run

```bash
npm install
npm run dev -- --host 0.0.0.0
```

Open the Vite preview URL shown in the terminal.

## Download / install the app

[Download / install WayWeGo](https://https-hd.github.io/WayWeGo-ai/) — this is the deployed app link to share with students.

WayWeGo is an installable web app (PWA), not a separate APK. Open the link in Chrome or Edge and choose **Install app** from the browser menu, or use **hamburger menu → Install WayWeGo** in the app. On iPhone/iPad, use **Share → Add to Home Screen**. The in-app button uses the browser's native install prompt when available and shows these steps otherwise.

## Demo account

- Email: `jen@waywego.demo`
- Password: `demo1234`

The app opens with this account already loaded. You can log out and use **Explore the demo account**, or create a new local account.

## Implemented flows

- UAE-wide ride search with 15 pickup and destination locations across all seven emirates, including Abu Dhabi and Al Ain.
- Guided account creation: role selection, account details, comfort preferences, review, and confirmation
- Existing-account login with email/password; new accounts go straight home after **Registration Successful → OK**
- Driver registration with driving-licence and car-registration-card scan/upload, editable car details (including Emirate), and manual-entry fallback
- Profile, car details, and separate rider/driver preferences
- Ride search with route/date/time/seat matching and preference ranking
- Ride matches with seat/price/wallet review, explicit confirmation, **Request Sent** tracking, full-ride feedback, and cancellation
- Driver ride posting, request accept/decline, seat accounting, and ride cancellation
- Ride chat for drivers and accepted riders, with pending-rider and message validation
- Wallet top-up, saved payment methods, default payment method, charges, refunds, and activity
- Ride start, rider QR display, driver camera/manual QR verification, and completion
- Post-ride ratings and estimated CO₂/trip statistics
- Eco impact page with completed-carpool history, rider/driver CO₂ rewards, eco-credit activity, and optional eco-credit redemption on future ride payments
- Local persistence, demo reset, validation, empty states, and toast feedback
- Rider and driver ride details with Google Maps driving directions, plus interactive Leaflet/OpenStreetMap fallback maps with route fitting, pan/zoom, and origin/destination markers
- Installable app manifest, offline app shell, and an install action in the hamburger menu

## Notes

This is a product prototype, not a production backend. Data is stored in the browser's `localStorage`; passwords, payments, and ride chat are demo-only, and no real payment provider or real-time messaging service is connected. Ride maps use a Google Maps driving-route embed when available, with an interactive Leaflet/OpenStreetMap route map and a geographically positioned offline vector preview as fallbacks. The bottom navigation keeps Home, Ride, and Drive; Requests and account tools are in the hamburger menu. QR camera scanning requires browser camera permission, with a manual code fallback and a demo QR helper.

Driver document scanning is currently a demo flow: it supports camera/file upload and preview, plus a **Use demo scan** action that fills sample car details. It does not perform real OCR or government-document verification. Uploaded images are previewed locally and are not uploaded to a server.

Eco rewards are demo-only: estimated CO₂ saved is route distance × `0.12` kg/km, rounded to two decimals. Each rider and driver participant earns `1` eco credit per estimated kg saved when a ride is completed. One credit offsets `AED 1` of a future ride payment; riders can opt in during booking review. Eco credits are separate from the payment wallet, and cancelling an accepted ride restores any credits used. Demo accounts include sample eco balances and activity.

## GitHub Pages

The repository includes `.github/workflows/deploy.yml`, which runs `npm ci` and `npm run build`, then publishes `dist/` through GitHub Actions. Vite uses relative asset paths so the app works at the repository-level URL `/WayWeGo-ai/` as well as local previews.

After merging deployment changes to `main`, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** (rather than the legacy `/` source). The workflow can also be started manually with **Run workflow**.

## Checks

```bash
npm run typecheck
npm run build
```
