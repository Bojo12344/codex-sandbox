import { describe, expect, it } from "vitest";
import { decisionSchema, fallbackDecision } from "../src/moderation/aiJudge";

describe("AI judge validation", () => {
  it("parses valid decision", () => {
    const input = {
      action: "delete",
      confidence: 0.9,
      reason: "harassment",
      timeout_seconds: null,
    };
    const parsed = decisionSchema.safeParse(input);
    expect(parsed.success).toBe(true);
  });

  it("falls back on invalid decision", () => {
    const fallback = fallbackDecision(20);
    expect(fallback.action).toBe("allow");
  });

  it("falls back to delete when strict", () => {
    const fallback = fallbackDecision(80);
    expect(fallback.action).toBe("delete");
  });
});
