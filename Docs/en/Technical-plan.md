# Don't Fall! · Technical plan 1.0

**12 December 2026 · Design for the first playable build**  
[Capstone package](Capstone.md) · [Game design in Spanish](../GDD.md) · [Private repository](https://github.com/PaxuitoGIT/dont-fall)

## Implementation map · 12 December

The following sections preserve the planned contract. The first implementation combines several responsibilities to keep the project manageable for three students.

| Boundary | Implemented files | Behavior |
|---|---|---|
| Views | [UI](../../client/ui.js), [controls](../../client/app.js), [touch](../../client/touch.js), [broadcast](../../client/broadcast.js), [poster art](../../client/poster-art.js), [results](../../client/results.js) | Spanish HTML, keyboard selection, mobile horizontal lock (`#rotate-lock`) and declarative multi-touch profiles (`CONTROL_PROFILES` across lobby and `0..13`), projection toggle, room setup, AI difficulty bar, searchable **Probar minijuegos** catalog and compact `#sandbox-switch` dropdown, 3-slot roulette with shared inline SVG art, awards and 14-district frame counter. |
| Presentation | [Studio](../../client/studio.js), [extras](../../client/extras.js), [park](../../client/park.js), [hazards](../../client/hazards.js), [arcade](../../client/arcade.js), [sound](../../client/sound.js) | A persistent renderer draws the lit stage, lecterns, audience, tabletop city, split portraits, 3D victory podium, harbor Puerto Grúa stage and all nine expansion stages (including the upright 3-story vertical alarm facade with `z = 0.25` raycast). Local `aimPointer` tracking, `dt`/`sinceSec` interpolation, missile extrapolation and static mesh `batch()` smooth play. `sound.js` syncs `entrada.wav` (`8/6.2`), unlocks audio on user gestures and maps `DISTRICT_MUSIC` across `0..13`. |
| Transport | [HTTP and sockets](../../server/http.js) | Static files come from dist. A socket sends enter, input or exit and receives sanitized state snapshots or notices. The server ticks every 50 ms, skipping redundant snapshots in static phases. |
| Domain | [Room](../../server/room.js), [arena](../../server/arena.js), [districts](../../server/districts.js), [extras](../../server/extras.js), [park](../../server/park.js), [hazards](../../server/hazards.js), [arcade](../../server/arcade.js), [bot](../../server/bot.js), [quiz](../../server/quiz.js) | Lobby, 6.2 s intro (with unanimous skip vote), question, reveal, 4.2 s draw (scripting `Q001` Australia rehearsal to *Vuelo rasante* `11`), travel, ready, play, result and final. Overtime reuses ready and play. `districts.js` defines all 14 districts (`0..13`). `bot.js` manages four private AI difficulty profiles (`easy`–`very-hard`). |
| Data | [Bank loader](../../server/bank.js), [private records](../../server/questions.json) | 300 reviewed questions. Flag SVGs are packaged locally and sent inline. Pictures use pictograms. The loader skips missing flag files and rejects incomplete SVG wrappers before the draw. Browser rendering failures still need a device check. |

The browser clock estimates remaining time from receipt of each snapshot. Server receipt before the deadline determines validity. A clock synchronization protocol and media acknowledgements are future refinements. The moving robot is a local timing target. The server counts only rate-limited reactions. Its simulation never receives the target position or a hit result.

## The first milestone

Two laptops join by code. Both answer correctly, enter Mercado a la fuga, compete for coins, see the same point and return to their podiums. A second round with one correct answer awards a direct point. A third with zero correct answers leaves the score unchanged. Add one spectator on a third laptop to verify the split screen and trapdoor.

Use JavaScript on both sides. HTML and CSS display the questions and scoreboard. Three.js draws a single toy city, avatars made of simple shapes and one camera per active view. Node.js serves the client and runs the rules. Socket.IO carries lobby events, answers, controls and snapshots. Keep the question file outside the public directory. Use English for code and documentation and Spanish for all player-facing content.

## Build in this order

| Step | Proposed responsibility | Completion check |
|---|---|---|
| 1. Common foundation | All three | A single checkout runs on each laptop. Two clients share a lobby, move, jump and push. The server rejects a fifth connection. |
| 2. First complete round | All three | Run the milestone above with a small reviewed fixture. A unit test catches duplicate points. Each team member traces an answer to a result. |
| 3. Lobby and content | Daniel | Host-only filters show the same count on all clients. Automated tests cover disconnections and question reuse. |
| 4. Broadcast | Binhao | Each avatar has a portrait. The reveal names each player. The camera reaches the correct district before input unlocks. Robot and music can be muted independently. |
| 5. Second district | Marcos | Plaza Neón uses the same round contract. A symbol marks safe tiles. Ties lead to sudden death. Spectator reactions leave the simulation unchanged. |
| 6. End of match | All three | Five points end the match. Awards use match statistics. Rematch resets counters. Run the same revision online and offline. |

Work assignments are proposals. If the first round slips, pair on synchronization before adding cosmetics. Limit the number of accessories, defer additional districts and keep a short local recording of a real match.

## Round contract

Each server event carries a room revision, round ID and phase. A client replaces an old snapshot only with a newer revision. The server uses the connection to identify the player. The creator controls setup and start. Closing the creator's tab transfers control to the earliest remaining member. If fewer than two players remain, cancel the match and return to the lobby.

| Phase | Server action | Exit |
|---|---|---|
| LOBBY | Accept join, appearance and practice inputs. Only the host can change topics or difficulty. | Require 2–4 connected players and a positive pool size. Reset practice state. |
| PRELOAD | Select an unused question. Send a neutral resource ID if needed. | When all clients are ready, open the question. On a load failure, skip that asset for everyone. If the pool becomes empty, return to setup with an explanation. |
| QUESTION | Send prompt, options and common deadline. Acknowledge one valid answer per player privately. Publish only a lock icon. | Close at ten seconds or once everyone confirms. A missing answer is a miss. |
| REVEAL | Share the answer key, each submitted answer, the qualifiers and a short host line. Animate the trapdoors. | Zero qualifiers skip scoring. One wins the point. Two or more trigger a single draw. |
| DRAW / TRAVEL / READY | Pick one eligible district, avoid a third consecutive repeat when possible, and send a common start time. | Allow about two seconds per phase. Reject early input. |
| PLAY | Simulate inputs and collisions. Send snapshots. Allow spectator reactions on a separate channel. | Finish on a unique winner or after 24 seconds. Tied leaders alone enter sudden death. Two tied attempts end the round without a point. |
| TIEBREAK | Reset tied players to equal starts. Use a central coin or progressively shorter tile warnings. | Repeat simultaneous finishes. Measure overtime before setting any time cap. |
| RESULT / FINAL | Record the resolution once per round. Award at most one point. | At five, freeze play and show results. Otherwise reset avatars for the next question. Rematch keeps appearances. |

An unexpected disconnect reserves the seat for 12 seconds from server detection. The first connected human hosts. The simulation continues with movement input cleared. The browser presents a private, single-use ticket on reconnect. A successful return keeps the original player ID and confirmed answers. Explicit exit or reservation expiry removes the player. If a qualifier leaves before resolution, recalculate eligible connected players. One remaining qualifier wins by default while two or more players remain in the room. No qualifiers means no point. Never reopen an already resolved round. This departure rule needs a playtest.

## Interface boundaries

| Proposed location | Responsibility | Example inputs and outputs |
|---|---|---|
| `client/ui` | Lobby, accessible controls, answer pad, captions | Send `answer.submit(roundId, value)`. Render `question.open`, `answer.locked` and `round.reveal`. |
| `client/scene` and `client/audio` | Render views and play local cues | Use `district.selected`, `startAt` and snapshots. A late transition skips to the current view. An audio clip never holds up a phase. |
| `server/rooms` | Membership, setup, timing, scoring | Handle `room.create`, `room.join`, `room.configure`, `match.start` and `match.rematch`. Publish a sanitized `room.state`. |
| `server/questions` | Private bank, validation, shuffle and answer checking | Never send solutions or accepted spellings until reveal. Keep Ñ distinct from N when normalizing input. |
| `server/games` | Shared movement and district rules | Consume sequenced `player.input`. Each district implements prepare, step and resolve. Return ongoing, tied player IDs or one winner. |
| `shared` | Phase names, event shapes, controls | No answer keys or server-only data. |

Hora punta (`4`) uses discrete grid hops and a 20-second regulation clock. Vehicles eliminate players and cranes carry them across gaps. At timeout the server compares progress and only tied leaders enter overtime. The 3-slot horizontal suspense roulette (`4.2 s`) cycles across all 14 districts (`0..13`) and lands on the server-selected game.

Puerto Grúa (`3`, consolidating Barrido municipal) uses a radius of four units on a harbor platform with buoys, bollards, beacons, a cargo barge and cranes. The server checks signed distance to the rotating arm and jump height, then resolves the entire tick together. The client renders the reported angle and angular speed. The two-attempt cap also applies to a simultaneous wipeout.

The nine expansion districts (`5..13`) plug into the shared `server/extras.js` and `client/extras.js` dispatchers (split across `park.js`, `hazards.js` and `arcade.js`). *Alarma de incendios* (`13`) maps the 2D target space onto an upright 3-story vertical facade with a front-facing camera and a `z = 0.25` raycast plane in `client/studio.js`, displaying one truck per active player and emitting water only from the local player's truck. *Vuelo rasante* (`11`) scrolls eight rigid twilight city strips with embedded rooftop `H` helipads and batches cloud and aircraft meshes.

Use simple circular collision bounds and a separate height for jumps. Keep visual squash and wobble on the client. A coin can be collected once. Resolve simultaneous contested pickups fairly, for example by respawning that coin at an equal distance. In Plaza Neón, validate that each active player can reach a safe tile when a warning begins. In Lluvia de paquetes, guarantee at least one safe cell per row and a minimum safe-cell floor in every wave before impact.

## Question selection

The [editorial worksheet](../Banco-editorial.csv) allocates 25 slots per topic. Accept only complete, peer-reviewed questions for release. Each record needs a stable ID, topic, difficulty, format, prompt, solution and any required options, variants, local media or supporting source.

1. Filter by the union of selected topics and the chosen difficulty. Block a zero count. For 1–16, offer a warning and let the host continue. Four players can score 16 points at 4–4–4–4 before the decisive 17th. Scoreless rounds may extend play.
2. In mixed mode, shuffle blocks of five easy, three medium and two hard questions. Fill unavailable slots from other unused eligible questions. With all topics, 150 easy, 90 medium and 60 hard yield 30 complete blocks.
3. Recycle only when every eligible ID has been seen. If possible, swap the first ID of the new cycle when it matches the last one shown. Never widen a filter silently. Example: Music on Hard yields five questions. Round six starts a new cycle.

## Delivery workflow

The [shared baseline](https://github.com/PaxuitoGIT/dont-fall) is on main. The [team workflow](../../CONTRIBUTING.md) describes personal forks and pull requests. The [CI definition](../../.github/workflows/game.yml) verifies pull requests and pushes to main. Fork workflows have read-only access without repository secrets. [Run history](https://github.com/PaxuitoGIT/dont-fall/actions/workflows/game.yml) provides current evidence. Hosted game deployment remains optional and disabled by default.

- Open one short branch per change. Include the requirement, a test and a screenshot or log where relevant. A second teammate reviews the change.
- On pull requests and merges to main, GitHub Actions should install locked dependencies, validate content, run rule tests, exercise a room with multiple clients and build the web client. Use a small test fixture while authoring. Check all 300 reviewed entries for the release candidate.
- After CI passes, deploy the same commit to one Node.js web service. Render is a candidate. Verify two remote clients can join and complete a round. Restore the last rehearsed build if the check fails.
- Bundle all media and dependencies for the classroom copy. Disconnect external internet and test from two laptops on the same permitted network. A room code belongs to one server. Recreate the room when switching environments.
- Before presenting, record the commit, server runtime, client browsers, test evidence and fallback clip. Freeze deployments during the pitch.
