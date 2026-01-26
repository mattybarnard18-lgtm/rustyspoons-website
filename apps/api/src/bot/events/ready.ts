import { Client } from "discord.js";

/**
 * Ready event: fires when the bot is logged in and ready.
 */
export function registerReadyEvent(client: Client) {
  client.once("ready", (c) => {
    console.log(`[BOT] Ready as ${c.user.tag}`);
  });
}
