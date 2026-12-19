# Field checks for the classroom build

Binhao confirmed a successful team LAN match on 19 December 2026. No controlled internet-disconnection record, laptop timing log or audio preference survey was supplied. The following protocol is available for further measurements. The classroom fallback is local play with bots.

## Before the session

Record the build SHA, player count, laptop models, browser versions, resolution and network type. Ask permission before recording feedback and use anonymous seat numbers. Run npm run build and npm run preflight on the host. For offline LAN, disconnect the router's internet uplink while keeping local Wi-Fi available. Use npm run lan and join the displayed address on a second laptop. Keep internet deployment disabled until authorised.

## Repeatable S2 run

Build with Node 24, then run `npm run fps -- --headed` on each demonstration computer with Chrome visible and the power mode recorded. Keep the window in the foreground. The fixture reads all 14 district cards in the practice menu and enters each with three normal bots and one idle player. It returns to the lobby between samples to clear overtime. Clocks, physics, spawns and winners run normally. Rerun if WebGL is unavailable or the tab loses visibility. Do not mix these sessions into A1.

Each JSON line reports a district, the number of animation intervals, their total time in milliseconds, mean FPS and the 95th percentile of interval duration. A slow interval means a visible hitch may have occurred. Compare each unrounded mean to 30. A result below target is recorded as `atLeast30: false` and does not stop the next district. Check the renderer before interpreting results. Use `npm run fps -- --software` only for a separate software baseline.

## What to check

| Case | Exercise | Evidence to record |
| --- | --- | --- |
| S9 | Load a visual question and play audio without internet. Reload one browser in the middle of a round. Check the same standings and rematch on both machines. Repeat from two networks only after hosting is authorised. | Network type, reconnect time, missing assets and score discrepancies |
| S2 | Use 1280 × 720, a visible foreground tab and each available district. Identify symbols without relying on colour. | FPS per device and district against 30 FPS. Leave missing samples blank. |
| A1 | Play normal matches with 2, 3 and 4 people, without Pixel or rehearsal. Include a spectator round. | One anonymous export per match, duration against 5–15 minutes, active minigame share against 60%, waiting time, frustration and willingness to replay |
| A2 | Compare normal sound, no music and no presenter. Rotate the order across groups. | Countdown clarity, preferred setting and fatigue after several rounds |

## Session record

| Build and devices | Case | Observed behaviour | Pass, fail or blocked | Next action |
| --- | --- | --- | --- | --- |
| | | | | |

Do not average missing samples. Separate accelerated, bot, interrupted and human sessions. Preserve earlier records and identify the revision tested after a fix.
