import { config, requireConfig } from "./config";
import { ModerationPipeline } from "./moderation/pipeline";
import { createServer } from "./api/server";
import { TwitchBot } from "./chat/bot";

requireConfig();

async function main() {
  const pipeline = new ModerationPipeline();
  const app = createServer(pipeline);
  app.listen(config.serverPort, () => {
    console.log(`API listening on ${config.serverPort}`);
  });

  const bot = new TwitchBot(pipeline);
  await bot.start();
  console.log("Twitch bot connected");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
