import { Client } from "discord.js";
import { registerReadyEvent } from "./ready";

export function registerEvents(client: Client) {
  registerReadyEvent(client);
}
