import { getProductById } from "./productService";
import { addRoleToUser, removeRoleFromUser } from "./discordRoleService";
import { createPurchase } from "./purchaseService";
import { env } from "../env";
import { executeCommand } from "./rconService";

/**
 * Assign role entitlements for a product to a Discord user.
 * This is triggered after a successful verified purchase.
 */
export async function assignEntitlement(params: {
  guildId?: string;
  discordId: string;
  productId: string;
  amount: number; // smallest currency unit
  stripeId?: string;
  expiresAt?: Date | null;
}) {
  const guildId = params.guildId || env.DISCORD_GUILD_ID;
  if (!guildId) throw new Error("Guild ID not configured.");

  const product = await getProductById(params.productId);
  if (!product) throw new Error("Product not found.");

  // Create purchase record first (idempotency can be added using stripeId unique key)
  await createPurchase({
    discordId: params.discordId,
    productId: params.productId,
    amount: params.amount,
    stripeId: params.stripeId,
    expiresAt: params.expiresAt ?? null,
  });

  // If product has a role, grant it
  if (product.roleId) {
    await addRoleToUser(guildId, params.discordId, product.roleId);
  }

  /**
   * Optional RCON grant path (plugin-dependent).
   * - Controlled by ENABLE_RCON_GRANTS flag.
   * - Uses product.rconCommandTemplate (string) to construct a command.
   * - Interpolates only safe values (currently: discordId).
   * - Discord ID comes from OAuth / Stripe metadata; never user-supplied.
   * - Errors are logged but DO NOT fail the entitlement or webhook processing.
   */
  if (env.ENABLE_RCON_GRANTS && product.rconCommandTemplate) {
    try {
      // Discord snowflake: numeric string; sanitize rigorously
      const discordIdSanitized = String(params.discordId || "").replace(/[^0-9]/g, "");
      if (!discordIdSanitized || discordIdSanitized.length < 17) {
        console.warn("[Entitlement] RCON grant skipped: invalid Discord ID for", params.discordId);
      } else {
        const cmd = safeInterpolateTemplate(product.rconCommandTemplate, { discordId: discordIdSanitized });
        if (cmd) {
          await executeCommand(cmd).catch((err) => {
            console.error("[Entitlement] RCON grant error:", err?.message || err);
          });
        } else {
          console.warn("[Entitlement] RCON grant skipped: template produced empty command");
        }
      }
    } catch (err: any) {
      console.error("[Entitlement] RCON grant path errored:", err?.message || err);
      // swallow: do not throw
    }
  }
}

/**
 * Revoke role entitlements when purchases expire or are refunded.
 */
export async function revokeEntitlement(params: {
  guildId?: string;
  discordId: string;
  productId: string;
}) {
  const guildId = params.guildId || env.DISCORD_GUILD_ID;
  if (!guildId) throw new Error("Guild ID not configured.");

  const product = await getProductById(params.productId);
  if (!product) throw new Error("Product not found.");

  if (product.roleId) {
    await removeRoleFromUser(guildId, params.discordId, product.roleId);
  }
}

/**
 * Minimal safe interpolation for RCON command templates.
 * Supports tokens: {discordId}
 * Any other tokens are ignored to prevent accidental injection.
 */
function safeInterpolateTemplate(template: string, values: { discordId?: string }) {
  let cmd = template;
  if (values.discordId) {
    // Replace all occurrences of {discordId}
    cmd = cmd.replace(/\{discordId\}/g, values.discordId);
  }
  // Remove any leftover braces to avoid accidental token leakage
  cmd = cmd.replace(/\{[^}]+\}/g, "");
  return cmd.trim();
}
