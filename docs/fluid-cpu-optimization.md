# Fluid Active CPU optimization

Implemented locally on 2026-09-28. Savings are not yet measured; no deployment or
Vercel settings were changed. The pre-existing `fluid-cpu-audit.md` is the baseline.

## Changes

- Ordinary visitors no longer mount Payload's admin toolbar, avoiding its
  `/api/users/me` authentication request. Preview still mounts it automatically.
  Editors can open `/?editor=1` to enable it for that browser tab's session and
  `/?editor=0` to disable it. These flags only control the toolbar; Payload still
  authenticates users and enforces permissions. Open these URLs with a full page
  navigation; the shared layout preserves its state during client navigation.
- `/calendar` and `/ministries` use 300-second ISR instead of per-request rendering.
- `/bulletins` uses 3600-second ISR. The browser reads `?issue=` and selects from
  the same ten issues. Existing deep links and browser navigation still work.
  Without JavaScript, the rendered fallback displays the latest issue.
- Reading reference URLs use on-demand static generation and 3600-second ISR.
  Their existing lookup/source parsing/capture work occurs during regeneration,
  rather than on every visit. New URLs are generated on first request.
- Splash schedules are selected from cached public candidates in the browser,
  including start/end transitions and focus recovery, without server polling.
  This uses the visitor's clock. CMS changes still require a fresh page load to
  update an already-open tab's candidates.

Existing public-content invalidation hooks refresh dependent route caches when
CMS content changes. ISR intervals are refresh eligibility windows, not strict
freshness guarantees: the next request can receive stale content while background
regeneration runs. Calendar date rollover can therefore briefly retain yesterday's
view. Direct database edits that bypass hooks still rely on data-cache expiry
(the existing one-hour fallback).

Private school sessions, authenticated APIs, previews, and month-filtered ministry
pages retain their existing handling. Homepage/livestream rendering was not changed.

## Verification and rollout

- Run `node_modules/.bin/vitest run tests/int/frontend/publicRendering.int.spec.ts tests/int/cache/publicContent.int.spec.ts`.
- Run ESLint on changed sources and `node_modules/.bin/tsc --noEmit --incremental false`.
- Build with production connectivity and verify `/calendar`, `/ministries`,
  `/bulletins`, and reading reference URLs are classified as static/ISR. Check
  repeated anonymous response headers for cache hits. The local build cannot
  fetch Google Fonts due to DNS restrictions, and the repository also has an
  existing type error at `tests/int/api.int.spec.ts:54` (school-family fixture).
- Verify publish/unpublish, bulletin issue links/back navigation, preview exit,
  editor opt-in/out, calendar rollover, and splash start/end behavior in a preview
  deployment before production rollout.
- Compare Vercel Observability by route over comparable traffic periods. Watch
  `/api/users/me` invocation counts and Active CPU for the converted public routes.
  Account-wide savings depend on which endpoints dominate actual traffic; no
  percentage reduction is claimed.

Active CPU charges reflect execution rather than time waiting on I/O. Avoiding
repeated rendering and unnecessary function requests is the objective here.

References:
- [Vercel Fluid compute pricing](https://vercel.com/docs/functions/usage-and-pricing)
- [Next.js ISR](https://nextjs.org/docs/app/guides/incremental-static-regeneration)
