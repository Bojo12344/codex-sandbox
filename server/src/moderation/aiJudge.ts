import OpenAI from "openai";
import { z } from "zod";
import { config } from "../config";
import { MessageEvent, ModerationAction, ModerationProfile } from "../types";
import { Settings } from "../settings";

const decisionSchema = z.object({
  action: z.enum(["allow", "delete", "timeout", "ban", "escalate"]),
  confidence: z.number(),
  reason: z.string(),
  timeout_seconds: z.number().nullable(),
});

export type AiDecision = z.infer<typeof decisionSchema>;

const openai = new OpenAI({ apiKey: config.openaiApiKey });

function fallbackDecision(strictness: number): AiDecision {
  return {
    action: strictness >= 70 ? "delete" : "allow",
    confidence: 0.1,
    reason: "AI output invalid; fallback decision",
    timeout_seconds: null,
  };
}

function buildPrompt(
  message: MessageEvent,
  context: MessageEvent[],
  profile: ModerationProfile,
  strikes: number,
  visual: unknown,
  audio: unknown,
  settings: Settings
) {
  return `You are a Twitch moderation AI. Given message and context, respond ONLY with JSON.
Strictness: ${profile.strictness} (${profile.action_style})
Settings strictness: ${settings.strictness}
User strikes: ${strikes}
Message: ${message.user_name}: ${message.message}
Recent context (latest last):
${context.map((m) => `${m.user_name}: ${m.message}`).join("\n")}
Profile policies: ${JSON.stringify(profile.policies)}
Visual context: ${JSON.stringify(visual)}
Audio context: ${JSON.stringify(audio)}

Return JSON only with keys action|confidence|reason|timeout_seconds.`;
}

export async function judgeMessage(
  message: MessageEvent,
  context: MessageEvent[],
  profile: ModerationProfile,
  strikes: number,
  visual: unknown,
  audio: unknown,
  settings: Settings
): Promise<AiDecision> {
  const prompt = buildPrompt(message, context, profile, strikes, visual, audio, settings);
  try {
    const completion = await openai.responses.create({
      model: "gpt-4o-mini",
      input: prompt,
    });
    const raw = completion.output[0]?.content[0]?.text ?? "";
    const parsed = decisionSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return fallbackDecision(profile.strictness);
    }
    return parsed.data;
  } catch (error) {
    console.error("AI moderation failed", error);
    return fallbackDecision(profile.strictness);
  }
}

export { decisionSchema, fallbackDecision };
