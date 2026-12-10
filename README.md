# sbship — Supabase in 90 minutes

A zero-build starter that wires the four things every Builder Day project needs:
**Auth + Postgres + Realtime + Row Level Security**, in ~150 lines of vanilla JS.

Live demo: _TBD (deploy, then paste URL here)_

## What's inside

| Piece | File | Supabase feature |
|---|---|---|
| Schema + RLS | `supabase/schema.sql` | Postgres, Auth (`auth.uid()`), 4 per-operation policies, Realtime publication |
| Frontend | `public/` | supabase-js v2 via CDN — no bundler, no framework |
| Config | `public/config.js` | publishable key only (browser-safe by design) |

## 90-minute path

1. **Create project** (2 min): `supabase projects create sbship --org-id <org> --db-password <pw> --region ap-northeast-2` or dashboard → New project.
2. **Apply schema** (3 min): paste `supabase/schema.sql` into SQL Editor → Run. It creates `build_logs`, enables RLS, adds one policy per operation, and publishes the table to Realtime.
3. **Get keys** (2 min): Project Settings → API → copy project URL + publishable key into `public/config.js`.
4. **Enable auth** (2 min): Authentication → Providers → Email enabled (default). Optionally turn off "Confirm email" for instant local testing.
5. **Deploy** (5 min): drag `public/` onto Vercel/Netlify/Cloudflare Pages, or `python3 -m http.server` locally.
6. **Verify** (3 min): sign up → post → open a second browser → watch the post arrive via Realtime. Check RLS: an anonymous `curl` to `/rest/v1/build_logs` returns `[]` or 401.

## The one rule that matters

Authorization is data, enforced by Postgres — not logic scattered across your app. One policy per `select` / `insert` / `update` / `delete`. Never `FOR ALL`. Use `auth.uid()`, not `current_user`.

## Extending (pick one)

- **Edge Function**: `supabase functions new hello` → `supabase functions deploy hello` → call from `app.js`.
- **Storage**: swap the message text for an image upload — same RLS pattern on `storage.objects`.
- **Presence**: `sb.channel('room', { config: { presence: { key: userId } } })` for "who's online".

## Security note

`config.js` ships with placeholders. The publishable key is designed to be public *because* RLS gates every row — that's the Supabase model. Never put a `service_role`/secret key in `public/`.
