export type ModerationAction = "allow" | "delete" | "timeout" | "ban" | "escalate";

export interface MessageEvent {
  channel_name: string;
  channel_id?: string;
  user_name: string;
  display_name?: string;
  user_id?: string;
  message: string;
  timestamp: number;
  mod?: boolean;
  broadcaster?: boolean;
  message_id?: string;
}

export interface DeterministicDecision {
  action: ModerationAction;
  reason: string;
  category: string;
  confidence: number;
  timeout_seconds?: number | null;
}

export interface ProfilePolicy {
  decision: ModerationAction;
  depends_triggers?: string[];
}

export interface ModerationProfile {
  strictness: number;
  action_style: "lenient" | "balanced" | "strict";
  policies: {
    profanity: ProfilePolicy;
    slurs: ProfilePolicy;
    sexual_about_streamer: ProfilePolicy;
    sexual_about_others: ProfilePolicy;
    roasting: ProfilePolicy;
    body_comments: ProfilePolicy;
    creepy_parasocial: ProfilePolicy;
    spam_links_caps: ProfilePolicy;
  };
}

export interface VisualContext {
  scene_type: "reaction" | "gameplay" | "irl" | "streamer_cam" | null;
  sexual_risk: "low" | "high" | null;
  on_camera: boolean | null;
  target_is_streamer: boolean | null;
  notes: string | null;
}

export interface AudioContext {
  transcript: string | null;
  cue_chill: boolean | null;
  cue_stop: boolean | null;
}
