import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { linkSteam } from "../../services/userService";

// Slash command definition used by the registration script.
export const linkSteamCommand = new SlashCommandBuilder()
  .setName("linksteam")
  .setDescription("Link your SteamID to your Discord account")
  .addStringOption((opt) =>
    opt
      .setName("steamid")
      .setDescription("Your 17-digit SteamID64")
      .setRequired(true)
  );

export async function linkSteamHandler(interaction: ChatInputCommandInteraction) {
  const steamId = interaction.options.getString("steamid", true);
  // TODO: Validate SteamID64 format more robustly
  try {
    await linkSteam(interaction.user.id, steamId);
    await interaction.reply({
      content: `Linked SteamID ${steamId} to Discord user <@${interaction.user.id}>`,
      ephemeral: true,
    });
  } catch (err: any) {
    await interaction.reply({ content: `Failed to link: ${err?.message || "Unknown error"}`, ephemeral: true });
  }
}
