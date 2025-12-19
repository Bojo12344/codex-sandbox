import express from "express";
import { ModerationPipeline } from "../moderation/pipeline";
import { loadSettings, saveSettings } from "../settings";
import { loadProfile, saveProfile } from "../profile";
import { db } from "../db";
import { config } from "../config";
import { MessageEvent } from "../types";

export function createServer(pipeline: ModerationPipeline) {
  const app = express();
  app.use(express.json());

  function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
    const header = req.headers["x-admin-password"];
    if (header !== config.adminPassword) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    next();
  }

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  app.get("/api/logs", (req, res) => {
    const { cursor, limit = 50, action, username } = req.query;
    const params: unknown[] = [];
    let where = "1=1";
    if (cursor) {
      where += " AND decisions.id < ?";
      params.push(Number(cursor));
    }
    if (action) {
      where += " AND decisions.action = ?";
      params.push(String(action));
    }
    if (username) {
      where += " AND messages.user_name = ?";
      params.push(String(username));
    }
    const rows = db
      .prepare(
        `SELECT decisions.id as decision_id, messages.*, decisions.action, decisions.reason, decisions.confidence, decisions.category, decisions.created_at
         FROM decisions
         LEFT JOIN messages ON messages.id = decisions.message_id
         WHERE ${where}
         ORDER BY decisions.id DESC
         LIMIT ?`
      )
      .all(...params, Number(limit));
    res.json({ data: rows });
  });

  app.get("/api/settings", (_req, res) => {
    res.json(loadSettings());
  });

  app.post("/api/settings", requireAdmin, (req, res) => {
    saveSettings(req.body);
    res.json({ ok: true });
  });

  app.get("/api/profile", (_req, res) => {
    res.json(loadProfile());
  });

  app.post("/api/profile", requireAdmin, (req, res) => {
    saveProfile(req.body);
    res.json({ ok: true });
  });

  app.post("/api/sandbox/judge", requireAdmin, async (req, res) => {
    const { message, user_name = "sandbox_user" } = req.body;
    if (!message) return res.status(400).json({ error: "message required" });
    const fakeEvent: MessageEvent = {
      channel_name: "sandbox",
      user_name,
      message,
      timestamp: Date.now(),
    };
    const decision = await pipeline.handleMessage(fakeEvent);
    res.json(decision);
  });

  return app;
}
