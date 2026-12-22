# Production readiness checklist

## Before private beta
- [ ] Create Supabase project and configure redirect URLs.
- [ ] Apply migrations and verify RLS policies using multiple test users.
- [ ] Configure server-only secrets in deployment environment.
- [ ] Replace demo recipe service with validated AI provider integration.
- [ ] Add ingredient aliasing, unit conversion, and duplicate detection.
- [ ] Add automated unit, integration, and end-to-end tests.
- [ ] Add logging, error reporting, and uptime monitoring.
- [ ] Create privacy policy, terms, subscription disclosures, and support process.

## Before paid launch
- [ ] Configure Stripe products, prices, customer portal, and webhook endpoint.
- [ ] Verify webhook signatures and idempotent event processing.
- [ ] Test cancellation, renewal, failed payment, refund, and plan changes.
- [ ] Enforce server-side entitlements on every paid feature.
- [ ] Review tax, consumer-protection, privacy, and app-store billing requirements.
- [ ] Add account export and deletion.
- [ ] Complete security review and dependency audit.

## Before retailer price comparison
- [ ] Obtain permitted retailer/API data access.
- [ ] Confirm geographic coverage, attribution, caching, and usage terms.
- [ ] Normalize package sizes and unit prices.
- [ ] Store source timestamps and availability confidence.
- [ ] Add stale-data handling and unavailable-product fallbacks.
- [ ] Never claim a lowest-price basket unless all compared prices are current and comparable.

## Before app-store release
- [ ] Configure Apple and Google developer accounts.
- [ ] Add app icons, screenshots, privacy disclosures, and support URL.
- [ ] Test on real devices and supported OS versions.
- [ ] Validate purchase flows against current store policies.
- [ ] Submit builds for review.
