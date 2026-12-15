# AOGG secure support backend setup

The public website is hosted by GitHub Pages. Supabase provides the ticket database, staff authentication, and the private Discord alert. The support form remains unavailable until these steps are completed and tested.

## 1. Create a Supabase project
1. Create a project at https://supabase.com/dashboard.
2. Save the database password somewhere secure; do not send it in chat.
3. In Project Settings → API, copy the Project URL and the public anon/publishable key.

## 2. Create the ticket table
Open SQL Editor in the Supabase dashboard and run the full contents of:
`supabase/migrations/001_create_tickets.sql`

The migration enables row-level security. Anonymous visitors cannot read or directly insert tickets. Only authenticated accounts whose server-managed app metadata contains `aogg_role=admin` can read/update tickets.

## 3. Configure the website's public settings
Edit `assets/config.js` in this GitHub repository. Replace only:
- `SUPABASE_URL` with the Project URL
- `SUPABASE_ANON_KEY` with the public anon/publishable key

These are browser-visible public values. Never put a service-role key or Discord webhook in this file. Commit the change; GitHub Pages will redeploy.

## 4. Deploy the Edge Function
Install the Supabase CLI on a computer, sign in, link the project, and deploy:
```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy create-ticket --no-verify-jwt
```
The project ref is the subdomain portion of the Project URL.

Set these Edge Function secrets in the Supabase dashboard (Project → Edge Functions → Secrets) or with the CLI:
- `SUPABASE_URL`: your project URL
- `SUPABASE_SERVICE_ROLE_KEY`: service-role key from Project Settings → API (secret; never share or commit)
- `ALLOWED_ORIGIN`: `https://dylan-ddd-max.github.io`
- `DISCORD_WEBHOOK_URL`: webhook URL for a private staff-only Discord channel (secret; never share or commit)

The function posts only the ticket reference, category and platform to Discord. The report details and contact remain in the database.

## 5. Create staff accounts
In Supabase Authentication → Users, invite each approved staff member by email. Do not use shared logins.

For each approved staff user, a project owner must set the custom **app metadata** field:
```json
{ "aogg_role": "admin" }
```
Use app metadata, not user-editable user metadata. Only trusted project administrators should be able to assign this role. Do not give all volunteers administrator access; keep the authorized staff list small.

## 6. Required safety checks before public use
- Submit a test ticket and confirm a reference appears.
- Confirm the ticket is in Supabase.
- Confirm the private Discord channel receives the minimal alert.
- Sign in as an authorized staff account and confirm the ticket appears.
- Confirm a normal/non-admin account cannot view or update tickets.
- Confirm an anonymous visitor cannot read the tickets table through the public API.
- Test the website on mobile.
- Configure abuse prevention (for example, Cloudflare Turnstile or another CAPTCHA/rate-limit control) before public promotion. The included honeypot is only a basic spam deterrent.
- Publish a real contact email, a clear retention period, and reviewed privacy/terms documents before collecting real reports.

## Important
Do not accept real reports until the above tests pass. Do not request passwords, MFA codes, session tokens, government IDs, or remote access. AOGG is an independent community initiative, not affiliated with VRChat, Inc.
