# Due

Due helps users never miss an expiry date.

## Architecture

Due is a Next.js App Router application with a small service-oriented core:

- `src/app` contains routes, server actions, and API boundaries.
- `src/components` contains reusable UI for the landing, auth, and expiry flow.
- `src/services/extraction` parses text, certificates, and SSL certificate data.
- `src/services/auth` owns local email sessions and production magic-link
  verification.
- `src/services/billing` owns Stripe Checkout, webhook handling, and subscription
  state.
- `src/services/entitlements` owns plan detection and paid feature access.
- `src/services/expiry-items` owns tracked expiry persistence.
- `src/services/reminders` calculates schedules and processes due reminders.
- `src/services/notifications` owns the provider boundary for reminder email.
- `src/services/config` centralizes runtime environment validation.

SQLite remains the local development adapter. Production uses Supabase
PostgreSQL through the same repository/service boundaries used by auth, expiry
items, reminders, notifications, entitlements, and billing.

## Local Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

Build for production:

```bash
npm run build
```

Check TypeScript:

```bash
npm run typecheck
```

Run tests:

```bash
npm run test
```

Process due reminders:

```bash
npm run reminders:process
```

You can process reminders at a specific time:

```bash
DUE_REMINDERS_AS_OF=2027-01-19T08:00:00.000Z npm run reminders:process
```

Format files:

```bash
npm run format
```

## Environment

Copy `.env.example` to `.env.local` for local development.

```bash
cp .env.example .env.local
```

Environment variables:

- `NEXT_PUBLIC_APP_URL`: public app origin used in links and email copy.
- `DUE_DATABASE_PROVIDER`: `sqlite` locally, `supabase-postgres` in production.
- `DUE_DATABASE_PATH`: local SQLite database path.
- `SUPABASE_DATABASE_URL`: production Supabase PostgreSQL pooled connection
  string.
- `EMAIL_API_KEY`: Resend API key for production email delivery.
- `EMAIL_FROM_ADDRESS`: verified sender address for reminder email.
- `CRON_SECRET`: shared secret for scheduled reminder execution.
- `STRIPE_SECRET_KEY`: Stripe secret key, test mode locally.
- `STRIPE_WEBHOOK_SECRET`: Stripe webhook signing secret.
- `STRIPE_PRO_PRICE_ID`: Stripe recurring Price id for Due Pro.
- `ANALYTICS_DEBUG`: optional local event logging for the lightweight analytics
  boundary.

Run the production configuration check before deploying:

```bash
npm run config:check
```

## Database

Local development uses SQLite at `./data/due.sqlite` by default. The schema is
created automatically from `src/services/database/schema.ts`.

Production uses Supabase PostgreSQL. Apply the migrations in
`supabase/migrations` in order to create:

- `users`
- `sessions`
- `user_plans`
- `user_subscriptions`
- `expiry_items`
- `reminders`
- `notification_deliveries`

The migrations include foreign keys, user-scoped indexes, pending reminder
indexes, notification history indexes, plan state, and Stripe subscription
state. Application data access remains behind the existing repository services.

For Vercel, use Supabase's pooled PostgreSQL connection string for
`SUPABASE_DATABASE_URL`. Set `DUE_DATABASE_PROVIDER=supabase-postgres` only in
production or in an environment where the Supabase database is available.

## Authentication

Local development keeps the lightweight email session flow so the product is
easy to test. In production, Due sends a secure email sign-in link through the
configured email provider. The link verifies through:

```text
/auth/verify?token=<secure-token>
```

Session cookies are HTTP-only, `sameSite=lax`, and marked secure in production.
Passwords are intentionally not part of the account model.

## Deployment

Vercel is the intended hosting target.

1. Create a Supabase project.
2. Apply every migration in `supabase/migrations` in filename order.
3. Copy the pooled PostgreSQL connection string into `SUPABASE_DATABASE_URL`.
4. Set production environment variables in Vercel.
5. Set `DUE_DATABASE_PROVIDER=supabase-postgres`.
6. Set `NEXT_PUBLIC_APP_URL` to the production Due URL.
7. Set `EMAIL_API_KEY` and a verified `EMAIL_FROM_ADDRESS`.
8. Set a strong random `CRON_SECRET`.
9. Set Stripe test or live values depending on the deployment environment.
10. Run `npm run config:check`.
11. Deploy with the standard Vercel Next.js build.

`vercel.json` defines a daily reminder processing schedule at 08:00 UTC:

```json
{
  "path": "/api/internal/reminders/process",
  "schedule": "0 8 * * *"
}
```

The scheduled route is `GET /api/internal/reminders/process`. In production it
requires:

```text
Authorization: Bearer <CRON_SECRET>
```

For local testing, the route can be called without a secret unless
`NODE_ENV=production`.

## Reminder Scheduling

The production reminder path is intentionally simple:

```text
Vercel Cron
  -> /api/internal/reminders/process
  -> Reminder Processor
  -> Notification Service
  -> Email Provider
```

The scheduler only triggers processing. Reminder calculation, duplicate
prevention, notification delivery, and sent timestamps stay in the service
layer.

## Stripe Billing

Due Pro billing uses Stripe Checkout for a single monthly subscription plan.
Stripe product and price identifiers are not hardcoded.

1. Create a Due Pro product in Stripe test mode.
2. Create one recurring monthly Price.
3. Set `STRIPE_PRO_PRICE_ID` to that Price id.
4. Set `STRIPE_SECRET_KEY` to a Stripe test secret key.
5. Forward webhooks locally:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

6. Copy the printed webhook signing secret into `STRIPE_WEBHOOK_SECRET`.
7. Start Due and visit `/pricing`.

Checkout starts from the `/pricing` page. Stripe webhook events are the source
of truth for Pro access. Due handles:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

The webhook route verifies the raw request body against the
`Stripe-Signature` header before updating subscription state.

## Analytics

Due includes a privacy-minded analytics boundary for launch events:

- landing page visit
- expiry checked
- account created
- expiry tracked
- pricing viewed
- upgrade clicked

No third-party analytics provider is wired by default. Set
`ANALYTICS_DEBUG=true` locally to log events during testing. Production can
replace this boundary with a privacy-respecting provider later without changing
product code.

## Trust Pages

The app includes minimal launch pages:

- `/privacy`
- `/terms`
- `/contact`

These pages are intentionally plain and should receive legal review before a
public commercial launch.

## Security Notes

- Session cookies are HTTP-only and marked secure in production.
- Dashboard queries are scoped to the authenticated user's id.
- Reminder processing is server-side only and protected by `CRON_SECRET` in
  production.
- Email provider secrets are read from environment variables only.
- Stripe secrets stay server-side and webhook signatures are verified before
  entitlement updates.
- The Supabase migration uses foreign keys and indexes for user-owned data.

## Current Scope

Implemented phases include the landing page, extraction flow, text/certificate
and SSL extraction foundations, account-based saved expiries, reminder
generation, production email delivery, production Supabase persistence, Stripe
billing integration, premium UI refinement, trust pages, SEO metadata, and
lightweight analytics preparation.

Team accounts, enterprise billing, coupons, multiple paid plans, invoices, and
usage billing are intentionally deferred.
