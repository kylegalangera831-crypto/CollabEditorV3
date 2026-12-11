# CollabEditor
Live, real-time collaborative level editing for the GD editor on **RickGDPS** (Android).

- Two builds: **2.2081** (Geode 5.x) and **2.2091** (Geode 6.x). They collab together via the same protocol.
- Private by default: codes only via clipboard, streamer mode, levels unshared until you toggle them.
- Server: `cd server && npm i && npm start` (put it behind HTTPS/WSS).

Status: starter skeleton. Open this folder in Claude Code and give it CLAUDE_CODE_PROMPT.md.

## Android install
1. Install the `.geode` that matches your GD version into `Android/media/com.geode.launcher/game/geode/mods/` (or via Geode's mod list).
2. Set the server URL in the mod settings, restart GD.
