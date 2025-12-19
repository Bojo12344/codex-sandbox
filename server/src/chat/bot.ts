import tmi from "tmi.js";
import { config } from "../config";
import { ModerationPipeline } from "../moderation/pipeline";
import { MessageEvent } from "../types";

export class TwitchBot {
  private client: tmi.Client;
  constructor(private pipeline: ModerationPipeline) {
    this.client = new tmi.Client({
      options: { debug: false },
      connection: { reconnect: true, secure: true },
      identity: { username: config.botUsername, password: config.botOAuth },
      channels: [config.channelName],
    });
  }

  async start() {
    await this.client.connect();
    this.client.on("message", (channel, tags, message, self) => {
      if (self) return;
      const event: MessageEvent = {
        channel_name: channel.replace("#", ""),
        channel_id: tags["room-id"],
        user_name: tags.username ?? "unknown",
        display_name: tags["display-name"],
        user_id: tags["user-id"],
        message,
        timestamp: Date.now(),
        mod: Boolean(tags.mod),
        broadcaster: tags.badges?.broadcaster === "1",
        message_id: tags.id,
      };
      void this.pipeline.handleMessage(event);
    });
  }
}
