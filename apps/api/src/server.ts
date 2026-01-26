import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./env";
import { getServerStatus, getOnlinePlayers } from "./services/rconService";
import { initBot } from "./bot";
import { addRoleToUser, removeRoleFromUser } from "./services/discordRoleService";
import { verifySignature } from "./utils/signing";
import { assignEntitlement, revokeEntitlement } from "./services/entitlementService";
import { startEntitlementScheduler } from "./services/entitlementScheduler";
import { listActiveProductsOrdered } from "./services/productService";
import Stripe from "stripe";
import { env } from "./env";
import { addRevenue } from "./services/revenueService";

const app = express();
// Enable CORS with credentials for the frontend site URL
app.use(cors({ origin: env.NEXT_PUBLIC_SITE_URL, credentials: true }));
// Signed cookie parser for session management
app.use(cookieParser(env.AUTH_COOKIE_SECRET));
// Capture raw body for HMAC verification
app.use(express.json({ verify: (req: any, _res, buf) => { req.rawBody = buf?.toString() || ""; } }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// Read-only Rust server status
// GET /server/status
// - Returns: { online: boolean, playersOnline: number, maxPlayers?: number }
// - Caches results for ~20 seconds to avoid RCON spam
const statusCache: { value: any | null; expiresAt: number } = { value: null, expiresAt: 0 };
app.get("/server/status", async (_req, res) => {
  try {
    // If RCON is not configured, return immediately with Offline state
    if (!env.RCON_HOST || !env.RCON_PORT || !env.RCON_PASSWORD) {
      const payload = { online: false, playersOnline: 0 };
      res.setHeader("Cache-Control", "public, max-age=20");
      return res.json(payload);
    }

    const now = Date.now();
    if (statusCache.value && statusCache.expiresAt > now) {
      res.setHeader("Cache-Control", "public, max-age=20");
      return res.json(statusCache.value);
    }

    let online = false;
    let playersOnline = 0;
    let maxPlayers: number | undefined;

    try {
      const status = await getServerStatus();
      const raw = status.raw || "";
      // Try to parse "Players: X/Y" pattern from Rust status output
      const playersMatch = raw.match(/Players:\s*(\d+)\s*\/\s*(\d+)/i);
      if (playersMatch) {
        playersOnline = Number(playersMatch[1]);
        maxPlayers = Number(playersMatch[2]);
        online = true;
      } else {
        // Fallback: parse connected count from `players` command output
        const players = await getOnlinePlayers();
        const pRaw = players.raw || "";
        const connectedMatch = pRaw.match(/connected:\s*(\d+)/i);
        if (connectedMatch) {
          playersOnline = Number(connectedMatch[1]);
          online = playersOnline > 0; // assume online if we received a count
        }
      }
    } catch (err) {
      // If RCON unavailable, fall back to Offline
      online = false;
      playersOnline = 0;
      maxPlayers = undefined;
    }

    const payload = { online, playersOnline, ...(maxPlayers != null ? { maxPlayers } : {}) };
    statusCache.value = payload;
    statusCache.expiresAt = Date.now() + 20_000; // 20s TTL
    res.setHeader("Cache-Control", "public, max-age=20");
    return res.json(payload);
  } catch (err: any) {
    return res.status(500).json({ online: false, playersOnline: 0 });
  }
});

// Discord OAuth: start authorization flow
app.get("/auth/discord", (req, res) => {
  const state = Math.random().toString(36).slice(2);
  // Store state in signed cookie for CSRF protection (expires in 5 minutes)
  res.cookie("rs_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 5 * 60 * 1000,
    signed: true,
  });
  const params = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    redirect_uri: env.DISCORD_REDIRECT_URI,
    response_type: "code",
    scope: "identify",
    state,
  });
  res.redirect(`https://discord.com/api/oauth2/authorize?${params.toString()}`);
});

