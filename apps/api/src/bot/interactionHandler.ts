import { ChatInputCommandInteraction } from "discord.js";
import { linkSteamHandler } from "./commands/linkSteam";
import { syncRoleHandler } from "./commands/syncRole";
import { verifyPurchaseHandler } from "./commands/verifyPurchase";

export async function handleInteraction(interaction: ChatInputCommandInteraction) {
  const name = interaction.commandName;
  switch (name) {
    case "linksteam":
      return linkSteamHandler(interaction);
    case "syncrole":
      return syncRoleHandler(interaction);
    case "verifypurchase":
      return verifyPurchaseHandler(interaction);
    default:
      return interaction.reply({ content: "Unknown command.", ephemeral: true });
  }
}
