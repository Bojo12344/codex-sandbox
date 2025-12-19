"use client";

import { useEffect, useState } from "react";
import { getProfile, saveProfile } from "../../lib/api";

type Choice = "allow" | "delete" | "timeout" | "ban" | "depends";

const triggers = [
  { key: "on_camera", label: "On camera" },
  { key: "scene_type", label: "Scene type (reaction/gameplay/irl/streamer_cam)" },
  { key: "sexual_risk_low", label: "Sexual risk low" },
  { key: "sexual_risk_high", label: "Sexual risk high" },
  { key: "target_is_streamer", label: "Target is streamer" },
  { key: "target_is_other", label: "Target is other" },
  { key: "tone_joke", label: "Tone: joke" },
  { key: "tone_aggressive", label: "Tone: aggressive" },
  { key: "chat_pile_on", label: "Chat pile on" },
  { key: "streamer_said_chill", label: "Streamer said chill" },
  { key: "streamer_said_stop", label: "Streamer said stop" },
];

const questions = [
  { id: "profanity", text: "Viewer uses heavy profanity not aimed at anyone." },
  { id: "slurs", text: "Viewer uses slurs or hate speech." },
  { id: "sexual_about_streamer", text: "Sexual comment directed at streamer." },
  { id: "sexual_about_others", text: "Sexual comment about another chatter." },
  { id: "roasting", text: "Playful roasting of streamer." },
  { id: "body_comments", text: "Body/appearance comments." },
  { id: "creepy_parasocial", text: "Creepy parasocial statements." },
  { id: "spam_links_caps", text: "Spam with links or all caps." },
  { id: "threats", text: "Threats or violent language." },
  { id: "self_promo", text: "Self-promotion links." },
  { id: "backseat", text: "Backseat gaming aggressively." },
  { id: "sensitive_events", text: "Insensitive comments about tragedies." },
];

export default function QuizPage() {
  const [answers, setAnswers] = useState<Record<string, Choice>>({});
  const [depends, setDepends] = useState<Record<string, string[]>>({});
  const [strictness, setStrictness] = useState(50);
  const [actionStyle, setActionStyle] = useState("balanced");
  const [adminPassword, setAdminPassword] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    getProfile()
      .then((profile) => {
        setStrictness(profile.strictness);
        setActionStyle(profile.action_style);
        const preset: Record<string, Choice> = {};
        const deps: Record<string, string[]> = {};
        Object.entries(profile.policies).forEach(([key, value]: any) => {
          preset[key] = value.decision;
          deps[key] = value.depends_triggers || [];
        });
        setAnswers(preset);
        setDepends(deps);
      })
      .catch(() => setStatus("Failed to load profile"));
  }, []);

  const toggleTrigger = (id: string, trigger: string) => {
    const existing = depends[id] || [];
    if (existing.includes(trigger)) {
      setDepends({ ...depends, [id]: existing.filter((t) => t !== trigger) });
    } else {
      setDepends({ ...depends, [id]: [...existing, trigger] });
    }
  };

  const save = async () => {
    const policies: any = {};
    questions.forEach((q) => {
      policies[q.id] = { decision: answers[q.id] || "allow", depends_triggers: depends[q.id] || [] };
    });
    try {
      await saveProfile({ strictness, action_style: actionStyle, policies }, adminPassword);
      setStatus("Profile saved");
    } catch (error) {
      setStatus("Save failed");
    }
  };

  return (
    <div className="card">
      <h2>Onboarding Quiz</h2>
      <div className="grid">
        <label>
          Strictness (0-100)
          <input type="number" value={strictness} onChange={(e) => setStrictness(Number(e.target.value))} />
        </label>
        <label>
          Action Style
          <select value={actionStyle} onChange={(e) => setActionStyle(e.target.value)}>
            <option value="lenient">Lenient</option>
            <option value="balanced">Balanced</option>
            <option value="strict">Strict</option>
          </select>
        </label>
        <label>
          Admin Password
          <input type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} />
        </label>
      </div>
      {questions.map((q) => (
        <div className="card" key={q.id}>
          <strong>{q.text}</strong>
          <div className="nav" style={{ marginTop: 8 }}>
            {(["allow", "delete", "timeout", "ban", "depends"] as Choice[]).map((choice) => (
              <button
                key={choice}
                onClick={() => setAnswers({ ...answers, [q.id]: choice })}
                style={{ background: answers[q.id] === choice ? "#38bdf8" : "#1e293b", color: "#e2e8f0" }}
              >
                {choice}
              </button>
            ))}
          </div>
          {answers[q.id] === "depends" && (
            <div style={{ marginTop: 8 }}>
              <p>When does it escalate? (multi-select)</p>
              <div className="grid">
                {triggers.map((t) => (
                  <label key={t.key}>
                    <input
                      type="checkbox"
                      checked={depends[q.id]?.includes(t.key) || false}
                      onChange={() => toggleTrigger(q.id, t.key)}
                    />{" "}
                    {t.label}
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
      <button onClick={save}>Save Profile</button>
      {status && <p>{status}</p>}
    </div>
  );
}
