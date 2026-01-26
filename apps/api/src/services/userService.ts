import { prisma } from "../db/prisma";

/**
 * Ensure a user exists for the given Discord ID.
 * Returns the user record.
 */
export async function ensureUserByDiscordId(discordId: string) {
  const existing = await prisma.user.findUnique({ where: { discordId } });
  if (existing) return existing;
  return prisma.user.create({ data: { discordId } });
}

/**
 * Link a SteamID64 to a Discord user.
 */
export async function linkSteam(discordId: string, steamId: string) {
  const user = await ensureUserByDiscordId(discordId);
  return prisma.user.update({ where: { id: user.id }, data: { steamId } });
}

/** Get a user by Discord ID (or null if missing). */
export async function getUserByDiscordId(discordId: string) {
  return prisma.user.findUnique({ where: { discordId } });
}
