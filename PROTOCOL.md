# CollabEditor wire protocol v1 (JSON over WebSocket)

Both builds (GD 2.2081 / Geode 5 and GD 2.2091 / Geode 6) speak this exact protocol,
so they collab together. Never change a field's meaning without bumping `proto`.

Client -> server: hello{proto,accountID,name,gd}, create{level}, join{code}, approve/deny{id},
set_enabled{id,on}, add/edit{uid,id,s}, remove{uid}, cursor{x,y,z,pt,tool,sel}, chat{text}
Server -> client: hello_ok, created{room,code}, waiting, join_request{id,name}, sync{level,objects,chat},
joined/left, perm{id,on}, add/edit/remove (+by), cursor{id,name,color,x,y,z,pt,tool,sel}, chat, err{e}

- `s` is the object's GD save-string (key,value pairs). Receiver ignores keys it doesn't know and
  re-emits unknown objects untouched, so cross-version objects survive.
- `uid` = `<accountID>-<counter>`; conflicts are last-writer-wins on the server.
- Invite code is returned once in `created`; the server stores only its SHA-256.
