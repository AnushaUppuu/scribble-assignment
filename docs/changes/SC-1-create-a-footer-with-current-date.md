# SC-1

## Summary
Add footer showing the current date

## What changed
- `frontend/src/components/AppShell.tsx`: added a `<footer>` with a `<time>` element showing today's date.
- `frontend/src/styles/app.css`: `.app-shell__footer` styles.
- `frontend/src/App.test.tsx`: new test.

## Decisions
- Footer lives in AppShell so it appears on every page.
- Date is formatted with the user's locale (`dateStyle: "long"`), computed at render time.

## How each criterion is met
- Footer with current date: test "shows a footer with the current date".

## How to verify
`cd frontend && npm run dev`, open any page, see the date at the bottom.

## Tests
Added 1 test. `npm test`: 12 passed (all frontend files). `tsc -b`: clean. No lint configured.

## Docs updated
None needed.

## Open questions
Date format was unspecified; locale-long chosen. It doesn't refresh past midnight without a re-render.
