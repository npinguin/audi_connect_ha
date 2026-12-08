# Audi Connect 3.0.0b76 — UX hotfix TEST candidate

Experimental HACS TEST update for the V3 vehicle application and Engineering Workbench. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Load one shared Home Assistant-themed stylesheet for both panels and retain it across updates and navigation. Show a clear loading error rather than exposing unstyled controls.
- Improve the narrow vehicle layout: stack the vehicle identity and selector on small panels, keep cards within the available width, and preserve the wider layout.
- Preserve native entity identities, vehicle controls, settings, permissions, history, exports and command safety. No new Audi requests or backend behavior.
- Automated Chromium and WebKit qualification covers both panels in light and dark themes, mobile/tablet/desktop widths, narrow containers, style retention and reconnect.

## Live test

Back up Home Assistant, install this prerelease in HACS, fully restart and reload the browser. Confirm installed and loaded versions. On iPad Safari, open Audi Connect, switch vehicle/function tabs, open Engineering as an administrator, refresh, reconnect and return after leaving the application. Check the HA theme, layout, controls and permissions. If styling cannot load, reload the page; report the device, browser and integration version, without sharing private vehicle data.

This is an experimental TEST input to live acceptance, not stable or upstream merge acceptance. Actual iPad Safari, HA lifecycle, upgrade and rollback, physical vehicle commands and previously outstanding OEM evidence remain field qualification objectives.
