import { MessageEvent } from "../types";

export class ContextManager {
  private context: Map<string, MessageEvent[]> = new Map();
  constructor(private limit = 20) {}

  addMessage(event: MessageEvent) {
    const list = this.context.get(event.channel_name) ?? [];
    list.push(event);
    const trimmed = list.slice(-this.limit);
    this.context.set(event.channel_name, trimmed);
  }

  getContext(channel: string) {
    return this.context.get(channel) ?? [];
  }
}
