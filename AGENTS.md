# Don't Fall! · Instructions for coding agents

This repository is the shared starting point for Binhao, Daniel and Marcos. Work in Spanish with the team by default. Write game text in Spanish, code and academic deliverables in English. Explain changes so that a student can reproduce the result and defend the reasoning in the ten-minute Checkpoint 3 pitch.

## Start here

1. Read the [handoff](.claude/handoffs/2026-12-12-224110-first-playable.md) for the baseline, suggested first tasks and pending validation. Check [CONTRIBUTING.md](CONTRIBUTING.md) for the actual Git commands.
2. Run `git status -sb`, `git remote -v` and `git log -5 --oneline`. Preserve existing changes. Identify whether origin is a personal fork or the shared upstream. Never paste credentials into logs or PRs. Before committing, check `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT`. Use the contributor's configured Git identity. Never override it with a tool name or another contributor's details.
3. Match the requested change to [requirements](Docs/Requisitos.md) and [test cases](Docs/Pruebas.md). Use [the implementation map](Docs/en/Technical-plan.md) and current source to check what actually exists. [The GDD](Docs/GDD.md) includes future ideas. The files under Docs/historial are historical.
4. Work on one short branch off the latest shared main. Use `codex/<short-task>` for agent branches. Push to the contributor's fork and target `PaxuitoGIT/dont-fall:main` when asked to submit. Binhao can use a topic branch on the original. Keep main for reviewed changes. Never force-push shared history.

## Keep the demo playable

- Desktop browser, 2–4 players, 10 seconds per question. First to five wins. Zero correct gives no point, one correct scores directly, multiple correct players enter the same district. A tie only keeps tied leaders. Award at most one point per round.
- Only the server validates membership, host actions, round IDs, deadlines, eligibility, collisions, winners and scores. Keep keys, private answers and accepted variants out of public snapshots until reveal. Camera changes and emoji reactions are cosmetic. Preserve RF-13 ghost actions. Mercado allows a nudge every four seconds and protects the overtime coin. The other districts allow unlimited actions with a three-second cooldown. Enforce cooldowns and player shields on the server. Ghosts never directly award points or change deadlines.
- Keep the stage, split portraits, trapdoors, draw, camera travel and all 14 playable districts (`0..13`, see `server/districts.js`). Mercado a la fuga (`0`) uses coins. Plaza Neón (`1`) uses shapes and colours. Lluvia de paquetes (`2`) uses falling parcels. Puerto Grúa (`3`, consolidating Barrido municipal) uses a rotating harbor arm, jump and push. Hora punta (`4`) uses lane hops, traffic and crane platforms. Rey del parque (`5`) uses a moving Lissajous ring. Memoria musical (`6`) uses wider single-symbol arcade pads. Obra exprés (`7`) uses a 3×3 street grid and left-click turbo. Estallido en cadena (`8`) uses smooth bombs and wild hazards. Salto de altura (`9`) uses 7 staggered rooftops and a sweep bar. Suelo en obras (`10`) uses tumbling tiles. Vuelo rasante (`11`) uses mouse/WASD helicopter flight over dark scrolling strips with embedded helipads. Bomba de confeti (`12`) uses hot potato with a central fountain and boost pads. Alarma de incendios (`13`) uses an upright 3-story facade, per-player trucks and local-only water jet. Preserve the 6.2 s intro flyover with synced `entrada.wav` and unanimous skip vote (1 vote when solo with bots), the 3-slot 4.2 s suspense roulette, left-click primary action, rehearsal toggle, discreet keyboard projection, mute controls and LAN-ready local resources.
- The 300 Spanish questions are drafts. Update [the runtime JSON](server/questions.json) and [the review worksheet](Docs/Banco-editorial.csv) together by ID. Preserve Q001 for rehearsal, 12 topics, eight formats, 150 easy, 90 medium and 60 hard. Keep the 5/3/2 mixed queue and filter boundaries.

## Find the right module

| Change | Entry points |
|---|---|
| Room flow, scoring, rematch | `server/room.js`, `test/room.test.js` |
| Network, host transfer, isolation | `server/http.js`, `test/socket.test.js` |
| Movement and minigame rules | `server/arena.js`, `server/districts.js`, `server/extras.js`, `server/park.js`, `server/hazards.js`, `server/arcade.js`, `test/arena.test.js`, `test/expansion.test.js`, `test/park.test.js`, `test/hazards.test.js`, `test/arcade.test.js` |
| Answers and content | `server/quiz.js`, `server/bank.js`, quiz, bank and format tests |
| Input, views, 3D, sound | `client/app.js`, `client/ui.js`, `client/game.css`, `client/studio.js`, `client/sound.js`, `client/poster-art.js`, `client/park.js`, `client/hazards.js`, `client/arcade.js`, `test/intro-audio.test.js`, `test/expanded.js` |
| Packaging and CI | `scripts/build.js`, `.github/workflows/game.yml` |

## Before handing back a change

- Use Node 24 to match CI. Run `npm ci` on a fresh checkout, then `npm run check`, `npm test`, `npm run build`. Run `npm run smoke` after game changes. Use `npm run group` for accelerated group scoring and `node test/acceptance.js` for a timed four-socket rehearsal. Use `node test/studio.js` for projection or audience changes and `npm run practice` for normal timing. See [README](README.md) for browser setup.
- Add a focused regression test for bug fixes. Record what you actually ran, failures, remaining risks and the requirement covered. Keep generated output local unless selecting evidence for the course. Preserve earlier evidence and add dated results for new revisions.
- Update the affected [academic sections](Docs/en/Capstone.md) and [AI log](Docs/IA.md). Distinguish the agent's suggestion, the student's decision and observed results. Never invent student work, sign-off, human playtests or CI runs.
- Prepare the [PR template](.github/pull_request_template.md) and request review by a teammate. Keep production settings and deployment credentials out of gameplay changes.
