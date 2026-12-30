# NEXUS Discord Bot

A dark purple and blue Discord server utility bot built with Discord.js v14. Slash commands only.

## Included commands
- `/purge amount` — delete 1–100 recent messages (Discord's 14-day bulk-delete limit applies).
- `/lock` and `/unlock` — prevent/allow regular members from sending messages in the current channel.
- `/protection type enabled` — enable or disable anti-spam, anti-link, and anti-raid join alerts.
- `/welcome channel message`, `/goodbye channel message`, `/autorole role`
- `/userinfo`, `/serverinfo`, `/avatar`, `/poll`, `/embed`, `/botstats`

All slash commands are restricted to Discord Administrators. Automated protections affect regular members after an administrator enables them.

## Setup
1. Install Node.js 18.17+.
2. Create a Discord application and bot in the Discord Developer Portal.
3. Enable the **Server Members Intent** and **Message Content Intent** if you want autorole/welcome and content-based protections.
4. Copy `.env.example` to `.env` and fill in the token, application ID, and optional test server ID.
5. Run `npm install`.
6. Run `npm run deploy` to register slash commands.
7. Run `npm start`.

Invite the bot with the `bot` and `applications.commands` scopes. Grant only the permissions it needs, including Manage Messages, Manage Channels, Moderate Members, View Channels, and Send Messages.

Never upload your real `.env` file or bot token to GitHub.

## Notes
Anti-spam uses a simple in-memory message window and a short timeout. Anti-link uses a basic URL matcher. Anti-raid reports bursts of joins to the system channel; it does not automatically punish new members. Runtime settings and counters reset when the bot restarts.