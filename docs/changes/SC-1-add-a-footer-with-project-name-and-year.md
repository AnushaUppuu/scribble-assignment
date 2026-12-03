## Summary

Add a Scribble footer with the current year

## What changed

Added a styled, semantic footer to the shared application shell.

## Decisions

Use the existing Scribble branding and the browser's local current year at render time. The shared shell keeps the footer on every route.

## How each criterion is met

- Footer displays the project name and year: `application screens > shows the project name and current year in the footer across navigation` checks a fixed year on the start, create, lobby, and game screens.

## How to verify

Start the frontend with `cd frontend && npm run dev` and check the footer on the start screen and after navigating through the room flow. Run `npm test` and `npm run build` in both `frontend/` and `backend/`.

## Tests

- Added the application-screen test named above. The focused run failed before implementation because the footer was absent, then passed (4 tests).
- Frontend suite: 12 passed. Backend suite: 12 passed.
- Both builds passed, including their TypeScript checks. Neither package defines a lint script or lint configuration.
- An initial focused test command from the repository root failed because there is no root `package.json`; rerunning from `frontend/` produced the red/green results above.
- React Router emitted its existing v7 future-flag warnings during frontend tests. Browser-based visual verification was unavailable in this environment.

## Docs updated

Updated the current implementation list in `README.md`.

## Open questions

None.
