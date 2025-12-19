import { db } from "./db";
import { ModerationProfile } from "./types";

const defaultProfile: ModerationProfile = {
  strictness: 50,
  action_style: "balanced",
  policies: {
    profanity: { decision: "delete", depends_triggers: [] },
    slurs: { decision: "ban", depends_triggers: [] },
    sexual_about_streamer: { decision: "timeout", depends_triggers: [] },
    sexual_about_others: { decision: "delete", depends_triggers: [] },
    roasting: { decision: "depends", depends_triggers: [] },
    body_comments: { decision: "depends", depends_triggers: [] },
    creepy_parasocial: { decision: "timeout", depends_triggers: [] },
    spam_links_caps: { decision: "delete", depends_triggers: [] },
  },
};

export function loadProfile(): ModerationProfile {
  const row = db.prepare("SELECT data FROM profiles WHERE id = 1").get() as { data?: string } | undefined;
  if (row?.data) {
    try {
      return { ...defaultProfile, ...JSON.parse(row.data) };
    } catch (error) {
      console.error("Failed to parse profile", error);
    }
  }
  saveProfile(defaultProfile);
  return defaultProfile;
}

export function saveProfile(profile: ModerationProfile) {
  const stmt = db.prepare("INSERT INTO profiles (id, data) VALUES (1, @data) ON CONFLICT(id) DO UPDATE SET data=@data");
  stmt.run({ data: JSON.stringify(profile) });
}
