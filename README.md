# service-ops-dashboard

A small admin dashboard for a service request platform. Operations staff can monitor requests, watch provider locations live, and cancel pending requests. Built for assessment FE-ASMT-001. All data is synthetic.

## Setup

You need Node.js 22.22.2 or newer (22, 24.15+ or 26+) and npm. There is no database and no API key.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Map tiles need an internet connection; everything else works without one.

To run the production build instead:

```bash
npm run build
npm start
```

Or with Docker, without installing Node.js:

```bash
docker build -t service-ops-dashboard .
docker run --rm -p 3000:3000 service-ops-dashboard
```

### Test accounts

They are also shown on the sign-in page. They are public demo logins and protect nothing real.

| Role             | Email              | Password    | Can do                                    |
| ---------------- | ------------------ | ----------- | ----------------------------------------- |
| Operations Admin | admin@example.com  | admin-demo  | View everything and cancel Pending requests |
| Read-only Viewer | viewer@example.com | viewer-demo | View everything                           |

### Environment variables

All are optional. To change one, copy `.env.example` to `.env.local` and edit it.

| Variable              | Default        | Purpose                                                                 |
| --------------------- | -------------- | ----------------------------------------------------------------------- |
| `SESSION_TTL_MINUTES` | `30`           | How long a sign-in lasts (1 to 1440)                                    |
| `APP_ORIGIN`          | request's Host | Public address for the Origin check. Set it when running behind a proxy |
| `SIMULATOR`           | on             | `off` stops the live updates                                            |

`PORT` (default `3000`) is read before the `.env` files, so set it in the shell.

### Scripts

| Command             | What it does                                                |
| ------------------- | ----------------------------------------------------------- |
| `npm run dev`       | Development server                                          |
| `npm run build`     | Production build                                            |
| `npm start`         | Runs the production build                                   |
| `npm run typecheck` | TypeScript in strict mode                                   |
| `npm run lint`      | ESLint, with no warnings allowed                            |
| `npm test`          | Unit and integration tests (Vitest, React Testing Library)  |
| `npm run test:e2e`  | Browser tests (Playwright)                                  |

## Tests

```bash
npm test
```

Most screen tests send their requests to the real route handlers, so they cover the UI and the API together.

The browser tests need Playwright's browser once:

```bash
npx playwright install chromium
npm run test:e2e
```

They build the app and start their own server on port 3187, with the simulator off and fresh data. They cover an admin finding and cancelling a request, a viewer being refused, the CSV download, live updates over both kinds of connection, the sidebar, and an accessibility scan of the main screens at four widths.

GitHub Actions runs all of these on every push to `main` and on pull requests. It also builds the Docker image, starts it and signs in ([`ci.yml`](.github/workflows/ci.yml)).

## What to look at

- **Dashboard:** the four counts are also filters. Filters, sort and page are kept in the URL.
- **Request details:** sign in as admin and open a Pending request to cancel it.
- **Export CSV:** downloads every request that matches the current filters, not only the visible page.
- **Live operations:** one provider, Yusuf Aydin, stops reporting on purpose. After 30 seconds it is marked Stale. Zoom out to see providers join into a group, and click the group to zoom back in.
- **Reports:** waiting and completion times, requests created in the last 24 hours, the longest-waiting requests, and the jobs of each provider. It updates live.
- **Live changes:** a request changes status about every 15 seconds. This stops after about 7 minutes, when only the last 6 Pending requests are left. Restart the server to begin again.

## Folders

```
src/
  app/          pages and API routes (route handlers under api/)
  features/     auth, requests, live and reports: components, queries and their tests
  components/   shared UI, with the shadcn/ui base components in ui/
  shared/       Zod schemas and types used by both the API and the client
  server/       store, seed, simulator, sessions, access checks (never sent to the browser)
  lib/          API client, query client and small helpers
  test/         test helpers
  proxy.ts      Content Security Policy, new for each page view
e2e/            Playwright tests
server.mjs      starts Next.js and accepts the WebSocket connections
```

## Architecture

```
simulator ──┐
            ├─> store ──> WebSocket or SSE ──────> live rules ──┐
admin cancel┘     └─────> /api/requests, /api/providers ────────┴─> TanStack Query cache ──> screens
```

- **One store.** The API reads it, and both the simulator and an admin cancel change it through the same two methods. Each change raises the item's `version` and publishes one event, so the API and the events always agree. The store lives on `globalThis`, so a hot reload does not reset it.
- **Shared schemas.** The same Zod schemas check input in the API and responses in the browser.
- **The API does the list work.** It filters, sorts and paginates. TanStack Table only draws the rows and turns header clicks into a new URL.
- **The URL holds the list state,** so refresh, Back and shared links work.
- **WebSocket first, Server-Sent Events as the fallback.** Both send the same events from the same code ([`live-feed.ts`](src/server/live-feed.ts)). SSE alone would be enough, because updates only go from server to browser. The WebSocket is used first because open tabs then don't use up the browser's limit of about 6 HTTP/1.1 connections to one site. Some proxies block WebSockets, so if one can't open, the browser changes to SSE.
- **A small custom server.** Next.js route handlers can't accept a WebSocket, so [`server.mjs`](server.mjs) runs Next.js and takes over that one address.
- **Charts and map groups are our own code.** The chart is plain HTML that works with a mouse and with the arrow keys, and screen readers get every number as text. Grouping 6 providers takes about 20 lines ([`group-nearby.ts`](src/features/live/group-nearby.ts)), so a library was not worth it.

