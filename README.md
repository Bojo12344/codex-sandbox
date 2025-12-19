# Twitch AI Moderator MVP

## Setup
1. Install Node.js 20+.
2. Run `npm install` at the repo root to install workspaces.
3. Copy `.env.example` to `.env` (and optionally `server/.env.example` to `server/.env`) and fill values.
4. Ensure the SQLite database path in `DATABASE_PATH` is writable.

## Twitch Setup
- Create a Twitch Developer application and note the client ID/secret.
- Create a bot account and generate an OAuth token with scopes:
  - `chat:read`
  - `chat:edit`
  - `moderator:manage:banned_users`
  - `moderator:manage:chat_messages`
- Make the bot a moderator in your channel.
- Set `TWITCH_BROADCASTER_ID` to your channel ID.

## Running
- `npm run dev` to start both server and dashboard.
- Server listens on `SERVER_PORT` (default 4000); dashboard on `DASHBOARD_PORT`/Next default 3000.

## Testing
- `npm test` runs server unit tests.
- Send Twitch chat messages to see moderation logs populate.
- Use the dashboard sandbox page to test judgments without Twitch.

## Troubleshooting
- OAuth errors: ensure the token includes required scopes and begins with `oauth:`.
- Missing message deletion: Twitch IRC may omit `message_id`; the bot will timeout instead.
- Rate limits: actions are queued with basic backoff; reduce action frequency or strictness if limits occur.
