import { findExpiredPurchases } from "./purchaseService";
import { revokeEntitlement } from "./entitlementService";
import { prisma } from "../db/prisma";

/**
 * Polls DB for expired purchases and revokes entitlements.
 * In production, prefer a queue or scheduled job runner.
 */
export function startEntitlementScheduler(intervalMs = 60_000) {
  setInterval(async () => {
    try {
      const expired = await findExpiredPurchases();
      for (const p of expired) {
        const user = await prisma.user.findUnique({ where: { id: p.userId } });
        if (!user) continue;
        await revokeEntitlement({ discordId: user.discordId, productId: p.productId });
        // Optionally delete or mark purchase as revoked
      }
    } catch (err) {
      console.error("[Scheduler] Error while revoking entitlements:", err);
    }
  }, intervalMs);
}
