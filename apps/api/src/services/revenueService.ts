import { prisma } from "../db/prisma";

/**
 * Increment daily and month-to-date totals by `amount` (smallest currency unit).
 * Uses local time. Adjust if you need specific timezone.
 */
export async function addRevenue(amount: number, at = new Date()) {
  const day = new Date(at.getFullYear(), at.getMonth(), at.getDate());
  const monthKey = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}`;

  // Upsert today's stats and increment daily total
  const today = await prisma.revenueStats.upsert({
    where: { day },
    update: {
      dailyTotal: { increment: amount },
    },
    create: {
      day,
      month: monthKey,
      dailyTotal: amount,
      monthlyTotal: 0,
    },
  });

  // Compute month-to-date sum and write back to today's record for convenience
  const monthSum = await prisma.revenueStats.aggregate({
    _sum: { dailyTotal: true },
    where: { month: monthKey },
  });
  const mtd = monthSum._sum.dailyTotal || 0;

  await prisma.revenueStats.update({
    where: { day },
    data: { monthlyTotal: mtd },
  });

  return { day, month: monthKey, dailyTotal: today.dailyTotal + amount, monthlyTotal: mtd };
}
