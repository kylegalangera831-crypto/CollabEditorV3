# Prompt for Claude Code

You are finishing **CollabEditor**, a Geode mod for Geometry Dash (Android only, ARM64 + ARMv7 if supported)
that gives the level editor live multi-user collaboration. It works ONLY on RickGDPS, never on original GD servers.

Read PROTOCOL.md, src/*, server/server.js first. Then:

1. **Two builds, one protocol.** GD 2.2081 needs Geode 5.x (mod.json), GD 2.2091 needs Geode 6.x
   (variants/mod-2209.json, `-DCE_GD2209`). Keep ALL game-version-specific code behind small helpers so
   src/ is shared. They must collab together: same PROTO, unknown objects/keys pass through untouched.
   Check Geode 6 Android support and fix API differences (see https://docs.geode-sdk.org/tutorials/migrate-v6).
2. **RGDPS gate**: implement `ce::isRgdps()` with a hard-coded RickGDPS host (ask me for it). No setting can override it.
3. **Transport**: implement `Transport` with a WebSocket (Geode web API if available in both SDKs, else a bundled
   lib or HTTP long-poll fallback). Auto-reconnect with backoff.
4. **Editing sync**: stable uids per object, send add/remove/edit (move, rotate, scale, color, group, trigger
   properties via save-string diff), apply remote changes with `applyingRemote` guard, handle undo/redo.
5. **UI** (cyan/blue/purple, rounded, custom icon): Collab button in the editor, popup with Start / Join (reads
   the code from the clipboard) / Copy invite / collaborators list (enable, disable, remove) / chat / settings.
   Join requests show as an inbox the host approves or denies.
6. **Cursors**: only other players' camera-center dots (random color, own hidden), label "name | tool: spike | x,y".
   Collaborator playtesting visible as a ghost when they enabled "share playtest".
7. **Notifications**: small toasts in a screen corner when someone places an object, never covering the middle.
8. **Privacy**: invite code never rendered or logged, copy-to-clipboard only; streamer mode (default ON) hides
   names and codes; all levels unshared by default, per-level share toggle; collaborators can save a copy;
   share-camera and share-playtest are opt-in/out settings; server stores only a hash of the code.
9. **Extras to add if time**: per-user color-coded edit history, "follow collaborator" camera, ping-an-object,
   lock a layer/group so others can't edit it, session snapshots with restore, read-only spectators, kick + ban.
10. Server hardening: rate limits, size limits, account verification against RGDPS (never send the user's GJP/password
    to my server; use a challenge-response design), HTTPS/WSS via reverse proxy. Add Dockerfile.
11. README with Android install guide. Build + lint, and tell me exactly what you could not test.
