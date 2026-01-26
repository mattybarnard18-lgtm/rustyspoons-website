import dotenv from "dotenv";
dotenv.config();

export const env = {
  PORT: Number(process.env.PORT || 4000),
  DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID || "",
  DISCORD_CLIENT_SECRET: process.env.DISCORD_CLIENT_SECRET || "",
  DISCORD_BOT_TOKEN: process.env.DISCORD_BOT_TOKEN || "",
  DISCORD_GUILD_ID: process.env.DISCORD_GUILD_ID || "",
  DISCORD_REDIRECT_URI: process.env.DISCORD_REDIRECT_URI || "http://localhost:4000/auth/discord/callback",
  SCHEDULER_INTERVAL_MS: Number(process.env.SCHEDULER_INTERVAL_MS || 60000),
  DATABASE_URL: process.env.DATABASE_URL || "",
  API_SIGNING_SECRET: process.env.API_SIGNING_SECRET || "",
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || "",
  RCON_HOST: process.env.RCON_HOST || "",
  RCON_PORT: Number(process.env.RCON_PORT || 0),
  RCON_PASSWORD: process.env.RCON_PASSWORD || "",
  ENABLE_RCON_GRANTS: ["true", "1", "yes"].includes(String(process.env.ENABLE_RCON_GRANTS || "false").toLowerCase()),
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  AUTH_COOKIE_SECRET: process.env.AUTH_COOKIE_SECRET || "",
};