// Discord OAuth callback: exchange code for token, fetch user, set session cookie
app.get("/auth/discord/callback", async (req: any, res) => {
  try {
    const { code, state } = req.query || {};
    const cookieState = req.signedCookies?.rs_oauth_state;
    if (!code || !state || !cookieState || state !== cookieState) {
      return res.status(400).send("Invalid OAuth state or code");
    }
    // Clear state cookie
    res.clearCookie("rs_oauth_state");

    const body = new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID,
      client_secret: env.DISCORD_CLIENT_SECRET,
      grant_type: "authorization_code",
      code: String(code),
      redirect_uri: env.DISCORD_REDIRECT_URI,
    });
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!tokenRes.ok) {
      const txt = await tokenRes.text();
      console.error("[OAuth] Token exchange failed:", txt);
      return res.status(400).send("OAuth exchange failed");
    }
    const tokenJson = await tokenRes.json();
    const accessToken = tokenJson.access_token as string;
    const userRes = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!userRes.ok) {
      console.error("[OAuth] User fetch failed:", await userRes.text());
      return res.status(400).send("OAuth user fetch failed");
    }
    const userJson = await userRes.json();
    const discordId = String(userJson.id || "");

    // Set signed session cookie with discordId only
    res.cookie("rs_session", JSON.stringify({ discordId }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      signed: true,
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    // Redirect back to site (store or home)
    res.redirect(`${env.NEXT_PUBLIC_SITE_URL}/`);
  } catch (err: any) {
    console.error("[OAuth] Callback error:", err?.stack || err?.message || err);
    res.status(500).send("OAuth error");
  }
});

// Return minimal session state to the frontend (no sensitive data)
app.get("/auth/session", (req: any, res) => {
  try {
    const raw = req.signedCookies?.rs_session;
    if (!raw) return res.json({ connected: false });
    const data = JSON.parse(raw);
    const discordId = String(data?.discordId || "");
    const connected = !!discordId;
    res.json({ connected });
  } catch {
    res.json({ connected: false });
  }
});

// Public, read-only Store API
// GET /store/products
// - Returns only active products
// - Fields: id, name, type, price, durationDays
// - No auth required
// - Basic caching: in-memory + HTTP cache headers
const productsCache: { value: any[] | null; expiresAt: number } = { value: null, expiresAt: 0 };
app.get("/store/products", async (_req, res) => {
  try {
    const now = Date.now();
    if (productsCache.value && productsCache.expiresAt > now) {
      res.setHeader("Cache-Control", "public, max-age=30");
      return res.json(productsCache.value);
    }

    const products = await listActiveProductsOrdered();
    productsCache.value = products;
    productsCache.expiresAt = now + 30_000; // 30 seconds TTL
    res.setHeader("Cache-Control", "public, max-age=30");
    return res.json(products);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Failed to load products" });
  }
});

// Stripe webhook endpoint
// - Uses raw body and signature verification
// - Handles payment_intent.succeeded, maps metadata.productId and metadata.discordId
// - Idempotent via checking existing Purchase.stripeId
const stripe = env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: "2023-10-16" }) : null;
app.post("/webhooks/stripe", async (req: any, res) => {
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
    console.warn("[Stripe] Missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET.");
    return res.status(500).json({ error: "Stripe not configured" });
  }

  const sig = req.headers["stripe-signature"];
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch (err: any) {
    console.warn("[Stripe] Signature verification failed:", err?.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case "payment_intent.succeeded": {
      const pi = event.data.object as Stripe.PaymentIntent;
      const stripeId = pi.id;
      const amount = pi.amount_received || pi.amount || 0; // in smallest unit
      const productId = pi.metadata?.productId as string | undefined;
      const discordId = pi.metadata?.discordId as string | undefined;
      if (!productId || !discordId) {
        console.warn("[Stripe] Missing productId/discordId in metadata for PI:", stripeId);
        break; // safely ignore; logged
      }

      try {
        // Idempotency: check if purchase with this stripeId already exists
        const existing = await prisma.purchase.findUnique({ where: { stripeId } });
        if (existing) {
          console.log("[Stripe] Duplicate PI, already processed:", stripeId);
          break;
        }

        // Determine expiry based on product duration
        const product = await prisma.product.findUnique({ where: { id: productId } });
        if (!product || !product.active) {
          console.warn("[Stripe] Product not found or inactive:", productId);
          break;
        }

        const expiresAt = product.durationDays
          ? new Date(Date.now() + product.durationDays * 24 * 60 * 60 * 1000)
          : null;

        // Create Purchase and assign entitlement
        await assignEntitlement({
          discordId,
          productId,
          amount,
          stripeId,
          expiresAt,
        });

        // Update revenue stats
        if (env.DATABASE_URL) {
          await addRevenue(amount);
        }

        console.log("[Stripe] Processed payment intent:", stripeId);
      } catch (err: any) {
        console.error("[Stripe] Error processing PI:", err?.message);
      }
      break;
    }
    default: {
      // Log and safely ignore unknown/unhandled events
      console.log("[Stripe] Unhandled event type:", event.type);
    }
  }

  res.json({ received: true });
});

