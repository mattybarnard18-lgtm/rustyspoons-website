import { prisma } from "../db/prisma";

export async function getProductById(productId: string) {
  return prisma.product.findUnique({ where: { id: productId } });
}

export async function listProducts() {
  return prisma.product.findMany({ orderBy: { createdAt: "desc" } });
}

/**
 * List active products for the public store API.
 * Orders by type then price, and returns only public fields.
 */
export async function listActiveProductsOrdered() {
  return prisma.product.findMany({
    where: { active: true },
    orderBy: [
      { type: "asc" },
      { price: "asc" },
    ],
    select: {
      id: true,
      name: true,
      type: true,
      price: true,
      durationDays: true,
    },
  });
}
