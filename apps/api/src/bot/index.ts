import { client } from "./client";
import { env } from "../env";
import { Events, Interaction } from "discord.js";
import { handleInteraction } from "./interactionHandler";
import { registerEvents } from "./events";

export async function initBot() {
  if (!env.DISCORD_BOT_TOKEN) {
    console.warn("[BOT] DISCORD_BOT_TOKEN is missing. Bot will not start.");
    return;
  }

  client.once(Events.ClientReady, (readyClient) => {
    console.log(`[BOT] Logged in as ${readyClient.user.tag}`);
  });

  // Register event handlers
  registerEvents(client);

  client.on(Events.InteractionCreate, async (interaction: Interaction) => {
    if (!interaction.isChatInputCommand()) return;
    try {
      await handleInteraction(interaction);
    } catch (err: any) {
      console.error("[BOT] Interaction error:", err);
      if (interaction.isRepliable()) {
        await interaction.reply({ content: "Something went wrong.", ephemeral: true }).catch(() => {});
      }
    }
  });

  await client.login(env.DISCORD_BOT_TOKEN);
}
