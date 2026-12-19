# Don't Fall! · Checkpoint 3

**Binhao, Daniel and Marcos · 13 December 2026 · Four-district build**
[Technical plan](Technical-plan.md) · [Pitch outline](Pitch.md) · [Game design](../GDD.md)

This package covers the eight areas requested for the final pitch. The game now includes Hora punta, a 20-second crossing challenge. Each draw shows four of the five districts, including the selected one. [Local test results and limitations](Testing.md) are available. Team review, classroom validation and hosted deployment are outstanding.

## 1. Business case

The audience reacts in six sections to emphasise reveals, draws and results. This is a local presentation cue with no scoring effect.

A group of classmates has a short break, a laptop each and different levels of trivia knowledge and gaming experience. Can they get into the same game quickly and still enjoy the round when they get an answer wrong?

A browser room opens with a code. The screen divides into avatar close-ups. A wrong answer drops the contestant through a trapdoor for one round. Correct answers can send friends into a miniature city where movement and timing decide who earns the point. The audience can heckle the host without interfering with play.

| Alternative | Benefit | What to investigate |
|---|---|---|
| Trivia alone | Simple controls | Do less knowledgeable players disengage? |
| Skill challenges alone | Frequent action | Do inexperienced players feel competitive? |
| Trivia and miniature districts | A shared reveal and two ways to earn points | How often does each person actually reach a district? |

The academic MVP targets groups of two to four, five playable districts (Mercado a la fuga, Plaza Neón, Lluvia de paquetes, Barrido municipal and Hora punta) and a complete first-to-five match. Accounts, permanent rankings, sales and additional districts fall outside the scope. Test with classmates. Observe unaided joining, individual waiting time and requests for a rematch. Record why someone would leave. A positive response would support a use case for short social activities in class. Commercial demand remains untested.

## 2. Requirements specification

When the host presses Empezar, the server reserves 6.2 seconds for a shared studio flyover before opening the first 10-second question. The camera makes one full orbit, then returns to the stage framing. Reduced-motion browsers hold a fixed view for the same interval. Direct sandbox launches and socket clients that omit the intro flag keep their existing timing.

The draft bank received a wording pass on Q002, Q050, Q096, Q103, Q119, Q139, Q146, Q153, Q156, Q221, Q256 and Q268. The U5 consistency check does not certify factual accuracy. Keep editorial status pending until a student records the source or reasoning and review.

**Host story.** As a host, I want to choose the topics and difficulty and share a code so my group can enter the same contest. The host sees the eligible count, selects Start and receives a clear explanation if the room cannot begin.

**Contestant story.** As a contestant, I want to lock my answer privately and see everyone's answers together at the reveal. If I qualify alongside a friend, we enter the same district and see the same winner.

**Audience story.** As a player who fell, I want to follow a friend, react or use a limited ghost action while I wait. I return to my podium for the next question.

See [the integration record](Integration.md) for the scope of the combined checks. The IDs below match the [working specification](../Requisitos.md). The last column identifies the planned verification cases.

| Requirements | Observable acceptance criteria | Tests |
|---|---|---|
| RF-01, RF-04, RF-05, RF-06, RF-16 | Nobody correct means no point. A sole correct player scores directly. Multiple qualifiers enter one randomly selected district. Only tied leaders play sudden death. Only a sole winner scores. Two unresolved attempts (each up to 9 seconds after a 2.4-second countdown) end the round with no point. | U1, U3, U4, I3, I9, S7 |
| RF-02, RF-08, RF-14, RF-17 | Join by code, enforce capacity, reserve colours, retain custom appearances and reset practice movement. Give host controls to the first connected human. Reserve an interrupted seat for 12 seconds. The match continues. Returning in the same tab restores confirmed answers and score. Explicit exit is immediate. | I1, I4, I7, S6 |
| RF-03, RF-09, RF-12, RF-15, RF-19 | Show two to four avatar close-ups above private inputs. Close after ten seconds or when everyone locks in. Reveal names, answers, solution and robot comment together. Score labels stay visible with long aliases. The illustrated draw follows the server choice, even after skipped frames. | U2, U6, I2, I6, S3 |
| RF-10, RF-18, RF-22, RF-23 | Host controls topic and difficulty. Target 300 reviewed Spanish prompts in 12 subjects across eight formats. The automated comparison covers all draft IDs. Missing flag files are excluded before the draw. Use 50/30/20 in mixed mode and exhaust the selected pool before recycling. | U5, U8, U9, I8, I10, S4 |
| RF-11, RF-13 | Move, jump, collide, push, dive and throw where the district allows. Spectators can follow and react freely. Server-limited ghost nudges can affect play. Shields protect rivals and the overtime coin stays fixed. | I5, S5 |
| RF-07, RF-21 | End on the fifth point. Show a 3D podium alongside the results and awards. Equal scores have equal platform heights. Rematch clears scores and statistics. | U7, S1 |
| RF-20, RF-24 | Use captions for the host, a low synthetic voice and distinct musical cues. Mercado, Plaza, Lluvia de paquetes and overtime have distinct cues. Barrido municipal reuses the Plaza track. Allow muted play. | S8, A2 |
| RNF-01, RNF-02, RNF-04, RNF-06 | Join from desktop browsers. Keep rooms isolated, conceal answers until reveal and maintain consistent results online and on an offline LAN. | I1, I2, I3, I6, S1, S9 |
| RNF-03, RNF-05 | Target a mean of 30 fps at 1280 × 720, a 5–15 minute match and roughly 40% question time to 60% minigame time. At the final screen, download the anonymous JSON. Divide play time by the sum of play and question time. The export separates inactive time during play, transition time by subtraction and per-browser frame rates. | S2, S7, A1 |

