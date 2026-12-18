# Audi Connect 3.0.0b78 — functional convergence and upstream reconciliation TEST candidate

Experimental HACS TEST update for V3. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Authentication: integrate upstream headless Auth0 sign-in for eligible European accounts with browser fallback, and bound shared native token renewal after primary read rejection. No automatic replay of vehicle commands.
- Charging: integrate location AC current support, keep charging profile and target SoC evidence bound to the actual profile, improve delayed capture and mismatch handling, and retain the B77 bounded STOP recovery and failure notification.
- Timers and climate: preserve independent parent timer and preferred charging-window semantics, report malformed or conflicting schedules as incomplete, separate cabin climate and auxiliary heating evidence, and retain half-degree temperature support.
- EU Data Act: add typed read-only indexed mapping for profiles, timers, plug state, range, access, service and consumption fields. Use actual capture timestamps and explicit identities; do not infer physical slot identity or command authority. Withdraw optional observations and identity when access is revoked or the session changes.
- Vehicle identity and dashboard: refine manufacturer model/year/image recovery and provenance, source-health presentation, read-only details and native map initialization/fallback. Keep existing native entities, settings, permissions, trip and command history, and V2 rollback.
- Integrate six reviewed upstream commits while retaining existing safeguards and architecture. Automated qualification targets Home Assistant Core 2026.12.2, including Chromium and WebKit.

## Live test

Back up Home Assistant, install the experimental prerelease in HACS, fully restart and reload the browser. Confirm installed and loaded versions. Verify Auth0 login and reauth, model and image, entity identities and history, charging profiles and timer details, climate and auxiliary heating, native Location map after cold start and a fresh drive, and optional Data Act connect/disconnect and stale deliveries. Test only authorized vehicle actions under safe conditions.

For a controlled STOP test, use independent charging-power measurement. Recovery remains opt-in, limited to one additional STOP after a terminal timeout and fresh native still-charging capture. The B77 Q5 field report confirmed recovery and notification behavior but physical STOP failed with Audi backend timeouts. HTTP acceptance is not execution proof; do not rely on remote STOP as a safety interlock.

Share vehicle model/year, region, HA version, installed beta, observed outcome and sanitized evidence. Do not share VINs, credentials or private locations.

This is TEST, not stable or upstream merge acceptance. Actual physical STOP, timers/profile and climate behavior, cold-start parking map, representative vehicle and market coverage, remaining Data Act field evidence, battery SoH, authorized digital vehicle dossier, HA lifecycle and rollback remain field qualification objectives.
