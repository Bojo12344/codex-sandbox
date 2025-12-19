import { config } from "../config";

type HelixJob =
  | { type: "delete"; channelId: string; messageId: string }
  | { type: "timeout"; broadcasterId: string; userId: string; seconds: number; reason: string }
  | { type: "ban"; broadcasterId: string; userId: string; reason: string };

class ActionQueue {
  private queue: HelixJob[] = [];
  private running = false;

  enqueue(job: HelixJob) {
    this.queue.push(job);
    if (!this.running) {
      this.running = true;
      void this.process();
    }
  }

  private async process() {
    while (this.queue.length) {
      const job = this.queue.shift()!;
      try {
        await this.execute(job);
      } catch (error) {
        console.error("Helix job failed", error);
      }
      await new Promise((resolve) => setTimeout(resolve, 500)); // basic backoff
    }
    this.running = false;
  }

  private async execute(job: HelixJob) {
    const token = config.botOAuth.replace("oauth:", "");
    const headers = {
      Authorization: `Bearer ${token}`,
      "Client-Id": config.twitchClientId,
      "Content-Type": "application/json",
    };

    if (job.type === "delete") {
      // Placeholder: Helix delete message endpoint details may vary; isolated here.
      const url = `https://api.twitch.tv/helix/moderation/chat?placeholder_delete`; // TODO: replace with exact Helix endpoint.
      await fetch(url, {
        method: "DELETE",
        headers,
        body: JSON.stringify({ message_id: job.messageId, broadcaster_id: job.channelId, moderator_id: config.twitchBroadcasterId }),
      });
    } else if (job.type === "timeout") {
      const url = `https://api.twitch.tv/helix/moderation/bans`;
      await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          data: {
            user_id: job.userId,
            duration: job.seconds,
            reason: job.reason,
          },
          broadcaster_id: job.broadcasterId,
          moderator_id: config.twitchBroadcasterId,
        }),
      });
    } else if (job.type === "ban") {
      const url = `https://api.twitch.tv/helix/moderation/bans`;
      await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          data: {
            user_id: job.userId,
            reason: job.reason,
          },
          broadcaster_id: job.broadcasterId,
          moderator_id: config.twitchBroadcasterId,
        }),
      });
    }
  }
}

const queue = new ActionQueue();

export function deleteMessage(channelId: string, messageId: string) {
  queue.enqueue({ type: "delete", channelId, messageId });
}

export function timeoutUser(broadcasterId: string, userId: string, seconds: number, reason: string) {
  queue.enqueue({ type: "timeout", broadcasterId, userId, seconds, reason });
}

export function banUser(broadcasterId: string, userId: string, reason: string) {
  queue.enqueue({ type: "ban", broadcasterId, userId, reason });
}
