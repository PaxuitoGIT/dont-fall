# Don't Fall! · Demo Runbook (RNF-06, S9)

Reproducible steps for Windows PowerShell and Node 24. Deployment stays disabled. Only use an approved private classroom network.

## 1. Build and Offline Preflight

1. Confirm Node 24 (`node -v`). Use `npm.cmd` if PowerShell blocks scripts.
2. From a source checkout, install dependencies and build before going offline. For the prebuilt CI server artifact run only the first command.
   ```powershell
   npm.cmd ci
   npm.cmd run build
   ```
3. Run the offline local check against compiled `dist` on `localhost` with two clients.
   ```powershell
   npm.cmd run preflight
   ```

## 2. Classroom LAN (`scripts/lan.js`)

`npm run lan` requires a prior build and listens on one private IPv4 on port `3173`. One private IPv4 is auto-selected. For multiple adapters, select the classroom address shown by `ipconfig`.

```powershell
$env:LAN_IP = '192.168.1.20' # only with multiple private IPv4 adapters
npm.cmd run lan
```

Confirm `http://<LAN_IP>:3173/health` returns `ok`.

## 3. Multi-Laptop Validation (S9)

Disconnect external internet on the LAN and open `http://<LAN_IP>:3173` on at least two separate laptops. Use a third client to test reactions when two qualify.

- Confirm all laptops use the same server URL and room code.
- Complete a round covering a graphic question, music and mute, spectator reactions, matching scores and podium return.

## 4. Optional Cloud Hosting

Deployment remains disabled (`ENABLE_DEPLOY` off). A future host needs WebSocket support and one process with in-memory rooms.

- Build with `npm ci`, then `npm run build`.
- Set `HOST=0.0.0.0` and service `PORT`.
- Start with `npm start` (single process. Restarts clear rooms).
- Check `/health` and one S9 round across two networks.

## 5. Contingency

- If Wi-Fi isolates participants, use an approved private hotspot or stop LAN mode with Ctrl+C and run `npm.cmd start` on loopback.
- If the live demo fails, roll back to the last rehearsed commit, use two local windows on the host laptop, or play a labelled recording. Freeze deploys during the pitch.

## 6. Evidence Template (Pending)

| Field | Record |
|---|---|
| Date & Commit | YYYY-MM-DD, `<sha>` |
| Tester & Mode | Name, Offline LAN or Cloud |
| Server | Windows, Node 24.x, `<url>` |
| Laptops & Browsers | Laptop 1 and laptop 2 |
| S9 Result | Graphic, music, spectator, scores. Pass or Fail |
| Defects & Evidence | Notes and log or screenshot path |
