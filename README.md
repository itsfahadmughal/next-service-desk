# Next Service Desk

An AI-assisted portfolio demonstration of a responsive full-stack ticket queue using Next.js App Router and TypeScript. All records and names are synthetic; no production, client, or employer data is included.

## Features
- Server-rendered initial ticket list, status metrics and searchable/filterable client interface.
- Accessible ticket details, validated status transitions, internal notes and timestamped audit history.
- Real Next.js REST handlers: `GET /api/tickets`, `PATCH /api/tickets/:id`. Invalid input returns 400/422, unknown ticket IDs return 404.
- Responsive layout, keyboard focus, feedback states and empty states.

## Run locally
Requires Node.js 22+.
```bash
npm install
npm run dev
# open http://localhost:3000
npm test
npm run build
npm start
```

## Architecture
`app/page.tsx` requests the ticket list server-side. The interactive client workspace submits JSON to route handlers, which use the same domain rules in `lib/tickets.ts` and an in-memory server store in `lib/store.ts`. Status changes and notes append audit records. Unit tests cover filtering, valid updates, validation and reopen behavior.

## Limitations
Demo data exists only in the current Node process. It may reset at restart or during serverless execution, and concurrent browser sessions share the same records. This intentionally omits authentication, tenant isolation, durable storage, external integrations and production-grade concurrency. A deployment for real users needs a database, access controls, concurrency controls and monitoring.

AI-assisted development; the demo is intended for code walkthroughs, learning and extension. Do not represent it as prior professional production work.

## Browser test
After building, run `npx playwright install chromium` and `npm run test:e2e`. The user-flow spec searches, opens a ticket, changes status, adds a note, checks server-backed refresh and resets an empty search. The CI workflow runs unit tests, production build and this browser test.

For a network-level smoke test after a production build, run `npm run test:smoke`. It launches a local server, checks the rendered homepage and eight synthetic tickets, updates a ticket via HTTP, verifies validation and checks that the update persists in the running process.