**Use case for the demo.** Daniel and Binhao select Canberra. Marcos selects Sydney. On reveal the robot comments, Marcos falls and the two qualifiers play. If only one contestant had answered correctly, the scoreboard would advance immediately. If none had, everyone would return for a new question.

### A1 · Measuring the 40/60 target

Save one final JSON per match. Run `node scripts/balance.js match1.json match2.json` with new exports only. The tool groups by starting headcount and excludes bots, rehearsals and departures. Keep accelerated fixtures separate. It divides total play time (including overtime) by question plus play time. Other phases count toward elapsed time only. Duel counts reflect multiple hits at reveal, before possible departures. Check spectator seconds and match length separately. A measured ratio needs real matches.

## 3. Project plan

The [work breakdown and acceptance checks](Technical-plan.md) start with a shared round. Then each student adds a feature, tests it and reviews a teammate's change. Assignments and available hours still need team agreement.

| December 2026 | Proposed work | Exit evidence |
|---|---|---|
| 12 | Agree on scope, art, sound and question filters. | Versioned design, sample audio and editorial allocation. |
| 13–14 | All three build and understand the common client, server, quiz and Mercado a la fuga. | A recorded round with matching scores and the first automated rule test. |
| 15–17 | Daniel handles filters and delivery, Binhao the broadcast and audio, Marcos Plaza Neón and spectators. Everyone authors and reviews content. | Four clients complete a match and rematch. Every available district runs. |
| 18 | Freeze features. Test groups of two, three and four online and on LAN. | Test log, frame rate, participation and open defects. |
| 19–20 | Fix blockers, rerun checks, finish the eight documents and slides, rehearse and record a backup. | Identified build and timed demonstration. |
| 21–22 | Present the rehearsed revision. | Live demonstration or clearly labelled recording. |

A narrow filter may repeat prompts. Show the count and let the host widen it. If content review falls behind, report the actual reviewed count. If synchronization fails, postpone cosmetic additions. If classroom devices cannot communicate, use the rehearsed local fallback and disclose the environment.

## 4. Logical architecture

In Plaza and Paquetes, bots that can dive orient the impulse toward their current movement input. The server still enforces the shared action cooldown and collision rules.

In survival practice with multiple qualifying bots, the server varies how long each bot takes to notice a new tile pattern, reconsider a parcel route or check for a jump. Timing and targets stay private and reset per attempt. The same collision and scoring rules decide the outcome. The S7 simulation in [Testing](Testing.md) compares unresolved rounds with the earlier immediate reactions.

A push uses the avatar’s forward axis. The client animates a short two-handed extension and recovery from the server cooldown, including the independent Barrido push timer. Collision range and scoring are unchanged.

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

S2 uses the practice menu to sample all five districts with four contestants. This avoids random quiz failures and keeps the four-card draw independent of performance measurements. See [field checks](Field-check.md).

S1 and I4 use complementary checks. Run `npm run group` for direct scoring and rematch with three then four browser contexts. Recovery tests use real local sockets. Neither measures classroom network performance.

**84 automated checks passed locally in the combined four-district candidate** (incorporating the PR `#14` 53-check baseline, the `#29` integration checks, and the `#15–#27` + `#30` additions). [The testing report](Testing.md) distinguishes executable checks from the 30 planned cases, including socket integration coverage for `I1`, `I4`, `I6`, `I8` and `I10`, repeated tie simulations across all three earlier districts plus Barrido municipal departure checks, portable Node 22+ LAN launcher checks and before/after TDD logs ([red](../evidence/I4-I10-red.txt), [green](../evidence/I4-I10-green.txt)). A browser exercise played all four districts, verified live host-to-guest filter modal sync, reached five points on the 3D podium and rematched with round and score counters reset using accelerated fixtures. A separate practice run went through a complete round at normal speed. The following V-model links connect each design decision to a verification level.

| Design basis | Planned verification | Examples of expected results |
|---|---|---|
| Rules and data | Unit tests U1–U9 | Duplicate resolution leaves five points unchanged. Accept a valid answer at 9.99 seconds and reject one at 10.01. Check 300 unique IDs, 30 mixed blocks, filters of 0, 1, 5, 16 and 17 and cycle boundaries. |
| Component contracts | Integration tests I1–I10 | Race two requests for the last place. Check private replies, host departure, tie resolution, matching start times and audience isolation. |
| Complete build | System tests S1–S9 | Finish and replay on two networks. Test every question format, missing media, camera framing, controls, captions, audio and performance. |
| Group experience | Acceptance tests A1–A2 | Record willingness to replay, time spent observing and fatigue after repeated voice cues. |

