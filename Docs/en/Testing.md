# Testing report · Classroom MVP

## Mobile support · 21 December 2026

The [mobile release](https://github.com/PaxuitoGIT/dont-fall/pull/59) passed 182 automated tests. In Chromium, `npm run mobile` checked the portrait prompt at 390 × 844 and landscape play at 844 × 390, including all 14 districts, ghost actions and the guided flight draw. Physical phones remain unverified. The earlier team LAN session covered desktop play.

## Release checks · 19 December 2026

Windows, Node 24.22.3 and local Chrome. Source baseline `e13a5bb` with the editorial and podium changes later committed as `0d92883` and `538e871`. The latter two are separate topic branches. The automated observations below do not describe the team's own LAN session.

| Command | Observed result |
| --- | --- |
| `npm run check`, `npm test`, `npm run build` | Formatting passed, 177/177 tests passed, bundle built. |
| `node --test test/editorial.test.js test/bank.test.js` | Four focused checks passed. Included in the total above. |
| `npm run preflight` | 21 local assets and two clients with a shared quiz. |
| `npm run smoke` | Accelerated two-browser run passed with five played districts, 14 entries in the draw, victory and rematch. |
| `node test/expanded.js` | All 14 practice districts opened without page errors. |
| `node test/podium.js` | Two seats yielded only the winner's label before the fix. With the fix, the visible roster matched the room for 2, 3 and 4 seats. [Four-seat fixture](Delivery/Figures/podium-4.png). |
| `npm run group` | Three and four browser contexts agreed on standings and rematch after five direct points. |
| `node test/acceptance.js` | Four local clients passed a real question deadline, five direct points and rematch in 50.054 seconds. |
| `node test/studio.js` | Four portraits, hidden selection, reveal, spectator follow and floating reaction passed. |
| `npm run practice` | A normal-clock bot round in Rey del parque scored at 39.993 seconds and returned to the quiz. |

Binhao reported a successful team LAN game and completion of the 300-question review. The LAN observation preceded the podium fix. S9 remains partial because internet isolation and separate networks were not recorded. No classroom S2 measurement, timed A1 group comparison or A2 audio survey is claimed. Use localhost with bots if the LAN fails.

## Historical evidence

Earlier limitations below refer to their dated revisions.


**12 December 2026 · Game revision `31904fa` · Local verification by Codex**\
[Capstone](Capstone.md) · [Original acceptance matrix](../Pruebas.md) · [Source tests](../../test)

## S2 · Five districts · 18 December 2026

On dd8c36a with the revised FPS script, Node 24.22.3 passed npm run check, npm test (111/111), npm run build and npm run fps. The first sandbox prototype inherited overtime after a tie. Returning to the lobby before selecting the next district fixed this. One 1280 × 720 headless Chrome client on an RTX 5070 with three bots recorded the following animation callback rates. The 95th percentile interval was 3.7 ms in each sample.

| District | Active seconds | Mean FPS |
| --- | ---: | ---: |
| Mercado a la fuga | 24.026 | 279.12 |
| Plaza Neón | 24.036 | 276.50 |
| Lluvia de paquetes | 36.455 | 277.28 |
| Barrido municipal | 14.833 | 277.63 |
| Hora punta | 5.507 | 278.72 |

These are single local observations. A short round can end early. Display refresh, classroom hardware and symbol readability require separate checks.

## Environment and scope

Windows, Node.js 26.2.0, npm 12.0.2 and Google Chrome 158.0.8127.109. Playwright drove isolated Chrome contexts using software WebGL. Each browser exercise ran against its own Node server on the loopback interface. The smoke and studio runs used 1280 × 720. Practice used 1366 × 768. These runs establish behavior on one machine. They do not measure Wi-Fi latency, performance on the presentation laptop or player enjoyment.

## Observed results

| Evidence | Outcome | Limits |
|---|---|---|
| [Rule and socket log](../evidence/rules.txt) | 23 automated checks passed. All eight question formats were exercised across 300 records. The mixed pool yielded 30 unique blocks with five easy, three medium and two hard questions each. | Answer keys were checked against the application rules. Human fact checking and difficulty calibration remain open. |
| [Two-browser log](../evidence/chrome.txt) | Both browsers joined by code, switched to 150 easy records, used the rehearsal question, entered each district, moved, reached five points and returned to a zero-score lobby. | The harness chose the draws, shortened waits and set terminal positions or coin totals. It tested transitions, not match duration or balance. |
| [Studio log](../evidence/studio.txt) | A projected Chrome client and three Socket.IO clients showed four portraits. Selection backgrounds remained identical. Three correct replies led to a duel with a spectator who switched focus and sent a tomato. | Only one of the four clients rendered graphics. The reaction is cosmetic. |
| [Practice log](../evidence/practice.txt) | Both contestants locked by 3.368 s. Plaza Neón started at 13.448 s. Exactly one point was recorded at 21.589 s and a new question appeared. | One fixed question against a scripted opponent. Normal server timers. Elapsed times include local rendering and automation. |

The editor check and esbuild bundle also completed. npm audit reported zero known vulnerabilities for the installed dependency tree at the time of execution. Hosted CI and CD have no run history for this revision.

## S1 · Local timed rehearsal

Run `node test/acceptance.js` after building. Four local sockets let Q001 expire unanswered, then submit five single-winner rounds. The test checks the ten-second deadline, score agreement and clean rematch. On 13 December 2026 the local run completed in 49.938 seconds with Node 24.22.3. Use [the field protocol](Field-check.md) for S2, S9, A1 and A2.

## S2 · Four-character district sample · 14 December 2026

On 7f18329 with the new sampler, Node 24.22.3 passed formatting, 90 tests and build. A single headless Chrome run of `npm run fps` at 1280 × 720 reported WebGL2 on an RTX 5070 via D3D11. The controlled seat answered Q001 and stood still alongside three moving bots. Only the district sequence was fixed after question selection.

| District | Active intervals | Active seconds | Mean FPS | 95th percentile interval |
| --- | ---: | ---: | ---: | ---: |
| Mercado a la fuga | 3679 | 25.584 | 143.80 | 7 ms |
| Plaza Neón | 6051 | 42.022 | 144.00 | 7 ms |
| Lluvia de paquetes | 6060 | 42.084 | 144.00 | 7 ms |
| Barrido municipal | 6059 | 42.077 | 144.00 | 7 ms |

All four exceeded 30 animation callbacks per second here. Visible classroom performance remains unverified. The earlier software lobby sample used a different renderer and workload, so it cannot establish a speedup. The three survival rounds reached approximately 42 active seconds each, including overtime. Check spectator waiting in normal human matches independently.

## A1, S2 and U7 · 13 December 2026

The optional final download contains milliseconds since the first question, active question and game time, spectator time during active play for each remaining seat, and totals by format and level. The gap between entries and answers counts unanswered prompts, including departures. Use uninterrupted sessions, keep the page visible and exclude rehearsals, bots and automated fixtures from player research. Frame rates estimate visible animation callbacks on that browser. Include hardware, resolution and browser version with each report. No files are uploaded.

The first hosted run of the report PR timed out waiting for the draw. The CI-only browser fixture now holds short transitions until both pages observe them and allows 60 seconds for automated answers. It asserts the expected qualifier count on every reveal. The second hosted run reached Plaza but timed out after the movement screenshot. The CI fixture reserves 60 seconds for the scripted positions and checks that no wave has already closed before triggering elimination. Production questions keep the ten-second deadline tested separately by U6.

## V-model traceability

The 23 executable checks and the 30 planned acceptance cases have different granularity. One script may cover parts of several cases. The following table records the actual scope of the evidence.

| Planned IDs | What was verified | Remaining work |
|---|---|---|
| U1–U4 | One fifth point, answer normalization with Ñ, zero to four correct responses and simultaneous tile falls. | Explore consecutive tied rounds and late disconnects. |
| U5–U9 | IDs, options, correct variants, anagrams, flags, deadline, score reset, level distribution, small pools and boundary reuse. | Expand negative fixtures and award ties. Review content in pairs. |
| I1–I4 | Six-to-eight connections, invalid code, parallel race for the fourth seat, mid-match join rejection, concurrent room isolation, private reveal, shared draw, host transfer across all nine phases, dropping below two players, qualifier departure default win and offline-seat start guard. | Repeat real Wi-Fi interruptions on separate laptops. |
| I5–I7 | Audience rate limit, reaction isolation, lobby reset, colour reservation, literal special-character text/choice reveals, Ñ handling and silence. | Replay identical input streams with spectators and test real multi-device reconnections. |
| I8–I10 | Host-only settings over real sockets, shared counts, live guest filter modal sync, zero-pool start guard, pool exhaustion without widening, rematch filter persistence and one contested coin. | Validate overtime pickups and narrow-filter pacing with human groups. |
| S1, S3, S6 | Two-browser match, rematch, settings, shared reveal and a four-portrait projection. | Complete a match on three and four real clients. Check wardrobe persistence and long aliases. |
| S4, S5, S7, S8 | Partial evidence from rules, movement, tile symbols, audio cues and screenshots. | Exercise missing images, each action per seat, prolonged ties and audibility. |
| S2, S9, A1, A2 | Pending. | Measure all 14 districts on classroom hardware. Run on two separate networks and an offline LAN. Collect consented feedback on waiting, fairness and voice fatigue. |

## Defect trace · U6

The original answer handler relied on the question phase. A message at 10.01 seconds could still arrive before the following simulation tick. The first deadline test [failed](../evidence/U6-red.txt). The handler now compares the server receipt time with the exclusive deadline. The [repeat run](../evidence/U6-green.txt) passed. The full suite repeats the check for every format. See [quiz rules](../../server/quiz.js) and [boundary test](../../test/quiz.test.js). The historical red log comes from before the fix in commit `3a632ca`.

## Hosted integration · S1

The [first hosted run](https://github.com/PaxuitoGIT/dont-fall/actions/runs/49030085969) passed the rule tests and build. The second browser exceeded the 13-second lobby timeout. The smoke harness now waits for each client's canvas and player label before continuing. On CI the two 1280 × 720 browser layouts use half-density rasterization, reduced frame scheduling and a 45-second automation timeout. Production game timers are unchanged. Use the actual presentation laptop for S2 performance measurements.

## Broadcast review · 13 December 2026

[Four seats](../evidence/broadcast-four.png) and [illustrated draw](../evidence/broadcast-draw.png) show the projection check on one machine. The synthetic aliases deliberately stress the layout. The scoreboard stayed inside each label and the projected backgrounds remained identical. Three Socket.IO peers supplied the other inputs.

## Visual record

| Private question | Public reveal |
|---|---|
| ![Four portraits before reveal](../evidence/four.png) | ![Named answers after closing](../evidence/four-reveal.png) |
| ![Market](../evidence/market.png) | ![Symbol tiles](../evidence/tiles.png) |
| ![Audience view](../evidence/spectator.png) | ![Five points and rematch](../evidence/victory.png) |

For subsequent sessions record the revision, tester, browser, device, network, player count, chosen filter, expected behavior, observed result and linked evidence. Log question and minigame seconds independently of transitions. Record waiting time per person. Compare against the proposed 40/60 split only after playing full human matches.

## RF-16 · 13 December 2026 · U4, I9 and S7

Four idle simulations failed before the fix. With 50 ms server ticks, both districts returned to the scoreboard by 46.8 seconds of simulated time with two and four players. The cap includes two 2.4-second countdowns and two attempts of up to nine seconds after regulation. A separate contested coin test verified that only the two leaders progressed and a final unique pickup won the fifth point. All 28 Node 24 checks passed. Chrome smoke used accelerated timing. Normal practice against Pixel in Mercado scored once after 37.173 seconds. This does not measure human play.

## RF-16 · 13 December 2026 · Repeated ties across all three districts (Marcos)

Following the three-district merge (`de6ab30`), deterministic server simulations (`test/overtime.test.js`) were expanded to cover Mercado a la fuga, Plaza Neón and Lluvia de paquetes with two and four players, plus a regression fix in `Room.leave()` when a spectator or tied finalist disconnects while a tie resolution animation (`arena.outcome`) is pending.

| District | Scenario (2p / 4p, 50 ms server ticks) | Regulation | Overtime total (`ready` + `play`) | Total to `result` |
|---|---|---|---|---|
| Mercado a la fuga | Idle tie (2p and 4p) | 24.00 s | 22.80 s (4.80 s + 18.00 s) | 46.80 s |
| Plaza Neón | Repeated simultaneous falls (2p / 4p) | 4.60 s / 8.95 s | 11.30 s (4.80 s + 6.50 s) | 15.90 s / 20.25 s |
| Plaza Neón | Surviving tie to clock cap (2p and 4p) | 24.00 s | 22.80 s (4.80 s + 18.00 s) | 46.80 s |
| Lluvia de paquetes | Repeated simultaneous wipeouts (2p and 4p) | 1.80 s | 7.20 s (4.80 s + 2.40 s) | 9.00 s |
| Lluvia de paquetes | Surviving tie to clock cap (2p and 4p) | 24.00 s | 22.80 s (4.80 s + 18.00 s) | 46.80 s |

Deterministic four-player tests verified that only tied finalists advance to overtime, bystanders cannot collect the tiebreak coin, difficulty tightens on each attempt (`3800 → 2900 → 2000 ms` closing time in Plaza Neón; shorter warning windows and higher level in Lluvia de paquetes), at most one point is awarded, and a spectator leaving during `arena.outcome` does not cancel overtime whereas a tied finalist leaving awards the remaining qualifier. These timings come from deterministic server simulations and accelerated local smoke runs, not human playtests on separate laptops.

## Lluvia de paquetes and stage upgrades · 13 December 2026

On Windows with Node 24.11.1 after merging PRs `#2`–`#9` into `main`, `codex/packages-and-stage` passed formatting (`npm run check`), 50 automated checks (`npm test`, including [packages.test.js](../../test/packages.test.js)), `npm run build`, `npm run preflight` (21 packaged assets including `paquetes.wav` and two WebSocket clients), `npm run smoke` (exercising Mercado a la fuga, Plaza Neón, Lluvia de paquetes, 3-card draw, trapdoor reveal, 3D podium with floating nameplates, 3-district JSON report and rematch), `node test/studio.js`, and `npm run practice` (real-time Plaza point at 15.871 s). Screenshots (`lobby.png`, `market.png`, `tiles.png`, `draw.png`, `packages.png`, `victory.png`) were visually inspected at 1280 × 720. Multi-laptop classroom playtests, human question review and classroom hardware FPS remain pending.

## 2026-12-13 · Baseline de6ab30

53 Node checks passed locally with Node 24.22.3. Preflight checked 21 assets and two sockets. Accelerated smoke covered all three districts and rematch. Projection and normal practice passed. The old practice logger conflated packages with Plaza, so the specific practice district is unconfirmed. S2, S9, A1 and A2 still require field evidence.

## Editorial review · Daniel's batch (`Q101–Q200`) and `Q068` · 13 December 2026 · U5, U8 and RF-10

On Windows with Node.js 22.11.0 (branch `codex/daniel-editorial-review` off `00298f5`), Daniel approved the editorial audit for his 100 author records (`Q101–Q200`: wording improvements in `Q106`, `Q122`, `Q139`, `Q146`; same-topic difficulty swaps `Q134↔Q146`, `Q163↔Q170`, `Q196↔Q199` preserving the exact `150/90/60` and per-topic distribution; verifiable `source` metadata on all 100 records) plus reviewer variant `TALLINN` on `Q068`. [test/editorial.test.js](../../test/editorial.test.js) now also asserts non-empty sources for `Q101–Q200` and both `TALLIN`/`TALLINN` on `Q068`. After restoring the missing trailing newline in `server/arena.js` introduced by PR `#19`, `npm run check`, `npm test` (59/59), `npm run build` and `npm run preflight` (21 assets) passed locally. Second-reader sign-off by Marcos (`Q101–Q200`), review of Binhao's and Marcos's batches, Node 24 CI and human 10-second playtests remain pending.

## Combined PR integration · 13 December 2026

On Windows with Node 24.11.1 after sequentially integrating PRs `#29`, `#30`, `#15`–`#18` and `#20`–`#27` (plus [studio.js](../../client/studio.js) fall/arm fixes for Barrido municipal and [questions.json](../../server/questions.json)/[Banco-editorial.csv](../Banco-editorial.csv) editorial reconciliation) into `codex/validation-round`, `npm run check`, `npm test` (84/84), `npm run build`, `npm run preflight` (21 assets), `npm run smoke` (four districts, live filter sync, 5 points and rematch), `node test/studio.js` and `npm run practice` (real-time Plaza Neón point at 17.702 s) passed. Earlier branch runs in the ladder also passed `node test/group.js` (3 and 4 Chrome contexts) and `node test/acceptance.js` (4 timed sockets in 49.941 s). Classroom hardware FPS, physical LAN multi-laptop tests and human editorial review of the remaining batches remain pending.

## S5 / S7 · Survival practice · 14 December 2026

Run `node --test test/bot-reactions.test.js` on Node 24. One idle human enters play with one, two or three bots. Each combination uses 30 room seeds (1–30), the full bank and 33 ms simulation steps. The new decision clock uses seed × 7919 separately. Counts below are rounds **without a point** out of 30, including any tiebreaks.

| District | Two bots, 7f18329 → revised | Three bots, 7f18329 → revised |
| --- | --- | --- |
| Plaza Neón | 30 → 3 | 30 → 6 |
| Lluvia de paquetes | 17 → 1 | 27 → 1 |
| Barrido municipal | 30 → 0 | 30 → 0 |

Across the 180 multi-bot trials, unresolved rounds fell from 164 to 11. The idle player never won. A single bot still won all 90 control rounds. The regression guard requires at least 20 decisive results and two distinct winners per multi-bot sample, at most two tiebreaks and at most one point. This threshold catches repeated stalls in these fixtures. It does not measure fairness or enjoyment for people. Check the wait after elimination with classmates, especially in Plaza.

Local Node 24.22.3 verification passed formatting, 93 tests, build, accelerated two-browser smoke across four districts and normal-time practice (Plaza point at 17.675 s, next question reached).

## Multi-bot practice and 3D ghost mode · 13 December 2026 (Marcos)

Synced with `upstream/main` (`d9689dd`, after PRs `#24`–`#28`), `codex/bots-and-ghosts` allows the host to add up to three AI rivals (`Pixel · IA`, `Byte · IA`, `Chip · IA`) to fill a four-seat room, and turns eliminated human contestants into translucent 3D versions of their own character that continuously follow the mouse cursor (visible on their own screen and revealed to rivals for ~1.15 s only when clicking). The legacy timed spectator bar (`#audience`) was removed in favor of a compact left-side indicator (`#ghost-hud`) limited strictly by cooldown and usage count across all four districts (4 s coin nudge in Mercado a la fuga; 3 mild pushes in Plaza Neón and Barrido municipal; 3 mild radial gusts in Lluvia de paquetes). Existing server reaction isolation (`I5`) remained intact. On Windows with Node 24.24.0, `npm run check`, 90 automated tests (`npm test`, including six new tests in [ghost.test.js](../../test/ghost.test.js)), `npm run build`, `node test/studio.js` (verifying mouse tracking, click action and visual capture) and `npm run smoke` (four districts and rematch) all passed. Human playtesting on separate laptops remains pending.

## RF-13 / I5 · 14 December 2026

On the #31 baseline, four paired simulations detected changes to coins or live players after a ghost click. A malformed click also spent a charge. Spectator effects now stay visual. The paired checks cover all four districts in regulation and overtime. An early Chrome launch exited and the first group run timed out because the host counted the bot controls as a fourth seat. Explicit seat markers fixed the group check. A screenshot caught a reaction label wrapping vertically. The projection test now checks the label width, follow camera, ghost and tomato together.

Node 24.22.3 passed formatting, 95 tests, build, 21-asset preflight, accelerated four-district smoke, three- and four-browser scoring and rematch, and the projection check. Normal practice awarded one point at 21.637 s in Plaza Neón. Four timed local sockets completed the fixed-question rehearsal in 50.101 s. These results exclude physical LAN and human testing.

## Minigame sandbox environment · 14 December 2026 (Daniel)

On `codex/minigame-sandbox` off `7c09ff3`, [server/room.js](../../server/room.js) and [server/arena.js](../../server/arena.js) add a host-only minigame testing mode (`sandboxStart`, `sandboxRestart`, `sandboxExit`) supporting solo play and multiplayer/bot groups across all four districts in regulation or overtime without affecting scores, match metrics or competitive match integrity. [test/sandbox.test.js](../../test/sandbox.test.js) verifies direct solo launch and completion in all four districts, solo Mercado overtime waiting for the golden coin, host-only authorization, competitive rejection, clean lobby return, and live Socket.IO synchronization. Visual inspection at 1280 × 720 verified zero lobby scroll (`516/516 px`), modal rendering, non-overlapping `#sandbox-bar` placement (`scores: false, tools: false, target: false, keys: false`), and sandbox result actions.

On Windows with Node.js 22.11.0, `npm run check`, `npm test` (102/102), `npm run build`, `npm run preflight` (21 assets), `npm run smoke` (four districts and rematch), `npm run practice` (real-time round) and `node test/studio.js` all passed locally. Human playtesting and Node 24 CI verification remain pending.

## AI difficulty bar · 14 December 2026 (Daniel)

On `codex/ai-difficulty` off `7c09ff3`, [server/bot.js](../../server/bot.js) adds four server-authoritative AI profiles (`easy`, `normal`, `hard`, `very-hard`; default `normal`) controlling quiz accuracy (modulated by question difficulty), response latency, valid wrong-answer generation across all eight formats, and per-district minigame skill across Mercado a la fuga, Plaza Neón, Lluvia de paquetes and Barrido municipal. [test/bot-difficulty.test.js](../../test/bot-difficulty.test.js) verifies host/lobby-only configuration, invalid-value rejection, filter and rematch persistence, live Socket.IO synchronization, answer privacy before reveal, valid lockable wrong answers across all 300 bank records, and monotonic quiz and four-district minigame scaling from `easy` to `very-hard`. Visual inspection at 1280 × 720 with four seats caught vertical overflow on the lobby sidebar; spacing adjustments in [client/game.css](../../client/game.css) removed the overflow (`571/571 px`, zero clipped stop labels).

On Windows with Node.js 22.11.0, `npm run check`, `npm test` (103/103), `npm run build`, `npm run preflight` (21 assets), `npm run smoke` (four districts and rematch), `npm run practice` (UI slider interaction plus real-time Plaza Neón point at 18.552 s) and `node test/studio.js` all passed locally. Human difficulty feel checks, peer PR review and Node 24 CI verification remain pending.

## Ghost actions, side follow and floating reactions · 15 December 2026 (Marcos)

On `codex/ghost-actions-and-follow` off `b232bd4`, Marcos restored the district-specific ghost actions (`4 s` coin nudge in Mercado a la fuga; `3` mild pushes in Plaza Neón and Barrido municipal; `3` mild radial gusts in Lluvia de paquetes), removed the tomato-throwing UI bar (`stand` and `🍅` button) while keeping a compact bottom `#audience` bar (`Cambiar foco`, `👏`, `👻`), added floating reactions (`👏`, `👻`) that move above the ghost while revealing it to rivals for `2.4 s`, and positioned `ghostFollow` beside the focused player (`±1.35` lateral offset, `-0.25` Z) so the ghost does not overlap the contestant. On Windows with Node 24.24.0, `npm run check`, `npm test` (104/104, including 8 tests in [ghost.test.js](../../test/ghost.test.js)), `npm run build`, `node test/studio.js` (verifying side-offset follow, floating `👏` reaction, and removal of the tomato-throw UI) and `npm run smoke` all passed. Multi-laptop human balance testing and teammate PR review remain pending.

## Lobby presenter reactions and styled sidebar scrollbar · 15 December 2026 (Marcos)

On `codex/lobby-host-polish` off `b232bd4`, pushing (`E`) near the lobby presenter robot `(0, -3.95)` now triggers a server-synced `1.6 s` reaction without moving the robot or counting competitive pushes: its 3D head spins `360°`, it switches to a sad expression, raises both arms, and plays a synthesized `robotSad()` sound cue. While idle in the lobby, the presenter also has a periodic `24%` chance every `4 s` to perform a `3.2 s` robot dance synced across clients. In [client/game.css](../../client/game.css), the lobby sidebar (`aside`) and dialogs received a themed neon scrollbar inset by `1.45 rem` vertically (`::-webkit-scrollbar-track` with `@supports` fallback) so it fits cleanly inside the `1.5 rem` rounded corners. On Windows with Node 24.24.0, `npm run check`, `npm test` (109/109 on the branch, 106/106 combined), `npm run build`, `node test/studio.js` and `npm run smoke` all passed. Manual visual and audio feel checks and peer PR review remain pending.

## 4-card district draw cap and fifth district "Hora punta" · 15 December 2026 (Marcos)

On `codex/crossy-district` off `a1c524d`, [server/room.js](../../server/room.js) and [client/broadcast.js](../../client/broadcast.js) cap the roulette draw to four randomly selected distinct districts (`drawGames`, always including the server-selected `game`) so adding more minigames never crowds the screen. A fifth playable district (`game === 4`, **Hora punta**, `20 s` regulation / `9 s` overtime) was added across [server/arena.js](../../server/arena.js), [server/bot.js](../../server/bot.js), [client/studio.js](../../client/studio.js), [client/ui.js](../../client/ui.js), [client/app.js](../../client/app.js), [client/sound.js](../../client/sound.js) and [client/results.js](../../client/results.js): players hop cell-by-cell (`WASD`/arrows via discrete `hop` messages) across car/van/truck road lanes (~68%) and street-works pit lanes (~32%) crossed on moving overhead crane platforms, with safe sidewalks, custom procedural 3D models (vehicles, hazard curbs, cones, hanging crane platforms), individual per-player following cameras, progressive music tempo acceleration (`1.0x` → `1.5x` via `musicRate`), bot pathing, extended ghost bounds, and 5-district sandbox/FPS tracking. Visual inspection of `output/playwright/crossy.png` at `1280 × 720` verified clean 3D models, HUD, and 5-district `#sandbox-bar` layout. On Windows with Node 24.24.0, `npm run check`, `npm test` (111/111, including 5 new tests in [crossy.test.js](../../test/crossy.test.js)), `npm run build`, `node test/studio.js` and `npm run smoke` (covering 4-card draw, 5-district FPS reporting, and browser `Hora punta` sandbox hops with zero console errors) all passed. Manual multiplayer balance playtesting and teammate PR review remain pending.

## Playtest polish & 14-district expansion · 19 December 2026 (PR #51 & PR #53)

- **PR `#51` (`f0eedf3`, playtest polish)**: Merged intro skip vote, 3-slot `4.2 s` suspense roulette, illustrated **Probar minijuegos** catalog, tabletop city landmark fixes, `15` push strength, unlimited `3 s` ghost cooldown outside Mercado (`4 s` in Mercado with fixed overtime coin) and left-click primary action. Node 24 CI passed on PR `#51` ([run 50405953657](https://github.com/PaxuitoGIT/dont-fall/actions/runs/50405953657)) and `main` ([run 50407845610](https://github.com/PaxuitoGIT/dont-fall/actions/runs/50407845610)).
- **PR `#53` (`b7f7391` / `ee24c48`, 14 districts, intro music sync & smoothness)**:
  - Consolidated duplicate *Barrido municipal* into **Puerto Grúa** (`3`), giving 14 unique playable districts (`0..13`) in [server/districts.js](../../server/districts.js) with compact `#sandbox-switch` dropdown and expanded poster artwork ([poster-art.js](../../client/poster-art.js)).
  - Synced `entrada.wav` (8.00 s at `8/6.2` speed with `unlockAudio()`, deferred `loadedmetadata` seek, cancellation guard and `DISTRICT_MUSIC` mapping for `0..13`), superseding draft PR `#52` (`codex/opening-theme`, closed).
  - Delivered and iteratively polished districts `5..13` across [park.js](../../client/park.js), [hazards.js](../../client/hazards.js) and [arcade.js](../../client/arcade.js) (moving Lissajous ring in `5`, wider single-symbol dark-at-start pads in `6`, 3×3 street grid and turbo in `7`, smooth non-epileptic bombs and wild hazards in `8`, 7 staggered rooftops with sweep bar in `9`, tumbling outer-wave tiles in `10`, dark twilight 8 rigid scrolling strips with embedded `H` helipads in `11`, bouncy fountain/balloon kiosks/6-pip fuse in `12`, upright 3-story vertical facade with front camera, `z = 0.25` raycast, 1 truck per player and local-only water jet in `13`).
  - Added native-FPS smoothness (`aimPointer`, `25 ms` aim send, `240 ms` local spray feedback, `dt`/`sinceSec` interpolation, missile extrapolation and static mesh `batch()`).
- **CI runs (Node 24)**:
  - PR `#53` `verify`: `SUCCESS` ([run 50491118666](https://github.com/PaxuitoGIT/dont-fall/actions/runs/50491118666)).
  - `main` merge commit `b7f7391` `verify`: `SUCCESS` ([run 50491683296](https://github.com/PaxuitoGIT/dont-fall/actions/runs/50491683296)).
- **Local verification on Windows, Node `26.2.0` (`ee24c48`)**:
  - `npm.cmd run check`: PASS.
  - `npm.cmd test`: PASS (`177/177`, `0` fail).
  - `npm.cmd run build`: PASS.
  - `npm.cmd run preflight`: PASS (`21 assets · two WebSocket clients · shared private quiz`).
  - `npm.cmd run smoke`: PASS.
  - `node test/studio.js`: PASS.
  - `node test/expanded.js`: PASS (all 14 districts `0..13` rendered with zero page errors).
- **Targeted headless Chrome checks (scratch scripts outside repo, not committed)**:
  - Vertical facade click check on `ee24c48`: `(-5.3, -2.55)` → raycast `(-5.2985, -2.5493)`, extinguished `0 → 1`.
  - Intro audio check on earlier commit `7acac2f`: `entrada.wav` played at `volume: 0.32`, `playbackRate: 1.29`, paused on `skipIntro`, `pregunta.wav` started with timer `10`.
  - Post-change 3 s headless Chrome 1280 × 720 FPS sample on `ee24c48` (RTX 5070 D3D11, 4 players, simulated; no pre-change baseline): `11 · Vuelo rasante` `279.9 FPS` (`p95: 3.7 ms`), `13 · Alarma de incendios` `280.3 FPS` (`p95: 3.7 ms`).
- **Remaining gaps**: Classroom laptop `S2` across all 14 districts, physical offline LAN (`S9`), human playtests (`A1`/`A2`), a timed 4-socket `node test/acceptance.js` rerun on `b7f7391`, and remaining human editorial reviews for the 300 draft questions.