// Checkout Session creation
// - Redirect flow only (no embedded UI)
// - Accepts productId from client; server looks up price
// - Sets PaymentIntent metadata: productId and discordId (placeholder/mock)
// - Never trusts client-provided price
app.post("/checkout/session", async (req, res) => {
  try {
    if (!stripe) return res.status(500).json({ error: "Stripe not configured" });
    const { productId } = req.body || {};
    if (!productId) return res.status(400).json({ error: "Missing productId" });

    // Look up product server-side only; do not trust any client price
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.active) return res.status(404).json({ error: "Product not found or inactive" });

    // Create single-product Checkout Session using inline price_data
    const siteUrl = env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${siteUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/store`,
      payment_intent_data: {
        metadata: {
          productId: product.id,
          // Discord ID comes from secure server session; never client-supplied
          discordId: (() => {
            try {
              const raw = (req as any).signedCookies?.rs_session;
              if (!raw) return "";
              const data = JSON.parse(raw);
              return String(data?.discordId || "");
            } catch {
              return "";
            }
          })(),
        },
      },
      line_items: [
        {
          price_data: {
            currency: "gbp",
            product_data: {
              name: product.name,
            },
            unit_amount: product.price,
          },
          quantity: 1,
        },
      ],
    });

    return res.json({ url: session.url });
  } catch (err: any) {
    console.error("[Checkout] Error creating session:", err?.message || err);
    return res.status(500).json({ error: err?.message || "Failed to create session" });
  }
});

// Minimal role assignment endpoints for testing the bot from backend
app.post("/roles/assign", async (req, res) => {
  const { guildId, userId, roleId } = req.body || {};
  if (!guildId || !userId || !roleId) return res.status(400).json({ error: "Missing guildId/userId/roleId" });
  try {
    await addRoleToUser(guildId, userId, roleId);
    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Unknown error" });
  }
});

app.post("/roles/remove", async (req, res) => {
  const { guildId, userId, roleId } = req.body || {};
  if (!guildId || !userId || !roleId) return res.status(400).json({ error: "Missing guildId/userId/roleId" });
  try {
    await removeRoleFromUser(guildId, userId, roleId);
    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Unknown error" });
  }
});

// Secure entitlement endpoints for the website to call after verified payments
app.post("/entitlements/assign", async (req: any, res) => {
  const signature = req.headers["x-signature"] as string | undefined;
  const secret = process.env.API_SIGNING_SECRET || "";
  if (!secret) return res.status(500).json({ error: "Signing secret not configured" });
  if (!verifySignature(req.rawBody || "", signature, secret)) return res.status(401).json({ error: "Invalid signature" });

  const { discordId, productId, amount, stripeId, expiresAt, guildId } = req.body || {};
  if (!discordId || !productId || typeof amount !== "number") return res.status(400).json({ error: "Missing discordId/productId/amount" });
  try {
    await assignEntitlement({ guildId, discordId, productId, amount, stripeId, expiresAt: expiresAt ? new Date(expiresAt) : null });
    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Unknown error" });
  }
});

app.post("/entitlements/revoke", async (req: any, res) => {
  const signature = req.headers["x-signature"] as string | undefined;
  const secret = process.env.API_SIGNING_SECRET || "";
  if (!secret) return res.status(500).json({ error: "Signing secret not configured" });
  if (!verifySignature(req.rawBody || "", signature, secret)) return res.status(401).json({ error: "Invalid signature" });

  const { discordId, productId, guildId } = req.body || {};
  if (!discordId || !productId) return res.status(400).json({ error: "Missing discordId/productId" });
  try {
    await revokeEntitlement({ guildId, discordId, productId });
    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Unknown error" });
  }
});

app.listen(env.PORT, async () => {
  console.log(`[API] Listening on http://localhost:${env.PORT}`);
  // Start the Discord bot after server bind. If token missing, it will warn.
  await initBot();
  // Start expiry scheduler
  if (env.DATABASE_URL) {
    startEntitlementScheduler(env.SCHEDULER_INTERVAL_MS);
  } else {
    console.warn("[Scheduler] Skipped start: DATABASE_URL not configured.");
  }
});
