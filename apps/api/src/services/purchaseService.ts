import { prisma } from "../db/prisma";

export async function createPurchase(params: {
  discordId: string;
  productId: string;
  amount: number;
  stripeId?: string;
  expiresAt?: Date | null;
}) {
  const user = await prisma.user.upsert({
    where: { discordId: params.discordId },
    update: {},
    create: { discordId: params.discordId },
  });

  return prisma.purchase.create({
    data: {
      userId: user.id,
      productId: params.productId,
      amount: params.amount,
      stripeId: params.stripeId,
      expiresAt: params.expiresAt ?? null,
    },
  });
}

export async function findActivePurchasesByDiscordId(discordId: string) {
  const user = await prisma.user.findUnique({ where: { discordId } });
  if (!user) return [];
  const now = new Date();
  return prisma.purchase.findMany({
    where: {
      userId: user.id,
      OR: [
        { expiresAt: null },
        { expiresAt: { gt: now } },
      ],
    },
  });
}

export async function findExpiredPurchases() {
  const now = new Date();
  return prisma.purchase.findMany({ where: { expiresAt: { lt: now } } });
}
