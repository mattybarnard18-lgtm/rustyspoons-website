import { REST, Routes } from "discord.js";
import { env } from "../env";
import { linkSteamCommand } from "./commands/linkSteam";
import { syncRoleCommand } from "./commands/syncRole";
import { verifyPurchaseCommand } from "./commands/verifyPurchase";

async function main() {
  if (!env.DISCORD_CLIENT_ID || !env.DISCORD_BOT_TOKEN) {
    console.error("Missing DISCORD_CLIENT_ID or DISCORD_BOT_TOKEN env.");
    process.exit(1);
  }

  const rest = new REST({ version: "10" }).setToken(env.DISCORD_BOT_TOKEN);
  const commands = [linkSteamCommand, syncRoleCommand, verifyPurchaseCommand].map((c) => c.toJSON());

  try {
    if (env.DISCORD_GUILD_ID) {
      await rest.put(Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_GUILD_ID), { body: commands });
      console.log("[BOT] Registered guild commands.");
    } else {
      await rest.put(Routes.applicationCommands(env.DISCORD_CLIENT_ID), { body: commands });
      console.log("[BOT] Registered global commands.");
    }
  } catch (err) {
    console.error("[BOT] Command registration error:", err);
  }
}

main();
