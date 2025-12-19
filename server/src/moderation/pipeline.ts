import { db } from "../db";
import { FastRuleEngine } from "./fastRules";
import { judgeMessage } from "./aiJudge";
import { ContextManager } from "./contextManager";
import { StrikeManager } from "./strikes";
import { MessageEvent, DeterministicDecision, ModerationAction } from "../types";
import { getVisualContext } from "../context/visualProvider";
import { getAudioContext } from "../context/audioProvider";
import { loadSettings } from "../settings";
import { loadProfile } from "../profile";
import { banUser, deleteMessage, timeoutUser } from "../twitch/helix";

export class ModerationPipeline {
  private settings = loadSettings();
  private profile = loadProfile();
  private fastRules = new FastRuleEngine(this.settings);
  private context = new ContextManager();
  private strikes = new StrikeManager();

  async handleMessage(event: MessageEvent) {
    this.context.addMessage(event);
    const messageId = this.persistMessage(event);
    const deterministic = this.fastRules.evaluate(event);
    let decision: DeterministicDecision | null = deterministic;

    if (!decision) {
      const visual = await getVisualContext();
      const audio = await getAudioContext();
      const aiDecision = await judgeMessage(
        event,
        this.context.getContext(event.channel_name),
        this.profile,
        this.strikes.getStrikes(event.channel_name, event.user_name).length,
        visual,
        audio,
        this.settings
      );
      decision = {
        action: aiDecision.action,
        confidence: aiDecision.confidence,
        reason: aiDecision.reason,
        timeout_seconds: aiDecision.timeout_seconds ?? undefined,
        category: "ai",
      };

      if (aiDecision.action === "escalate") {
        if (this.settings.strictness >= 70) {
          decision.action = "delete";
          decision.reason = `${decision.reason} (escalated to delete due to strictness)`;
        } else {
          decision.action = "allow";
          decision.reason = `${decision.reason} (needs review)`;
        }
      }
    }

    decision = this.strikes.applyEscalation(decision, event.channel_name, event.user_name, this.profile);
    const decisionId = this.persistDecision(messageId, decision);
    this.executeAction(decision, decisionId, event);
    return decision;
  }

  private persistMessage(event: MessageEvent) {
    const stmt = db.prepare(
      `INSERT INTO messages (channel_name, channel_id, user_name, display_name, user_id, message, timestamp, mod, broadcaster, message_id)
       VALUES (@channel_name, @channel_id, @user_name, @display_name, @user_id, @message, @timestamp, @mod, @broadcaster, @message_id)`
    );
    const result = stmt.run(event);
    return Number(result.lastInsertRowid);
  }

  private persistDecision(messageId: number, decision: DeterministicDecision) {
    const stmt = db.prepare(
      `INSERT INTO decisions (message_id, action, reason, confidence, category, created_at)
       VALUES (@messageId, @action, @reason, @confidence, @category, @created_at)`
    );
    const result = stmt.run({
      messageId,
      action: decision.action,
      reason: decision.reason,
      confidence: decision.confidence,
      category: decision.category,
      created_at: Date.now(),
    });
    return Number(result.lastInsertRowid);
  }

  private logAction(decisionId: number, action: ModerationAction, status: string, details?: string) {
    db.prepare(
      `INSERT INTO actions (decision_id, action, status, details, created_at) VALUES (@decisionId, @action, @status, @details, @created_at)`
    ).run({
      decisionId,
      action,
      status,
      details: details ?? "",
      created_at: Date.now(),
    });
  }

  private executeAction(decision: DeterministicDecision, decisionId: number, event: MessageEvent) {
    if (decision.action === "allow") {
      this.logAction(decisionId, decision.action, "skipped", "Allowed by rules");
      return;
    }

    if (decision.action === "delete" && event.message_id) {
      deleteMessage(event.channel_id ?? "", event.message_id);
      this.logAction(decisionId, decision.action, "queued", "Delete requested");
    } else if (decision.action === "delete" && !event.message_id) {
      const seconds = decision.timeout_seconds ?? 30;
      timeoutUser(event.channel_id ?? "", event.user_id ?? "", seconds, decision.reason);
      this.logAction(decisionId, "timeout", "queued", "Delete not possible; timed out");
    } else if (decision.action === "timeout") {
      const seconds = decision.timeout_seconds ?? 300;
      timeoutUser(event.channel_id ?? "", event.user_id ?? "", seconds, decision.reason);
      this.logAction(decisionId, decision.action, "queued", `Timeout for ${seconds}s`);
    } else if (decision.action === "ban") {
      banUser(event.channel_id ?? "", event.user_id ?? "", decision.reason);
      this.logAction(decisionId, decision.action, "queued", "Ban requested");
    } else if (decision.action === "escalate") {
      this.logAction(decisionId, decision.action, "logged", "Escalated for review");
    }
  }
}
