# Javi's Island

VR runners against one sniper. Up to 21 players in a lobby.

- Start: `npm start`, then open http://localhost:8080. It needs no packages.
- Headsets only start VR on an https address, which Render provides.

| File | What it does |
|---|---|
| `server.js` | Serves the game and passes messages between players |
| `map.js` | The field, giant walls, black outer walls, tower and snowy lobby |
| `game.js` | Rounds, sniper pick, bullets, dragging, sprinting. Numbers to tune are at the top |
| `heal.js`, `vitals.js` | Wounds, blood, pain and treating them by hand |
| `gear.js` | The rifle, scope, tools and bullet flight |
| `hands.js`, `hud.js` | Headset controls, panels, the watch and the scope picture |
| `gore.js`, `spill.js`, `halves.js`, `body.js`, `physics.js`, `engine.js`, `sound.js` | From Javimory, adjusted for this game |
