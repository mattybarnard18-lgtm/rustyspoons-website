# RustySpoons API & Bot

Express API with Discord bot (discord.js v14) for role management and purchase verification.

## Commands
- `linksteam`: Link SteamID64 to your Discord account (scaffold placeholder).
- `syncrole`: Add a role to yourself (used post-purchase).
- `verifypurchase`: Placeholder to trigger entitlement flow.

## Setup
1. Copy root `.env.example` to `.env` and fill:
   - `DISCORD_CLIENT_ID`, `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`
   - `DATABASE_URL` for Prisma
   - `API_SIGNING_SECRET` for secure website → API calls
2. Install dependencies from repo root:

```bash
npm install
```

3. Register slash commands:

```bash
npm run --workspace apps/api bot:register
```

4. Start API + bot:

```bash
npm run dev:api
```

API on http://localhost:4000. Bot logs in if `DISCORD_BOT_TOKEN` is set.

## Secure Entitlement API

Website should call these after verifying payment (e.g., Stripe webhook → your backend → this API). All requests must include HMAC signature header `x-signature` computed as `hex(hmac_sha256(API_SIGNING_SECRET, rawBody))`.

- POST `/entitlements/assign`
   - body: `{ discordId: string, productId: string, amount: number, stripeId?: string, expiresAt?: string | null, guildId?: string }`
   - assigns the product role (from DB) to the Discord user and records `Purchase`.

- POST `/entitlements/revoke`
   - body: `{ discordId: string, productId: string, guildId?: string }`
   - removes the product role for the Discord user.

## Scheduler

An expiry scheduler runs every `SCHEDULER_INTERVAL_MS` (default 60000ms) and revokes roles for expired purchases.

## Database

Prisma schema is in `apps/api/prisma/schema.prisma`. Generate client and run migrations:

```powershell
npm run --workspace apps/api prisma:generate
npm run --workspace apps/api prisma:migrate
```

Seed products with `roleId` to avoid hardcoding IDs.

## Store API

Public, read-only endpoint for listing active products:

- GET `/store/products`
   - Returns: `{ id, name, type, price, durationDays }[]`
   - Orders by `type` then `price`
   - Caching: in-memory with ~30s TTL and `Cache-Control: public, max-age=30`
   - No auth required

## Optional RCON Grants

- Feature flag: `ENABLE_RCON_GRANTS` (default `false`). When `true`, entitlements may trigger an optional RCON command.
- Product field: `rconCommandTemplate` (string). No commands are hardcoded; this template is plugin-dependent and configured in your DB.
- Template tokens: `{discordId}` only. This is sanitized to digits and comes from OAuth/Stripe metadata; it is never user-supplied.
- Behavior: If enabled and template present, the backend safely interpolates `{discordId}` and calls the RCON service. Any RCON errors are logged and do not fail the Stripe webhook or entitlement grant.

## Stripe Checkout Mapping

To ensure the webhook can identify the purchase, set `payment_intent_data.metadata` when creating a Checkout Session. Include both `productId` (matches your internal Product `id`) and `discordId` (from your authenticated user on the website):

```ts
// Example (Node.js server) creating a Checkout Session
// Important: metadata must include productId and discordId
const session = await stripe.checkout.sessions.create({
   mode: "payment",
   success_url: "https://your-site/success?session_id={CHECKOUT_SESSION_ID}",
   cancel_url: "https://your-site/cancel",
   payment_intent_data: {
      metadata: {
         productId: "vip-monthly", // internal Product.id from your DB
         discordId: "123456789012345678", // Discord user ID from OAuth
      },
   },
   line_items: [
      {
         // Use a Stripe Price ID that corresponds to the selected product
         price: "price_XXXXXXXXXXXXXXXXXXXX",
         quantity: 1,
      },
   ],
});
```

Notes:
- The webhook handler reads `PaymentIntent.metadata.productId` and `PaymentIntent.metadata.discordId`.
- If either is missing, the event is logged and safely ignored.
- Test with Stripe CLI (`stripe listen` → forward to `/webhooks/stripe`) to send real signed events.
