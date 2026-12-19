# Checkpoint 3 · Delivery index

[English report](Dont-Fall-Capstone.pdf) · [Technical appendix](../Capstone.md) · [Test record](../Testing.md) · [Classroom setup](../Demo-runbook.md) · [Source tree](../../../)

The PDF covers the eight written sections in the UAX Checkpoint 3 brief. For the matching game, use the reviewed combination of the [question changes](https://github.com/PaxuitoGIT/dont-fall/pull/55) and [podium fix](https://github.com/PaxuitoGIT/dont-fall/pull/56) on base `e13a5bb`. The team confirmed LAN gameplay and the question review. The [animated PowerPoint](Dont-Fall.pptx), [presentation outline](../Pitch.md) and [Spanish speaking script](../../Guion.md) are ready for rehearsal. The report predates presentation preparation.

| Required area | Pages | Supporting evidence |
| --- | --- | --- |
| Business case | 2 | Problem, alternatives, target group and value |
| Requirements | 3 | [Requirement IDs](../../Requisitos.md) and [acceptance matrix](../../Pruebas.md) |
| Project plan | 4 | Work breakdown, milestones, team roles, risks and CI |
| Logical architecture | 5–6 | Components, trust boundary, state transitions and scoring |
| Physical architecture | 7 | Runtime, network, storage, recovery, limits and security |
| Testing report | 8–9 | Automation, LAN feedback, regression and limitations |
| User guide | 10–11 | Hosting, joining, controls and fallback |
| AI use and evaluation | 12 | [Decision log](../../IA.md), benefits and limitations |

## Figures

Use the vector PDF for print or the 1920 × 1080 PNG for projection.

- Logical architecture · [PDF](Figures/01-logical.pdf) · [PNG](Figures/01-logical.png)
- Physical architecture · [PDF](Figures/02-physical.pdf) · [PNG](Figures/02-physical.png)
- Round flow · [PDF](Figures/03-round.pdf) · [PNG](Figures/03-round.png)

## Browser captures

These are automated browser sessions, not photos of the team LAN test. Temporary codes, synthetic results and short timings belong to the fixtures.

- Smoke test · [home](Figures/home.png) · [lobby](Figures/lobby.png) · [wardrobe](Figures/wardrobe.png) · [question](Figures/question.png) · [reveal](Figures/reveal.png) · [draw](Figures/draw.png) · [market](Figures/market.png)
- Practice catalogue and examples · [catalog](Figures/catalog.png) · [Puerto Grúa](Figures/new3.png) · [Salto de altura](Figures/new9.png) · [Vuelo rasante](Figures/new11.png) · [Alarma de incendios](Figures/new13.png)
- Forced Puerto Grúa finishes · [podium-2](Figures/podium-2.png) · [podium-3](Figures/podium-3.png) · [podium-4](Figures/podium-4.png)

Run `npm run build`, `npm run smoke`, `node test/expanded.js` and `node test/podium.js` to generate fresh captures in `output/playwright/`. Match details may vary.
