"use client";

import { useEffect, useState } from "react";
import { getSettings, saveSettings } from "../../lib/api";

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [adminPassword, setAdminPassword] = useState("");
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    getSettings().then(setSettings).catch(() => setStatus("Failed to load settings"));
  }, []);

  const handleSave = async () => {
    try {
      await saveSettings(settings, adminPassword);
      setStatus("Saved");
    } catch (error) {
      setStatus("Save failed");
    }
  };

  if (!settings) return <div className="card">Loading...</div>;

  return (
    <div className="card">
      <h2>Settings</h2>
      <div className="grid">
        <label>
          Strictness
          <input type="number" value={settings.strictness} onChange={(e) => setSettings({ ...settings, strictness: Number(e.target.value) })} />
        </label>
        <label>
          Allow Links
          <select value={settings.allow_links ? "yes" : "no"} onChange={(e) => setSettings({ ...settings, allow_links: e.target.value === "yes" })}>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </label>
        <label>
          Caps Threshold (0-1)
          <input type="number" step="0.1" value={settings.caps_threshold} onChange={(e) => setSettings({ ...settings, caps_threshold: Number(e.target.value) })} />
        </label>
        <label>
          Rate Limit Count
          <input type="number" value={settings.rate_limit_count} onChange={(e) => setSettings({ ...settings, rate_limit_count: Number(e.target.value) })} />
        </label>
        <label>
          Rate Limit Window (s)
          <input type="number" value={settings.rate_limit_window} onChange={(e) => setSettings({ ...settings, rate_limit_window: Number(e.target.value) })} />
        </label>
        <label>
          Blocked Words (comma separated)
          <input
            type="text"
            value={settings.blocked_words.join(",")}
            onChange={(e) => setSettings({ ...settings, blocked_words: e.target.value.split(",").map((w: string) => w.trim()).filter(Boolean) })}
          />
        </label>
        <label>
          Admin Password
          <input type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} />
        </label>
      </div>
      <button onClick={handleSave} style={{ marginTop: 12 }}>Save</button>
      {status && <p>{status}</p>}
    </div>
  );
}
