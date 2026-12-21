# Don't Fall! · Checkpoint 3

**Binhao, Daniel and Marcos · 19 December 2026 · Classroom MVP**

[Final engineering report](Delivery/Dont-Fall-Capstone.pdf) · [Submission checklist and figures](Delivery/README.md)

[Technical plan](Technical-plan.md) · [Pitch outline](Pitch.md) · [Spanish speaker script](../Guion.pdf) · [Game design](../GDD.md)

This package covers the eight areas requested for the final pitch. The game now includes **14 playable districts (`0..13`)** — consolidating *Barrido municipal* into **Puerto Grúa** (`3`) alongside *Hora punta* (`4`) and the nine expansion districts (`5..13`) — a synced 6.2 s intro flyover with unanimous skip vote, a 3-slot 4.2 s suspense roulette, left-click primary action, and an illustrated **Probar minijuegos** catalog. On PR `#53`, 177 automated checks passed locally and Node 24 CI passed on both the PR ([run 50491118666](https://github.com/PaxuitoGIT/dont-fall/actions/runs/50491118666)) and `main` ([run 50491683296](https://github.com/PaxuitoGIT/dont-fall/actions/runs/50491683296)). [Local test results and limitations](Testing.md) are available. Binhao confirmed successful LAN play and review of all 300 questions. The fallback uses localhost and bots. Public deployment is disabled.

## 1. Business case

The audience reacts in six sections to emphasise reveals, draws and results. This is a local presentation cue with no scoring effect.

A group of classmates has a short break, a laptop each and different levels of trivia knowledge and gaming experience. Can they get into the same game quickly and still enjoy the round when they get an answer wrong?

A browser room opens with a code. The screen divides into avatar close-ups. A wrong answer drops the contestant through a trapdoor for one round. Correct answers can send friends into a miniature city where movement and timing decide who earns the point. The audience can heckle the host without interfering with play.

| Alternative | Benefit | What to investigate |
|---|---|---|
| Trivia alone | Simple controls | Do less knowledgeable players disengage? |
| Skill challenges alone | Frequent action | Do inexperienced players feel competitive? |
| Trivia and miniature districts | A shared reveal and two ways to earn points | How often does each person actually reach a district? |

The academic MVP targets groups of two to four, 14 playable districts (`0..13`: Mercado a la fuga, Plaza Neón, Lluvia de paquetes, Puerto Grúa, Hora punta, Rey del parque, Memoria musical, Obra exprés, Estallido en cadena, Salto de altura, Suelo en obras, Vuelo rasante, Bomba de confeti and Alarma de incendios) and a complete first-to-five match. Accounts, permanent rankings and sales fall outside the scope. Test with classmates. Observe unaided joining, individual waiting time and requests for a rematch. Record why someone would leave. A positive response would support a use case for short social activities in class. Commercial demand remains untested.

## 2. Requirements specification

When the host presses Empezar, the server reserves 6.2 seconds for a shared studio flyover accompanied by `entrada.wav` (8.00 s played at `8/6.2` speed with pitch preservation and unlocked on user gestures) before opening the first 10-second question. The camera makes one full orbit, then returns to the stage framing. Human players can vote to skip the opening (unanimous among humans; one vote suffices when playing solo with bots), stopping the track as the first question opens. Direct sandbox launches and socket clients that omit the intro flag keep their existing timing.

The editorial worksheet records Codex's verification of all 300 questions against their solutions, options, clues and supporting sources or reasoning. It also retains Daniel's recorded review of Q101–Q200 and his proposed variant for Q068. Seven prompts were clarified during the final AI review. Binhao confirmed completion of the full question review. No timed reading study was reported. U5 checks consistency between the worksheet and the runtime bank.

**Host story.** As a host, I want to choose the topics and difficulty and share a code so my group can enter the same contest. The host sees the eligible count, selects Start and receives a clear explanation if the room cannot begin.

**Contestant story.** As a contestant, I want to lock my answer privately and see everyone's answers together at the reveal. If I qualify alongside a friend, we enter the same district and see the same winner.

**Audience story.** As a player who fell, I want to follow a friend, react or use a limited ghost action while I wait. I return to my podium for the next question.

See [the integration record](Integration.md) for the scope of the combined checks. The IDs below match the [working specification](../Requisitos.md). The last column identifies the planned verification cases.

| Requirements | Observable acceptance criteria | Tests |
|---|---|---|
| RF-01, RF-04, RF-05, RF-06, RF-16 | Nobody correct means no point. A sole correct player scores directly. Multiple qualifiers enter one randomly selected district from the 14 playable districts (`0..13`) via a 3-slot 4.2 s suspense roulette. Only tied leaders play sudden death. Only a sole winner scores. Two unresolved attempts (each up to 9 seconds after a 2.4-second countdown) end the round with no point. | U1, U3, U4, I3, I9, S7 |
| RF-02, RF-08, RF-14, RF-17 | Join by code, enforce capacity, reserve colours, retain custom appearances and reset practice movement. Give host controls to the first connected human. Reserve an interrupted seat for 12 seconds. The match continues. Returning in the same tab restores confirmed answers and score. Explicit exit is immediate. | I1, I4, I7, S6 |
| RF-03, RF-09, RF-12, RF-15, RF-19 | Show two to four avatar close-ups above private inputs. Close after ten seconds or when everyone locks in. Reveal names, answers, solution and robot comment together. Score labels stay visible with long aliases. The illustrated draw follows the server choice, even after skipped frames. | U2, U6, I2, I6, S3 |
| RF-10, RF-18, RF-22, RF-23 | Host controls topic and difficulty. Use 300 reviewed Spanish prompts in 12 subjects across eight formats. The automated comparison covers all question IDs. Missing flag files are excluded before the draw. Use 50/30/20 in mixed mode and exhaust the selected pool before recycling. | U5, U8, U9, I8, I10, S4 |
| RF-11, RF-13 | Move, jump, collide, push, dive, throw, turbo, place bombs and fly/aim with mouse or touch (left click or per-district touch controls in horizontal mobile mode). Spectators move as a translucent ghost, follow beside a player and react freely. Server-limited ghost nudges (4 s in Mercado with fixed overtime coin; 3 s unlimited elsewhere) can affect play without directly awarding points or changing deadlines. Shields protect rivals. | I5, S5 |
| RF-07, RF-21 | End on the fifth point. Show a 3D podium alongside the results and awards. Equal scores have equal platform heights. Rematch clears scores and statistics. | U7, S1 |
| RF-20, RF-24 | Use captions for the host, a low synthetic voice and distinct musical cues. The 6.2 s intro plays `entrada.wav` at `8/6.2` speed (stopped on skip). All 14 districts map via `DISTRICT_MUSIC` to `mercado`, `neon` or `paquetes` (Puerto Grúa uses `neon`), alongside overtime and victory cues. Allow muted play. | S8, A2 |
| RNF-01, RNF-02, RNF-04, RNF-06 | Join from desktop or horizontal mobile browsers. Keep rooms isolated, conceal answers until reveal and maintain consistent results online and on an offline LAN. | I1, I2, I3, I6, S1, S9 |
| RNF-03, RNF-05 | Target a mean of 30 fps at 1280 × 720, a 5–15 minute match and roughly 40% question time to 60% minigame time. At the final screen, download the anonymous JSON. Divide play time by the sum of play and question time. The export separates inactive time during play, transition time by subtraction and per-browser frame rates. | S2, S7, A1 |

**Use case for the demo.** Daniel and Binhao select Canberra. Marcos selects Sydney. On reveal the robot comments, Marcos falls and the two qualifiers play. If only one contestant had answered correctly, the scoreboard would advance immediately. If none had, everyone would return for a new question.

### A1 · Measuring the 40/60 target

Save one final JSON per match. Run `node scripts/balance.js match1.json match2.json` with new exports only. The tool groups by starting headcount and excludes bots, rehearsals and departures. Keep accelerated fixtures separate. It divides total play time (including overtime) by question plus play time. Other phases count toward elapsed time only. Duel counts reflect multiple hits at reveal, before possible departures. Check spectator seconds and match length separately. A measured ratio needs real matches.

## 3. Project plan

The [work breakdown and acceptance checks](Technical-plan.md) start with a shared round. Then each student adds a feature, tests it and reviews a teammate's change. The table preserves the proposed sequence. Page 4 of the report records contributions and separates completed work from planned milestones.

| December 2026 | Proposed work | Exit evidence |
|---|---|---|
| 12 | Agree on scope, art, sound and question filters. | Versioned design, sample audio and editorial allocation. |
| 13–14 | All three build and understand the common client, server, quiz and Mercado a la fuga. | A recorded round with matching scores and the first automated rule test. |
| 15–17 | Daniel handles filters and delivery, Binhao the broadcast and audio, Marcos Plaza Neón and spectators. Everyone authors and reviews content. | Four clients complete a match and rematch. Every available district runs. |
| 18 | Freeze features. Test groups of two, three and four online and on LAN. | Test log, frame rate, participation and open defects. |
| 19–20 | Fix blockers, rerun checks, finish the eight documents and slides, rehearse and prepare local bots. | Identified build and timed demonstration. |
| 21–22 | Present the rehearsed revision. | Live LAN demonstration or local play with bots. |

A narrow filter may repeat prompts. Show the count and let the host widen it. If content review falls behind, report the actual reviewed count. If synchronization fails, postpone cosmetic additions. If classroom devices cannot communicate, use the rehearsed local fallback and disclose the environment.

## 4. Logical architecture

In Plaza and Paquetes, bots that can dive orient the impulse toward their current movement input. The server still enforces the shared action cooldown and collision rules.

In survival practice with multiple qualifying bots, the server varies how long each bot takes to notice a new tile pattern, reconsider a parcel route or check for a jump. Timing and targets stay private and reset per attempt. The same collision and scoring rules decide the outcome. The S7 simulation in [Testing](Testing.md) compares unresolved rounds with the earlier immediate reactions.

A push uses the avatar's forward axis (`15` impulse strength). The client animates a short two-handed extension and recovery from the server cooldown, including the independent Puerto Grúa push timer. Expansion minigames live in modular server/client pairs (`park.js`, `hazards.js`, `arcade.js`) dispatched via `server/districts.js` and `server/extras.js`. For responsiveness in *Vuelo rasante* and *Alarma de incendios*, the client tracks local aim directly, interpolates helicopters and rival crosshairs between server ticks using `dt`/`sinceSec`, extrapolates missile motion and batches static clouds, aircraft and fire-truck meshes. Collision bounds, raycast hit validation and scoring remain server-authoritative.

For S5 the server places the first three-point coin centrally, varies the position of safe Plaza tiles and avoids occupied starts in the first three package warnings. Later drops may target players. Playtest whether these openings feel fair.

```mermaid
flowchart LR
  UI[Private controls] -->|Input| Room[Room and phase clock]
  Bank[(Private question bank)] --> Quiz[Question and answer checks]
  Room --> Quiz
  Quiz --> Gate{Correct players}
  Gate -->|Zero| Room
  Gate -->|One| Score[Resolve round once]
  Gate -->|Several| Draw[One district draw]
  Draw --> Play[Server simulation]
  Play -->|Tie| Tie[Sudden death]
  Tie --> Play
  Play -->|Winner| Score
  Score -->|Below five| Room
  Score -->|Five| Final[Results and awards]
  Room -->|Public state| View[Portraits, stage and sound]
  Audience[Audience reactions] --> View
```

The server validates the sender, phase and round. The browser renders a shared state and keeps unconfirmed text local. Acknowledgements reveal only that a player has locked in. Answer keys stay private until the server closes the question. Each minigame follows the same setup, simulation and resolution interface. The [round contract](Technical-plan.md#round-contract) defines the branches.

## 5. Physical architecture

RF-08 distinguishes the sole practice entrant from a reconnecting spectator. If the entrant leaves, the remaining guest returns to the lobby. A spectator leaving does not interrupt the trial.

For S2, use `npm run fps -- --headed` and follow the [field checklist](Field-check.md). It measures animation intervals during active play and excludes the draw, travel, countdown and overtime breaks. The reported rate is a browser callback estimate.

For a repeatable local comparison, run `node test/frame-sample.js` after building. One Chrome viewport and three socket clients occupy the lobby. The 24 frame intervals exclude warm-up. Software rendering and the short sample cannot certify classroom performance.

```mermaid
flowchart TB
  Git[Private GitHub repository] --> CI[GitHub Actions checks]
  CI --> Build[Verified build]
  Build --> Cloud[One hosted Node.js process]
  Build --> LAN[One classroom laptop running Node.js]
  Remote[Desktop browsers on separate networks] <-->|HTTPS and WSS| Cloud
  Local[Classroom browsers] <-->|Local network| LAN
  Cloud --- A[(Private JSON and in-memory rooms)]
  LAN --- B[(Local JSON and in-memory rooms)]
```

Each installation serves its own client, media and Socket.IO rooms. The private JSON file contains draft questions. The server stores session IDs, aliases, appearance, current filters, used question IDs, answers and match statistics in memory. Discard round answers after reveal and remove empty rooms. A restart loses active matches. A persistent database would add operational work for a demonstration with no accounts or history.

Render aliases and submitted answers as plain text. Limit input length and reaction frequency. Reject invalid codes, stale messages and actions from ineligible players. Keep secrets outside Git. Start with 20 state updates per second and interpolate locally. Benchmark four clients. Scaling beyond one process would require a routing and room-state strategy. The [demo runbook](Demo-runbook.md) describes the local preflight and LAN fallback. Public hosting is disabled. Classroom network validation remains open.

## 6. Testing report

The [release checks](Testing.md) supersede earlier open items. In particular, four local clients passed a fresh timed rehearsal, the team reported successful LAN play, and a dedicated survival finish test checked all podium seats.

S2 uses the practice menu (`test/district-fps.js`) to sample all 14 districts with four contestants. This avoids random quiz failures and keeps the roulette draw independent of performance measurements. See [field checks](Field-check.md).

S1 and I4 use complementary checks. Run `npm run group` for direct scoring and rematch with three then four browser contexts. Recovery tests use real local sockets. Neither measures classroom network performance.

**Earlier verified build (19 December 2026, `main` `b7f7391`, PR `#53`).** Local Windows Node `26.2.0` checks on `ee24c48` passed formatting (`npm run check`), `177/177` automated tests (`npm test`, adding `intro-audio`, `expansion`, `park`, `hazards` and `arcade` suites), `npm run build`, `npm run preflight` (21 assets), `npm run smoke`, `node test/studio.js` and `node test/expanded.js` (all 14 districts rendered with zero page errors). Node 24 CI passed on PR `#53` ([run 50491118666](https://github.com/PaxuitoGIT/dont-fall/actions/runs/50491118666)) and on `main` ([run 50491683296](https://github.com/PaxuitoGIT/dont-fall/actions/runs/50491683296)). Classroom laptop S2 across all 14 districts, physical offline LAN (S9), human playtests (A1/A2) and a fresh `node test/acceptance.js` run remain open.

**Historical four-district baseline (13 December 2026).** **84 automated checks passed locally in the combined four-district candidate** (incorporating the PR `#14` 53-check baseline, the `#29` integration checks, and the `#15–#27` + `#30` additions). [The testing report](Testing.md) distinguishes executable checks from the 30 planned cases, including socket integration coverage for `I1`, `I4`, `I6`, `I8` and `I10`, repeated tie simulations across all three earlier districts plus Barrido municipal departure checks, portable Node 22+ LAN launcher checks and before/after TDD logs ([red](../evidence/I4-I10-red.txt), [green](../evidence/I4-I10-green.txt)). A browser exercise played all four districts, verified live host-to-guest filter modal sync, reached five points on the 3D podium and rematched with round and score counters reset using accelerated fixtures. A separate practice run went through a complete round at normal speed. The following V-model links connect each design decision to a verification level.

| Design basis | Planned verification | Examples of expected results |
|---|---|---|
| Rules and data | Unit tests U1–U9 | Duplicate resolution leaves five points unchanged. Accept a valid answer at 9.99 seconds and reject one at 10.01. Check 300 unique IDs, 30 mixed blocks, filters of 0, 1, 5, 16 and 17 and cycle boundaries. |
| Component contracts | Integration tests I1–I10 | Race two requests for the last place. Check private replies, host departure, tie resolution, matching start times and audience isolation. |
| Complete build | System tests S1–S9 | Finish and replay on two networks. Test every question format, missing media, camera framing, controls, captions, audio and performance. |
| Group experience | Acceptance tests A1–A2 | Record willingness to replay, time spent observing and fatigue after repeated voice cues. |

For each case in the [test matrix](../Pruebas.md), record date, commit, tester, environment, input, expected and observed behavior, status, evidence, linked defect and retest. Attach CI logs and disclose open failures. Exclude transitions from the play-time ratio. Ten full questions and six 24-second games would produce 41% and 59%. This is a timing estimate.

## 7. User guide

The final podium includes all contestants, including those eliminated in the last district. A crown identifies the winner. The adjacent standings show the scores. Choose Revancha to keep the room and reset the match.

Empezar plays the local entrance theme (`entrada.wav` at `8/6.2` speed) during the 6.2 s camera orbit. The music slider controls it. Voting to skip the opening stops the track as the first question appears (one vote suffices when solo with bots).

In Hora punta (`4`), tap W to hop forward, avoid vehicles and ride crane platforms across gaps. Distance decides the winner at timeout.

Set the presenter slider to zero to keep the music at its chosen volume throughout speech cues. If the browser blocks audio preference storage, changes apply to the current session.

In Vestuario, pick an illustrated option directly or use the arrows to cycle through shirts, hair, expressions and accessories. The highlighted tile shows the current choice. Reserved colours stay disabled.

1. Use [the local address](http://127.0.0.1:3173) on the host computer after following the [run instructions](../../README.md). For multiple laptops, connect to the same LAN service. Select **Crear sala**, share the room code and have friends select **Unirse**. Check your names on screen.
2. When projecting, enable the screen control to hide your selection until the reveal. Choose a colour, face, hair and accessories. Practise with WASD or arrows, Space to jump and left click to push (with a live cooldown gauge). The host chooses difficulty and topics. If the pool is small, add topics or accept possible repeats.
3. Select **Empezar**. The opening 6.2 s 360° camera tour plays with `entrada.wav` (unanimous skip vote available; one vote suffices solo with bots) and preserves the full ten seconds to answer. Read the Spanish prompt, click an option or press its number to submit immediately. For typed questions, enter the full answer and press Enter.
4. Watch the reveal. A sole correct answer earns one point. If several players qualify, a 3-slot 4.2 s suspense roulette selects one of the 14 playable districts (`0..13`): collect coins in Mercado a la fuga (`0`), match symbols in Plaza Neón (`1`), dodge parcels in Lluvia de paquetes (`2`), jump the rotating harbor bar in Puerto Grúa (`3`, consolidating Barrido municipal), hop lanes in Hora punta (`4`), hold the moving golden ring in Rey del parque (`5`), repeat note pads in Memoria musical (`6`), deliver houses across a 3×3 street grid in Obra exprés (`7`), dodge smooth chain/wild bombs in Estallido en cadena (`8`), clear seven staggered rooftops in Salto de altura (`9`), outlast tumbling tiles in Suelo en obras (`10`), pilot a helicopter by mouse/WASD in Vuelo rasante (`11`), pass the confetti hot potato in Bomba de confeti (`12`) or click lit windows on the upright 3-story facade in Alarma de incendios (`13`, one fire truck per active player with water emitted only from your own truck). Left click is the primary action (push, throw, turbo, bomb or water jet). Shift dives where enabled.
5. Move the ghost with the mouse or follow beside a player (`Cambiar foco`). Click to nudge a player or coin every four seconds in Mercado. The overtime coin stays fixed. Other districts allow unlimited pushes or gusts on a three-second cooldown. Camera changes and emoji reactions (`👏`, `👻`) are cosmetic. Return next round. At five points, choose **Descargar estadísticas** before **Revancha** resets the match. The 14 frame-rate entries match `DISTRICTS` (`0..13`). A null value means no interval was measured.

For solo practice add up to three bots in the lobby and adjust the AI difficulty bar from **Fácil** to **Muy difícil** (controlling both trivia accuracy/response speed and minigame skill across all 14 districts, default **Normal**). Hosts can also open **Probar minijuegos** from the lobby to pick any district from the illustrated searchable catalog (solo or with the room, regular or overtime) and switch between them using the compact top dropdown in `#sandbox-bar` without affecting scores. To rehearse the pitch select the Australia option in the filters (which scripts the `Q001` draw to *Vuelo rasante* `11`). On mobile touch browsers, rotate horizontally to unlock the virtual joystick, **Hora punta** D-pad, per-district action buttons and direct touch aiming. The projector icon hides your selection. Use the keyboard to avoid cursor clues. For a rejected code, verify that both browsers reach the same server and that the room has a free seat and has yet to start.

![Lobby with central city](../evidence/lobby.png)

![Private quiz controls](../evidence/question.png)

In solo Mercado overtime the player must collect the gold coin before time expires. A timeout ends the trial without a winner. Retrying does not award match points.

## 8. AI use and evaluation

Character animation is local. The displayed landing squash lasts 260 ms and leaves authoritative positions and hit tests unchanged.

Codex supported brief analysis, rule review, scheduling and documentation. Image generation provided [concept art](../arte/Guia-visual.md). Local synthesis produced [voice B](../arte/audio/v0.6/robot-locutor.wav) and an [original music demonstration](../arte/audio/v1.0/gala-locutor-b.wav). Binhao found an early voice too high and chose the lower version for further listening.

A useful design finding was that a 5–4 game with only one correct answer each round can contain zero minigames. This motivated measuring participation and making difficulty selectable. The effect on real players remains unknown.

During development Codex wrote the server rules, the browser client and automated tests. The U6 deadline test failed on a late answer. Checking the server receipt time fixed the error. The [before](../evidence/U6-red.txt) and [after](../evidence/U6-green.txt) logs show the change. Browser screenshots revealed an empty stage centre and a missing wide shot during falls. The implementation now shows a miniature city and cuts to the trapdoors. The [test report](Testing.md) describes the harness and remaining gaps.

Codex used incremental implementation, 3D visual direction and scene architecture, image generation, Playwright and CI/CD guidance. The resulting evidence covers design, development and testing. The team confirmed the question review. The [AI log](../IA.md) distinguishes generated work from reported team decisions. The [baseline CI run](https://github.com/PaxuitoGIT/dont-fall/actions/runs/49031285007) passed. There is no measured estimate of time saved.
