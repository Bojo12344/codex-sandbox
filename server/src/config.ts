import dotenv from "dotenv";

dotenv.config();

export const config = {
  botUsername: process.env.BOT_USERNAME ?? "",
  botOAuth: process.env.BOT_OAUTH ?? "",
  channelName: process.env.CHANNEL_NAME ?? "",
  twitchClientId: process.env.TWITCH_CLIENT_ID ?? "",
  twitchClientSecret: process.env.TWITCH_CLIENT_SECRET ?? "",
  twitchBroadcasterId: process.env.TWITCH_BROADCASTER_ID ?? "",
  openaiApiKey: process.env.OPENAI_API_KEY ?? "",
  adminPassword: process.env.ADMIN_PASSWORD ?? "",
  databasePath: process.env.DATABASE_PATH ?? "./moderator.db",
  enableVisual: (process.env.ENABLE_VISUAL_CONTEXT ?? "false").toLowerCase() === "true",
  enableAudio: (process.env.ENABLE_AUDIO_CONTEXT ?? "false").toLowerCase() === "true",
  serverPort: Number(process.env.SERVER_PORT ?? 4000),
};

export function requireConfig() {
  const missing: string[] = [];
  if (!config.botUsername) missing.push("BOT_USERNAME");
  if (!config.botOAuth) missing.push("BOT_OAUTH");
  if (!config.channelName) missing.push("CHANNEL_NAME");
  if (!config.twitchClientId) missing.push("TWITCH_CLIENT_ID");
  if (!config.twitchClientSecret) missing.push("TWITCH_CLIENT_SECRET");
  if (!config.twitchBroadcasterId) missing.push("TWITCH_BROADCASTER_ID");
  if (!config.openaiApiKey) missing.push("OPENAI_API_KEY");
  if (!config.adminPassword) missing.push("ADMIN_PASSWORD");
  if (missing.length) {
    console.warn(`Missing configuration values: ${missing.join(", ")}`);
  }
}
