# AOGG Public Ticket Spam-Protection Setup
**Status:** Code deployed; awaiting Cloudflare widget keys and final live test.

## What is already implemented
- Cloudflare Turnstile widget integration on the public ticket form.
- Server-side Turnstile Siteverify validation. Client-only CAPTCHA checks are not trusted.
- Tokens must be valid, unexpired, single-use, and issued for hostname `dylan-ddd-max.github.io` and action `aogg_ticket`.
- Database-backed limit of 3 accepted ticket attempts per IP-hash per hour.
- IP values are hashed with a server-side pepper before storage; raw IP addresses are not stored in the rate-limit table.
- Existing honeypot and strict field validation remain.
- Public intake remains fail-closed until the server feature flag is enabled.

## Required setup by the project owner
1. Create a Cloudflare account (if one is not already available) and open Turnstile.
2. Create a Turnstile widget for hostname `dylan-ddd-max.github.io`. Use Managed mode.
3. Copy the **site key** into `assets/config.js` by replacing `REPLACE_WITH_CLOUDFLARE_SITE_KEY`. The site key is public and may appear in website code.
4. In Supabase Edge Function secrets, add:
   - `TURNSTILE_SECRET_KEY` — Cloudflare's secret key. Keep private.
   - No separate rate-limit pepper is needed; the function derives its IP-hash salt from the existing server-only `SUPABASE_SERVICE_ROLE_KEY`.
5. Confirm the existing secrets `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DISCORD_WEBHOOK_URL`, and `ALLOWED_ORIGIN` remain configured.
6. Test the live form while the intake flag is still disabled. The widget should load, but submissions should receive a temporary-closed response.
7. Test invalid/empty tokens against the endpoint and confirm they are rejected. Test that repeated submissions from one connection are limited to 3 per hour.
8. Only after those checks, set Edge Function secret `AOGG_PUBLIC_INTAKE_ENABLED` to `true`.
9. Submit one real test ticket, confirm the reference appears in the browser, confirm the row appears in Supabase, and confirm the Discord alert contains only the reference/category/platform.
10. Remove the test ticket if desired, using the staff/database process; never share its private report details.

## Important
- Never paste Cloudflare's secret key, the rate-limit pepper, the Supabase service-role key, or the Discord webhook into chat, GitHub, or `assets/config.js`.
- If any secret is exposed, rotate it immediately.
- The rate limiter is a basic per-IP safeguard, not a guarantee against distributed abuse. Monitor usage and add stronger infrastructure controls if traffic grows.
- Do not enable public intake until the required keys are configured and the tests pass.
