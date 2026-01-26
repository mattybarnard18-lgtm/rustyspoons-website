import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { addRoleToUser } from "../../services/discordRoleService";
import { env } from "../../env";

export const syncRoleCommand = new SlashCommandBuilder()
  .setName("syncrole")
  .setDescription("Sync a purchased role to your account")
  .addStringOption((opt) =>
    opt
      .setName("roleid")
      .setDescription("Discord Role ID to add")
      .setRequired(true)
  );

export async function syncRoleHandler(interaction: ChatInputCommandInteraction) {
  const roleId = interaction.options.getString("roleid", true);
  const guildId = env.DISCORD_GUILD_ID || interaction.guildId;
  if (!guildId) {
    return interaction.reply({ content: "Guild ID is not configured.", ephemeral: true });
  }

  try {
    await addRoleToUser(guildId, interaction.user.id, roleId);
    await interaction.reply({ content: `Role synced successfully.`, ephemeral: true });
  } catch (err: any) {
    await interaction.reply({ content: `Failed: ${err?.message || "Unknown"}`, ephemeral: true });
  }
}
