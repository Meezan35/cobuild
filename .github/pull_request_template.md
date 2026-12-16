## What

<!-- One or two sentences: what does this PR change? -->

## Why

<!-- The problem or goal behind it -->

## How to test

<!-- Steps or commands a reviewer can follow -->

## Checklist

- [ ] `npm run check` passes locally
- [ ] No secrets or `.env` values committed
- [ ] All new input is validated with Zod
- [ ] Protected routes use `requireAuth` and check ownership
- [ ] Responses return only public fields
- [ ] Queries are paginated and indexed where needed
