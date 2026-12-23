# Lemito-Market-AI

Starter project for an AI marketplace with a shared internal credit wallet.

## Included
- Next.js App Router frontend and dashboard
- Supabase email OTP authentication
- Supabase PostgreSQL wallet and immutable transaction ledger
- OpenRouter chat integration with a server-side API key
- Server-side model allowlist and input validation
- Atomic credit debit using a PostgreSQL function

## Requirements
- Node.js 20+
- Supabase project
- OpenRouter account and API key

## Setup
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and fill in the values.
3. In Supabase SQL Editor, run `supabase/schema.sql`.
4. In Supabase Authentication settings, enable Email OTP and configure the site URL / redirect URLs.
5. Start locally: `npm run dev`
6. Open `http://localhost:3000`.

## Credit pricing
Set `CREDITS_PER_USD` to the number of internal credits charged per USD of provider-reported model cost. Example: `1000` means $0.01 costs 10 credits. Set your own retail margin and publish a clear pricing table before accepting payments.

The chat route uses provider-reported `usage.cost`. Verify the usage payload for each model/provider before production. If a provider does not return cost, this starter currently applies a minimum 1-credit charge; replace this with a tested per-model pricing table before launch.

## Important production work
This is a runnable starter, not a finished commercial payment system:
- Add a verified payment checkout and webhook (e.g. Midtrans). Never credit a wallet based only on a browser redirect.
- Verify Midtrans signatures, amount, order status, and idempotency before calling `add_credits`.
- Add rate limits, abuse detection, request timeouts, logging, monitoring, and spending caps.
- Consider reserving credits before calling the provider and refunding on provider failures. The starter checks the balance before the call and debits after success; concurrent requests can therefore race. The atomic debit prevents a negative wallet, but a provider call may succeed before a debit fails.
- Add admin role management, transaction history UI, user support, terms, privacy policy, and data retention controls.
- For image/audio/video generation, add provider-specific endpoints and billing logic. Chat completions do not generate those media types.
- Add streaming responses and conversation persistence if desired.
- Keep `SUPABASE_SERVICE_ROLE_KEY` and `OPENROUTER_API_KEY` private. Do not commit `.env.local`.

## Model availability
Model IDs in `lib/models.ts` are examples. Availability, pricing, context limits, and provider terms can change. Check current OpenRouter model catalog and ensure each model is permitted for your intended commercial use.
