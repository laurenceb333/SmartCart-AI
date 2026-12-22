# SmartCart AI architecture

## Product domains
1. Identity and household membership
2. Grocery lists and list items
3. Recipes, servings, and ingredient normalization
4. Store preferences and retailer product matching
5. Budget tracking and shopping activity
6. Subscription entitlements
7. AI assistance and usage metering

## Request flow
Web/mobile client -> authenticated application API -> domain service -> Supabase.
AI requests are sent only from server-side routes. API keys are never shipped to clients.
Stripe webhooks update subscription state server-side. The database is the entitlement source of truth.

## Retailer integration boundary
A retailer adapter must normalize:
- retailer and store identifiers
- product identifiers / GTIN where available
- pack size and normalized unit
- current price, currency, availability
- source timestamp and geographic/store context

Never compare unlike package sizes without unit normalization. Display source and freshness timestamps. If data is unavailable, label estimates clearly and do not imply live pricing.

## AI output contract
Recipe generation should return structured JSON:
- title
- servings
- ingredients: name, quantity, unit, optional notes
- steps
- optional nutrition estimate with provenance
The server must validate and normalize model output before saving or showing it. Nutrition values are estimates unless sourced from a verified nutrition database.

## Security
- Supabase Row Level Security on all user-owned tables.
- Server-side authorization on every mutation.
- Never trust client-supplied user IDs, plan names, prices, or entitlement claims.
- Stripe webhook signature verification required.
- Rate limit AI and authentication-sensitive endpoints.
- Minimize stored personal data and provide account/data deletion workflows.

## Subscription model
Free, Plus, Premium, Family are product tiers. Price IDs and billing intervals belong in server configuration, not hard-coded into client entitlement logic. Stripe events are authoritative for paid subscription status.

## Deployment topology
- Next.js web/API on Vercel or equivalent.
- Expo builds for iOS and Android.
- Supabase managed Postgres/Auth.
- OpenAI API called from server only.
- Stripe Checkout/Billing and signed webhooks.
