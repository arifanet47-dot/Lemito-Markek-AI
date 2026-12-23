# Lemito-Market-AI — Cloud deployment guide

## Cloud architecture
- Next.js app + API: Vercel
- PostgreSQL + authentication: Supabase
- AI model gateway: OpenRouter
- Public URL: Vercel-generated `*.vercel.app` (no purchased domain required)

## A. Create accounts
1. Vercel: https://vercel.com/
2. Supabase: https://supabase.com/dashboard
3. OpenRouter: https://openrouter.ai/keys

## B. Database and authentication
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Authentication > URL Configuration, set the Site URL after Vercel creates your URL.
4. Add redirect URL `https://YOUR-PROJECT.vercel.app/**`.
5. Before public signup, enable email confirmation and configure trusted SMTP.
6. Review Supabase Security Advisor and its production checklist.

## C. Deploy
1. Extract this ZIP and upload its contents to a private GitHub repository.
2. In Vercel choose Add New > Project and import that repository.
3. Confirm framework is Next.js.
4. Add all values from `.env.production.example` in Project > Settings > Environment Variables.
5. Deploy. Vercel creates the actual `*.vercel.app` URL.
6. Replace `OPENROUTER_SITE_URL` with that URL; add the URL to Supabase Auth redirect URLs; redeploy.
7. Test `https://YOUR-PROJECT.vercel.app/api/health`.

## D. Environment variables
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: publishable/anon key; browser-visible, safe only with correct RLS.
- `SUPABASE_SERVICE_ROLE_KEY`: privileged server-only key; NEVER expose to browser.
- `OPENROUTER_API_KEY`: server-only AI gateway key.
- `OPENROUTER_SITE_URL`: deployed app URL.
- `OPENROUTER_APP_NAME`: Lemito-Market-AI.
- `CREDITS_PER_USD`: internal credit conversion factor.
- `MAX_OUTPUT_TOKENS`: response token cap.

## E. Security before public launch
- Never commit `.env.local` or real secrets. `.gitignore` is included.
- Keep service-role and provider keys server-side only; rotate keys if exposed.
- Keep RLS enabled for wallets and credit transactions; test user A cannot read user B data.
- Enable Supabase SSL enforcement and MFA on owner accounts.
- Require email confirmation and use trusted SMTP.
- Add per-user and per-IP rate limits to `/api/chat`, signup abuse controls, timeouts and request caps.
- Set provider spend limits and alerts.
- Implement admin role checks server-side.
- Implement verified payment webhook signatures and idempotency before enabling top-ups.
- Log request IDs and errors, never secrets or full sensitive prompts.

## F. Billing warning — do not accept public payments yet
The included starter is a deployment foundation, not a finished commercial billing engine. Its current chat route checks balance before calling AI and debits afterward. Concurrent requests may race and create provider costs without a successful debit. Before launch, implement atomic credit reservation before provider calls, settle/refund afterward, tested per-model pricing, and rate limits. Do not enable top-ups until this is fixed and tested.

## G. Smoke tests
- Landing page returns 200.
- Login magic link returns to dashboard.
- New account receives a wallet.
- Zero-credit user cannot call AI.
- Test-credit user can call an approved model.
- Balance is debited exactly once.
- Another user cannot read the wallet/ledger.
- Provider errors do not charge users.
- No secrets appear in browser source or logs.

## No domain yet
Vercel assigns a URL like `https://your-project.vercel.app` after deployment. The exact URL is generated during deployment; it cannot be reserved or truthfully supplied beforehand. A custom domain can be connected later.