Main libraries: Next.js, React, TanStack Query and Table, Zod, Tailwind CSS, shadcn/ui components on Radix, Lucide icons (the icon set shadcn/ui uses), Leaflet with react-leaflet, ws for the WebSocket server, and IBM Plex Sans as a bundled font.

## How sync works

An event looks like this:

```json
{
  "eventId": "evt_000123",
  "type": "request.updated",
  "entityId": "REQ-1044",
  "version": 3,
  "timestamp": "2026-01-15T12:00:00.000Z",
  "changes": {
    "status": "completed",
    "providerId": "PRV-04",
    "providerName": "Nadia Rahman",
    "updatedAt": "2026-01-15T12:00:00.000Z"
  }
}
```

The rules are in [`live-state.ts`](src/features/live/live-state.ts), as two small pure functions.

- **Duplicates:** an event ID that was already seen is ignored. The last 200 IDs are kept.
- **Order:** an event is ignored if its version is not newer than the latest one for that item. `changes` always holds every field that can change, so skipping an older event loses nothing.
- **Slow API responses:** every response goes through the same version check before it is cached, so it cannot undo a newer live change.
- **Lists and counts:** a status change updates the row at once. Half a second after the last change, the list and counts are fetched again, because only the API knows what matches the filters.
- **Reconnect:** when the connection drops, the client asks `/api/auth/me` why, because neither a WebSocket nor `EventSource` shows a 401. If the session ended it goes to sign-in. Otherwise it retries after 1, 2, 4, up to 15 seconds. Each time the connection opens, it fetches requests, the open request and providers again to catch up.
- **Stale:** a provider is stale when its last location is older than 30 seconds. A timer checks this every 5 seconds, even when no events arrive.

The simulator sends a duplicate and an older event at fixed intervals, so these rules are always being used.

## Security decisions

- **Sessions:** the cookie holds only a random 256-bit ID. The user, role and expiry stay on the server, so signing out ends the session at once. The cookie is `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` in production.
- **Access checks:** every API route except login checks the session, and cancel also checks the role. Hiding the button is only for clarity. Pages check the session on the server too.
- **CSRF:** every POST route compares the `Origin` header with the app's own address, on top of `SameSite=Lax`. The WebSocket does the same check, because browsers let any site open one.
- **CSV export:** text that a spreadsheet would run as a formula gets an apostrophe in front.
- **Input:** Zod checks every query, param and body. Sort fields are a fixed list and `pageSize` is at most 50.
- **Errors:** always `{ "error": { "code", "message" } }`. A wrong email and a wrong password give the same answer.
- **Browser:** the CSP allows scripts only with a nonce that is new for each page view, and images only from this app and OpenStreetMap. Inline styles are allowed, because Leaflet and Radix position elements with them.
- **Expired sessions:** cached data is cleared, and the return address after sign-in must be a path inside this app.
- A second cookie only remembers if the sidebar is pinned.
- Nothing is kept in `localStorage`, and no secret reaches the browser code.

### What production would do differently

- **Session cookies:** use the `__Host-` name prefix, HTTPS only, and a shared session store such as Redis, so that several servers can work together. Create a new session ID at sign-in (done here already), add an idle timeout, and let admins end other sessions.
- **Sign-in:** use the company's identity provider, or salted password hashes (Argon2) with rate limiting and multi-factor sign-in for admins. Here the demo passwords are plain text and there is no rate limit.
- **CSRF protection:** keep `SameSite` and the Origin check with a fixed `APP_ORIGIN`, and add a CSRF token if other sites or subdomains have to call the API.
- **Backend authorization:** the backend that owns the data must check permissions itself on every call, with deny as the default, and not trust the web app. It should also limit which records a user may see and write an audit log of who cancelled what. The Pending check and the update should be one atomic database operation.

## Assumptions

- Providers have two statuses, Available and On job. Stale is shown separately, because the brief does not define provider statuses.
- Locations are in Dubai.
- Seed data is the same on every start. Its times are relative to the server start, so nothing looks stale right away.
- A session ends a fixed time after sign-in. Activity does not extend it.
- The simulator does not create new requests, and it never cancels one.

## Known limits

- The store and sessions are in memory. A restart resets everything, and the app needs a single Node process.
- When WebSockets are blocked, each open tab holds one SSE stream. Over HTTP/1.1 a browser allows about 6 connections to one site, so more tabs than that will wait. HTTP/2 removes this limit.
- The production build sets a `Secure` cookie. Chrome and Firefox accept it on `http://localhost`, but Safari may not. Use `npm run dev` there.
- OpenStreetMap's public tiles are fine for a demo. A real product needs its own tile provider.
- Browser tests run in Chromium only, and no real screen reader was used.

## Optional extras

All six are included: WebSocket, marker clustering, charts, CSV export, Docker and CI checks.

## AI tools

I used Claude Code (Anthropic) for this project. It was used to plan the work, write the code and tests, run the checks, review the screens in a browser, and draft this README. I approved the plan and started each phase.

> **To complete before submitting (Syed Ahmad):** describe in your own words what you reviewed, tested and changed yourself.
