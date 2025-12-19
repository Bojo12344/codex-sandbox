import { DeterministicDecision, MessageEvent } from "../types";
import { Settings } from "../settings";

function hasLink(message: string) {
  return /(https?:\/\/|www\.)/i.test(message);
}

function capsRatio(message: string) {
  const letters = message.replace(/[^a-z]/gi, "");
  if (!letters.length) return 0;
  const caps = letters.replace(/[^A-Z]/g, "");
  return caps.length / letters.length;
}

export class FastRuleEngine {
  private messageHistory: Map<string, MessageEvent[]> = new Map();

  constructor(private settings: Settings) {}

  trackMessage(event: MessageEvent) {
    const list = this.messageHistory.get(event.user_name) ?? [];
    list.push(event);
    const cutoff = Date.now() - this.settings.repeat_window_seconds * 1000;
    this.messageHistory.set(event.user_name, list.filter((m) => m.timestamp >= cutoff));
  }

  evaluate(event: MessageEvent): DeterministicDecision | null {
    if (!this.settings.allow_links && hasLink(event.message)) {
      return { action: "delete", reason: "Links are not allowed", category: "links", confidence: 1.0 };
    }

    if (capsRatio(event.message) >= this.settings.caps_threshold) {
      return { action: "delete", reason: "Excessive capitalization", category: "caps", confidence: 1.0 };
    }

    const history = this.messageHistory.get(event.user_name) ?? [];
    if (history.some((m) => m.message === event.message)) {
      return { action: "timeout", reason: "Repeated message", category: "repeat", confidence: 1.0, timeout_seconds: 30 };
    }

    const rateWindow = Date.now() - this.settings.rate_limit_window * 1000;
    const recent = history.filter((m) => m.timestamp >= rateWindow);
    if (recent.length >= this.settings.rate_limit_count) {
      return { action: "timeout", reason: "Rate limited", category: "rate_limit", confidence: 1.0, timeout_seconds: 60 };
    }

    if (this.settings.blocked_words.length) {
      const lower = event.message.toLowerCase();
      for (const word of this.settings.blocked_words) {
        if (lower.includes(word.toLowerCase())) {
          return { action: "delete", reason: `Blocked word: ${word}`, category: "blocked_word", confidence: 1.0 };
        }
      }
    }

    this.trackMessage(event);
    return null;
  }
}
