# AOGG Website

Public website for AOGG — The Administration of Global Games, an independent VRChat community safety, moderation and support initiative.

## Website
- `index.html` — public landing page, Discord link, support form interface and staff sign-in interface.
- `privacy.html` — draft privacy notice.
- `terms.html` — draft website and support terms.
- `assets/` — styles, browser logic and public configuration.

## Publish with GitHub Pages
1. Open this repository's **Settings**.
2. Open **Pages** under Code and automation.
3. Under Build and deployment, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then Save.
5. Wait for GitHub Pages to finish building. The public URL will appear in the Pages settings.

## Important setup still required
The Discord invitation is already linked on the website. The ticket form and staff inbox are intentionally not active until Supabase is configured.

Follow the repository's [Supabase setup guide](SUPABASE_SETUP.md):
1. Create a Supabase project and run `supabase/migrations/001_create_tickets.sql` in the Supabase SQL Editor.
2. Deploy `supabase/functions/create-ticket/` and configure its server-side secrets.
3. Put only the Supabase project URL and public anon/publishable key in `assets/config.js`.
4. Configure staff accounts and the admin app metadata role as described in the setup guide.
5. Test anonymous users cannot read tickets and only authorized staff can access the inbox.

Never commit a Supabase service-role key, Discord webhook URL, password, MFA code, or other secret to this public repository. Store the Discord webhook and service-role key only as Supabase Edge Function secrets.

## Organization notice
AOGG is an independent community initiative, not a registered LLC unless legally formed, and is not affiliated with, sponsored by, or endorsed by VRChat, Inc. The privacy notice and terms are drafts; review them and publish a real organization contact and retention policy before collecting reports.