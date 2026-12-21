# Don't Fall!

[Checkpoint 3 report](Docs/en/Delivery/Dont-Fall-Capstone.pdf) · [Figures and evidence](Docs/en/Delivery/README.md)

A Spanish-language browser game show for two to four classmates. Answer privately, watch the reveal and compete in a toy city. First to five wins.

**Equipo · Empieza aquí** → [Guía de forks y pull requests](CONTRIBUTING.md) · [Contexto para tu agente](AGENTS.md) · [Primeras tareas y pendientes](.claude/handoffs/2026-12-12-224110-first-playable.md)

![Game menu](Docs/evidence/home.png)

[Combined test record](Docs/en/Integration.md) · [Classroom protocol](Docs/en/Field-check.md)

## Run locally

Use Node.js 24 to match CI. From the project root, run `npm ci`, `npm run build` and `npm start`. On Windows PowerShell, use `npm.cmd` if script execution is restricted. Open [the local game](http://127.0.0.1:3173) in a desktop browser. Run the build again after changing client code. Use Ctrl+C to stop a foreground server.

Choose **Crear sala**, enter a name and share the five-character code. A second window can join with **Unirse a sala**. For solo practice select **Añadir rival de práctica** to add up to three bots (Pixel, Byte and Chip) and adjust the **Dificultad de la IA** slider from **Fácil** to **Muy difícil**. Bots know the answer in rehearsal-style practice, though lower AI profiles introduce misses across formats; two or more bots guarantee a duel even when every human misses. Hosts can also open **Probar minijuegos** to launch any of the 14 playable districts directly without affecting scores. Avoid including practice matches in balance measurements.

For a classroom rehearsal, keep Cultura general and Mixta or Fácil enabled and select **Ensayo · Empezar con Australia (Vuelo rasante)** in the question settings; answering Australia scripts the first roulette draw to **Vuelo rasante** (`11`). Enable the monitor icon before projecting. Use 1–4 or click once to submit an option. Enter submits a typed answer. The answer order changes. For a live duel at least two people must select Canberra. On mobile touch devices, rotate horizontally to unlock the virtual joystick, **Hora punta** D-pad, per-district action buttons and direct touch aiming.

The default server only accepts local connections. For a permitted classroom network, run `npm.cmd run preflight` after building, then `npm.cmd run lan`. Use the printed URL on all machines. See the [demo runbook](Docs/en/Demo-runbook.md) for adapter selection and fallback. Other participants open the host laptop's LAN address on port 3173. All browsers must reach the same server. No external API or CDN is needed after installation. Rooms are temporary and a process restart ends every match.

## Verify

| Command | Evidence |
|---|---|
| `npm run check` | Consistent formatting across JS, HTML and CSS |
| `npm test` | Rules, all 300 question keys, mixed pools, deadlines and isolated Socket.IO rooms |
| `npm run smoke` | Two isolated browser contexts, all playable districts, accelerated round ends, victory and rematch |
| `npm run mobile` | Emulated mobile portrait lock, landscape touch HUD, lobby, all 14 districts (`0..13`), ghost tap and rehearsal draw |
| `node test/studio.js` | Projection and audience controls with one browser and three socket clients |
| `npm run group` | Three then four Chrome contexts on one machine, accelerated direct scoring, standings and rematch |
| `npm run fps` | Measure all 14 playable 1280 × 720 district rounds with three bots. Use `npm run fps -- --headed` on the classroom laptop. See [field checks](Docs/en/Field-check.md). |
| `node test/expanded.js` | Open all 14 playable districts in Chrome and verify zero page errors |
| `npm run practice` | One round against Pixel at normal speed with a fixed prompt |

Build first for browser tests. Tests use installed Chrome on Windows. On Linux, run `npx playwright install --with-deps chromium` first. Screenshots appear under `output/playwright`. Test clocks and controlled positions exist only in the local test harness.

## Team and delivery

Use short branches and submit pull requests to [PaxuitoGIT/dont-fall → main](https://github.com/PaxuitoGIT/dont-fall/pulls). Keep the requirement, code, tests and a short review note together. The [workflow](.github/workflows/game.yml) runs checks and packages the game on pull requests and main pushes. [Check current runs](https://github.com/PaxuitoGIT/dont-fall/actions/workflows/game.yml). Fork PRs use read-only access without repository secrets. Deployments remain off unless the project explicitly configures the demo environment, the ENABLE_DEPLOY variable and the DEPLOY_HOOK secret. A hosted instance needs the same Node build, a public interface through HOST, the assigned PORT and WebSocket support. Check the health endpoint and a complete round after deployment. Use the last rehearsed commit for rollback.

- [Checkpoint 3 package](Docs/en/Capstone.md) · [Test report](Docs/en/Testing.md) · [Pitch](Docs/en/Pitch.md)
- [Spanish user guide](Docs/Guia.md) · [Game design](Docs/GDD.md) · [Question review sheet](Docs/Banco-editorial.csv)
- [AI evidence](Docs/IA.md) · [Third-party notices](Docs/en/Notices.md)
