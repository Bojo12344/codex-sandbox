import { db } from "./db";

export interface Settings {
  strictness: number;
  allow_links: boolean;
  caps_threshold: number;
  repeat_window_seconds: number;
  rate_limit_count: number;
  rate_limit_window: number;
  blocked_words: string[];
  escalate_on_ai: boolean;
}

const defaultSettings: Settings = {
  strictness: 50,
  allow_links: false,
  caps_threshold: 0.7,
  repeat_window_seconds: 30,
  rate_limit_count: 5,
  rate_limit_window: 10,
  blocked_words: ["slur1", "slur2"],
  escalate_on_ai: true,
};

export function loadSettings(): Settings {
  const row = db.prepare("SELECT data FROM settings WHERE id = 1").get() as { data?: string } | undefined;
  if (row?.data) {
    try {
      return { ...defaultSettings, ...JSON.parse(row.data) };
    } catch (error) {
      console.error("Failed to parse settings", error);
    }
  }
  saveSettings(defaultSettings);
  return defaultSettings;
}

export function saveSettings(settings: Settings) {
  const stmt = db.prepare("INSERT INTO settings (id, data) VALUES (1, @data) ON CONFLICT(id) DO UPDATE SET data=@data");
  stmt.run({ data: JSON.stringify(settings) });
}
