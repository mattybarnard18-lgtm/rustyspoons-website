import { PrismaClient, ProductType } from "@prisma/client";

/**
 * Prisma seed script for RustySpoons products.
 * - Populates example VIP and kit products
 * - Discord role IDs are specified only here (seed data), never hardcoded elsewhere.
 * - Replace placeholder role IDs with your actual Discord role IDs.
 */
const prisma = new PrismaClient();

async function main() {
  // Example products — replace roleId values with real Discord role IDs
  const products = [
    {
      id: "vip-monthly",
      name: "VIP Monthly",
      type: ProductType.VIP,
      price: 999, // £9.99 in pence as example
      durationDays: 30,
      roleId: "123456789012345678", // TODO: replace with real VIP role ID
    },
    {
      id: "vip-quarterly",
      name: "VIP Quarterly",
      type: ProductType.VIP,
      price: 2499, // £24.99
      durationDays: 90,
      roleId: "123456789012345678", // TODO: replace with real VIP role ID
    },
    {
      id: "kit-starter",
      name: "Starter Kit",
      type: ProductType.KIT,
      price: 399, // £3.99
      durationDays: null, // permanent entitlement
      roleId: null, // kits may not require a role; entitlement handled via RCON in purchase flow
    },
    {
      id: "kit-elite",
      name: "Elite Kit",
      type: ProductType.KIT,
      price: 1299,
      durationDays: null,
      roleId: null,
    },
    {
      id: "item-skinpack",
      name: "Skin Pack",
      type: ProductType.ITEM,
      price: 599,
      durationDays: null,
      roleId: null,
    },
    // Example/testing product demonstrating optional RCON grants.
    // NOTE: This is a NON-DESTRUCTIVE example command using Rust's `say`.
    // Replace `rconCommandTemplate` with your REAL plugin command syntax (e.g., from a kits/VIP plugin).
    // Do NOT enable ENABLE_RCON_GRANTS in production until you have validated commands.
    // Token `{discordId}` is sanitized and comes from OAuth / Stripe metadata; never user-supplied.
    {
      id: "rcon-test",
      name: "RCON Grant Test",
      type: ProductType.ITEM,
      price: 99, // £0.99 test item
      durationDays: null,
      roleId: null,
      rconCommandTemplate: 'say "[RustySpoons] Entitlement processed for {discordId}"',
    },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        name: p.name,
        type: p.type,
        price: p.price,
        durationDays: p.durationDays,
        roleId: p.roleId ?? null,
      },
      create: {
        id: p.id,
        name: p.name,
        type: p.type,
        price: p.price,
        durationDays: p.durationDays,
        roleId: p.roleId ?? null,
      },
    });
  }

  console.log("Seeded products: ", products.map((p) => p.id).join(", "));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
