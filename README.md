# SmartCart AI

A production-oriented monorepo foundation for a subscription grocery planning platform.

## Applications
- `apps/web`: Next.js App Router web application (TypeScript).
- `apps/mobile`: Expo React Native application (TypeScript).
- `packages/shared`: shared domain types and validation.
- `supabase/migrations`: PostgreSQL schema, constraints, and row-level security.
- `docs/ARCHITECTURE.md`: system design and integration boundaries.

## Prerequisites
- Node.js 20+
- npm 10+
- Supabase project (when ready to connect)
- OpenAI API key (when enabling live AI)
- Stripe account (when enabling paid subscriptions)

## Setup
1. Copy `.env.example` to `.env.local` in `apps/web`.
2. Install dependencies from the repository root: `npm install`.
3. Run the web app: `npm run dev:web`.
4. Run the mobile app: `npm run dev:mobile`.

The app is deliberately usable in demo mode without external credentials. Demo mode uses local sample data and deterministic recipe examples. Live recipes require a verified owner account, an OpenAI key, and the database quota migration. It does not claim live retailer prices, inventory, checkout, or AI-generated results.

## Database
Apply SQL migrations in order using the Supabase SQL editor or Supabase CLI:
`supabase/migrations/0001_initial_schema.sql`

Do not expose service-role keys or payment secrets in client-side code.

## Production checklist
See `docs/PRODUCTION_CHECKLIST.md`. This scaffold is a starting implementation, not a deployed or audited production service. Before launch, configure secrets, apply migrations, run tests, add monitoring, complete privacy/legal review, and test payment and retailer integrations in their respective sandboxes.

## Configured Supabase preview
The web app uses public configuration provided through environment variables and an initial email/password sign-up, sign-in and sign-out panel. Configure allowed authentication URLs in Supabase before deployment. This update has not been built or tested against the live project. Grocery data remains local; mobile auth, password recovery, cloud persistence and account isolation of application state are pending. Do not use real grocery data in this preview on shared devices. Never add a secret/service-role key to public configuration.
