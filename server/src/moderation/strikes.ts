import { db } from "../db";
import { DeterministicDecision } from "../types";
import { Settings } from "../settings";
import { ModerationProfile } from "../types";

export class StrikeManager {
  constructor(private decayDays = 30) {}

  addStrike(channel: string, user: string, category: string) {
    db.prepare(
      "INSERT INTO strikes (channel_name, user_name, category, created_at) VALUES (@channel, @user, @category, @ts)"
    ).run({ channel, user, category, ts: Date.now() });
  }

  getStrikes(channel: string, user: string) {
    const cutoff = Date.now() - this.decayDays * 24 * 3600 * 1000;
    db.prepare("DELETE FROM strikes WHERE created_at < ?").run(cutoff);
    const rows = db
      .prepare("SELECT * FROM strikes WHERE channel_name = ? AND user_name = ? ORDER BY created_at DESC")
      .all(channel, user) as { category: string; created_at: number }[];
    return rows;
  }

  applyEscalation(
    decision: DeterministicDecision,
    channel: string,
    user: string,
    profile: ModerationProfile
  ): DeterministicDecision {
    if (decision.action === "allow") return decision;

    this.addStrike(channel, user, decision.category);
    const strikes = this.getStrikes(channel, user).length;

    let escalated: DeterministicDecision = { ...decision };
    const style = profile.action_style;

    if (style === "lenient") {
      if (strikes >= 5) escalated.action = "ban";
      else if (strikes >= 2) escalated.action = "timeout";
    } else if (style === "balanced") {
      if (strikes >= 3) escalated.action = "ban";
      else if (strikes >= 1) escalated.action = "timeout";
    } else if (style === "strict") {
      if (strikes >= 2) escalated.action = "ban";
      else escalated.action = "timeout";
    }

    if (escalated.action === "timeout" && !escalated.timeout_seconds) {
      escalated.timeout_seconds = 300;
    }
    return escalated;
  }
}
