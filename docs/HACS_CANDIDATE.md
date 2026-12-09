# Audi Connect 3.0.0b77 — functional convergence TEST candidate

Experimental HACS TEST update for V3. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Charging STOP recovery: the optional verification window can be set from 30 to 900 seconds (default remains 300). Longer windows spread the existing request budget over time, without adding reads. One additional STOP at most, only after an exact terminal timeout and a new native still-charging capture within 60 seconds of verification. No restart replay or retry on uncertain outcomes.
- Location: handle delayed registration of the native Home Assistant map card before assigning its state. Keep the existing scoped tracker and native fallback if the map cannot load.
- Retain vehicle identity, images, native entity IDs, charging profiles, settings, command history, trips, permissions and the V2 rollback path. No new provider or extra routine polling.
- Automated qualification targets Home Assistant Core 2026.12.1, including Chromium and WebKit.

## Live test

Back up Home Assistant, install the prerelease in HACS, fully restart and reload the browser. Confirm installed and loaded versions. Check the Location tab on a fresh browser session and after opening a normal HA dashboard, including Safari and reconnect/resume. A native dashboard map card remains the fallback if the dashboard card helpers are unavailable.

For a controlled STOP test on your own plugged-in vehicle, explicitly enable recovery if desired and select a longer verification window (for example 900 seconds). Compare actual charging power with an independent meter and check the reported capture and command timestamps. Delayed OEM telemetry may still prevent a second STOP; HTTP acceptance is not proof of physical execution. Do not rely on remote STOP as a safety interlock.

Share vehicle model/year, region, HA version, installed beta, observed outcome and sanitized evidence. Do not share VINs, credentials or private locations.

This is TEST, not stable acceptance. Physical command delivery, actual map cold-start behavior, timer conflicts, battery health, remaining OEM dossier data, HA lifecycle and rollback remain field qualification objectives.
