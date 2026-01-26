import { client } from "../bot/client";

export async function addRoleToUser(guildId: string, userId: string, roleId: string) {
  const guild = await client.guilds.fetch(guildId);
  const member = await guild.members.fetch(userId);
  await member.roles.add(roleId);
}

export async function removeRoleFromUser(guildId: string, userId: string, roleId: string) {
  const guild = await client.guilds.fetch(guildId);
  const member = await guild.members.fetch(userId);
  await member.roles.remove(roleId);
}
