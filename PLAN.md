# Build plan

A small admin dashboard for a service request platform (assessment FE-ASMT-001). Operations staff can monitor requests, see provider locations, and cancel pending requests.

## Phases

Each phase ends with typecheck, lint and tests passing before it is pushed.

### Phase 1: Foundation

- Next.js, TypeScript (strict), Tailwind CSS, ESLint and Vitest setup
- Zod schemas and types shared by the API and the client
- Fixed seed data and the in-memory store
- Sessions, login, current user and logout
- Request list, request details, cancel and provider routes
- Security headers and CSP
- API tests

### Phase 2: Dashboard

- Sign-in page and protected pages
- Top bar with user, role and sign out
- Four status counts that also work as filters
- Requests table with search, sort and pagination kept in the URL
- Tests for list error and retry, and for expired sessions

### Phase 3: Request details

- Details page with coordinates, provider, status and timestamps
- Cancel dialog for admins, with error, retry and 409 handling
- Read-only note for viewers

### Phase 4: Live operations

- Deterministic simulator and Server-Sent Events stream
- Client sync rules for duplicate, older and missed events, with tests
- Connection state and stale provider state
- Map and provider list

### Phase 5: Polish

- Keyboard use, contrast, focus and screen reader checks
- Layout checks with screenshots at 1440px, 768px and 375px

### Phase 6: Finish

- Playwright tests for the admin and viewer flows
- README and `.env.example`
- Clean-clone check and a line-by-line check against the brief

## Data model

- **Request:** `id, customer, providerId, providerName, status, pickup, destination, createdAt, updatedAt, version`
- **Provider:** `id, name, status, location, lastLocationAt, version`

`version` goes up on every change.

## Live events

```ts
{
  eventId: string;
  type: "request.updated" | "provider.updated";
  entityId: string;
  version: number;
  timestamp: string;
  changes: object; // every field that can change for that entity
}
```

1. The simulator or an admin cancel changes the store, and the version goes up.
2. The store publishes an event, and the stream sends it to each signed-in browser.
3. The client ignores an event ID it has already seen, and any version that is not newer than the one it has.
4. Accepted events update the query cache. Status changes also refetch the list and counts after a short debounce.
5. API responses go through the same version check, so a slow response cannot overwrite newer live data.
6. Each time the stream opens, the client refetches requests, the open request and providers.

`changes` holds every changeable field, so skipping an older event never loses data.

## Sessions and roles

- The cookie holds only a random ID. The user, role and expiry stay on the server.
- Sessions expire a fixed time after login (30 minutes by default).
- Every API route except login checks the session. Cancel also checks the role.
- Every POST route checks the `Origin` header.

## Assumptions

- Locations are in Dubai. All names are synthetic.
- Seed data is the same on every start. Its times are set relative to server start, so providers do not look stale immediately.
- Provider statuses are Available and On job. Stale is shown separately.
- The simulator always leaves some requests Pending and never creates new ones.
- The store is in memory, so it resets on restart and needs a single Node process.