For each case in the [test matrix](../Pruebas.md), record date, commit, tester, environment, input, expected and observed behavior, status, evidence, linked defect and retest. Attach CI logs and disclose open failures. Exclude transitions from the play-time ratio. Ten full questions and six 24-second games would produce 41% and 59%. This is a timing estimate.

## 7. User guide

Empezar plays the local entrance theme during the camera orbit. The music slider controls it. Skipping the opening stops the track as the first question appears.

In Hora punta, tap W to hop forward, avoid vehicles and ride crane platforms across gaps. Distance decides the winner at timeout.

Set the presenter slider to zero to keep the music at its chosen volume throughout speech cues. If the browser blocks audio preference storage, changes apply to the current session.

In Vestuario, pick an illustrated option directly or use the arrows to cycle through shirts, hair, expressions and accessories. The highlighted tile shows the current choice. Reserved colours stay disabled.

1. Use [the local address](http://127.0.0.1:3173) on the host computer after following the [run instructions](../../README.md). For multiple laptops, connect to the same LAN service. Select **Crear sala**, share the room code and have friends select **Unirse**. Check your names on screen.
2. When projecting, enable the screen control to hide your selection until the reveal. Choose a colour, face, hair and accessories. Practise with WASD or arrows, Space to jump and left click to push (with a live cooldown gauge). The host chooses difficulty and topics. If the pool is small, add topics or accept possible repeats.
3. Select **Empezar**. The opening 360° camera tour always plays before the first question and preserves the full ten seconds to answer. Read the Spanish prompt, click an option or press its number to submit immediately. For typed questions, enter the full answer and press Enter.
4. Watch the reveal. A sole correct answer earns one point. If several players qualify, follow the district instructions. Collect coins in Mercado a la fuga, reach a matching symbol in Plaza Neón or dodge marked drop zones in Lluvia de paquetes. In Barrido municipal, press Space to clear the rotating arm and stay inside the circle. Shift dives where enabled. Left click throws when carrying a ball or pushes in survival districts.
5. Move the ghost with the mouse or follow a player. Click to nudge a player or coin every four seconds in Mercado. The overtime coin stays fixed. Other districts allow unlimited pushes or gusts on a three-second cooldown. Camera changes and emoji reactions are cosmetic. Return next round. At five points, choose **Descargar estadísticas** before **Revancha** resets the match. The five frame-rate entries cover Mercado, Plaza, Lluvia de paquetes, Barrido municipal and Hora punta respectively. A null value means no interval was measured.

For solo practice add up to three bots in the lobby and adjust the AI difficulty bar from **Fácil** to **Muy difícil** (controlling both trivia accuracy/response speed and minigame skill across all five districts, default **Normal**). Hosts can also open **Probar minijuegos** from the lobby to launch any district directly (solo or with the room, regular or overtime) via the in-game testing bar without affecting scores. To rehearse the pitch select the Australia option in the filters. The projector icon hides your selection. Use the keyboard to avoid cursor clues. For a rejected code, verify that both browsers reach the same server and that the room has a free seat and has yet to start.

![Lobby with central city](../evidence/lobby.png)

![Private quiz controls](../evidence/question.png)

In solo Mercado overtime the player must collect the gold coin before time expires. A timeout ends the trial without a winner. Retrying does not award match points.

## 8. AI use and evaluation

Character animation is local. The displayed landing squash lasts 260 ms and leaves authoritative positions and hit tests unchanged.

Codex supported brief analysis, rule review, scheduling and documentation. Image generation provided [concept art](../arte/Guia-visual.md). Local synthesis produced [voice B](../arte/audio/v0.6/robot-locutor.wav) and an [original music demonstration](../arte/audio/v1.0/gala-locutor-b.wav). Binhao found an early voice too high and chose the lower version for further listening.

A useful design finding was that a 5–4 game with only one correct answer each round can contain zero minigames. This motivated measuring participation and making difficulty selectable. The effect on real players remains unknown.

During development Codex wrote the server rules, the browser client and automated tests. The U6 deadline test failed on a late answer. Checking the server receipt time fixed the error. The [before](../evidence/U6-red.txt) and [after](../evidence/U6-green.txt) logs show the change. Browser screenshots revealed an empty stage centre and a missing wide shot during falls. The implementation now shows a miniature city and cuts to the trapdoors. The [test report](Testing.md) describes the harness and remaining gaps.

Codex used incremental implementation, 3D visual direction and scene architecture, image generation, Playwright and CI/CD guidance. The resulting evidence covers design, development and testing. Students still need to review the code, correct any misleading generated questions and record which changes they accepted. The [baseline CI run](https://github.com/PaxuitoGIT/dont-fall/actions/runs/49031285007) passed. There is no measured estimate of time saved.
