# SC-1: Write unit tests

## Summary

Expand tests across backend and frontend

## What changed

Expanded the existing Vitest tests for schemas, room storage and the frontend API client; added HTTP route, React state and screen-flow tests. No application behavior was changed.

## Decisions

The clarified scope is all parts of the current scaffold, rather than unimplemented gameplay or a numerical coverage target. Tests describe current behavior, including placeholders, not the future scenarios in the README. HTTP tests use a real ephemeral server; React tests use the existing jsdom setup and stub network requests. The requested existing change note was not present in the supplied checkout, so this file was created; the existing seed tests were retained and extended.

## How each criterion is met

- Backend room behavior: `joins a room without affecting another room`, `uses a default name and isolates stored rooms from returned objects`, and `returns independent seed data and snapshots` cover storage, isolation and seed data.
- Backend validation and API: `accepts optional names and rejects non-string names`, `validates the optional viewer ID`, `creates, joins and fetches a room with case-insensitive codes`, `returns validation and missing-resource errors`, and `serves health and service metadata` exercise schemas, routes and error responses.
- Frontend requests: `encodes join codes and sends the player name`, `propagates server errors and falls back when the error body is invalid`, and `encodes viewer IDs and omits the query for anonymous fetches` cover the client alongside the existing request tests.
- Frontend state and screens: `creates a session and refreshes its snapshot`, `tracks loading and errors and clears the error on retry`, `does not fetch when there is no room`, `creates a room, displays a refresh error, and opens the game placeholder`, `redirects a direct lobby visit without a session to the start page`, and `shows join errors and can retry with an uppercase room code` cover state, navigation, forms and placeholder components.

## How to verify

Run `npm test` and `npm run build` in each of `backend/` and `frontend/` after installing dependencies. Builds include TypeScript checks. There is no application lint script or lint configuration in either package.

## Tests

- Baseline: backend 4 tests passed; frontend 2 tests passed. An initial `npm test` at the repository root failed because there is no root package.json; reran in the correct directories.
- After additions: backend 12 tests passed and build passed. Frontend 10 tests passed; build failed on a test-only Response cast. Corrected the cast and added a redirect test.
- Final frontend run: 11 tests passed and build passed. React Router emitted its existing v7 future-flag warnings. No tests were skipped. These tests document existing behavior, so no production change or red/green behavior cycle was required.
- Browser runtime verification was unavailable; jsdom tests do not verify actual browser rendering or multiplayer behavior.

## Docs updated

README now documents test commands and their scope. This change note records the results. No API contract or agent instructions changed.

## Open questions

- The existing frontend default API URL ends in `/bug`, unlike the backend URL in the README; this pre-existing issue is outside this test-only ticket. Set `VITE_API_URL` to the backend URL when testing the app manually.
- No numeric coverage target was supplied.
