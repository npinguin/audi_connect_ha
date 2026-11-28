# Audi Connect 3.0.0b56 — vehicle management

Experimental HACS TEST prerelease. V2 remains the default and fallback; V3 is opt-in. This is not a stable release.

## What's changed

- Audi Connect now offers a separate everyday vehicle management panel: Overview, Charging, Climate, Access, Location, Trips, Service, Vehicle and Settings. The optional administrator-only Engineering Workbench remains separate.
- Use supported native vehicle actions, charging targets and profiles, climate temperature and settings, parking maps, recorded trip history and consumption charts, local service contact and warranty information, and official owner documentation. The panel follows existing Home Assistant read and control permissions.
- The user interface supports English, Dutch, French and German. The existing configuration flow remains the account configuration owner.
- Includes the intervening V3 reliability improvements: single-attempt mutation transport, quota recovery, capture-aware observations, location charging-current selection, trip normalization and optional Data Act handling.

## Upgrade and test

Back up Home Assistant, upgrade the existing integration, and restart. Select V3 only if you want to test the experimental experience. Verify the Audi Connect sidebar with your vehicles and user permissions, the native settings and actual vehicle readback, trip archive, service settings, restart/reload, and V2 rollback. Opening tabs does not dispatch a vehicle command. Explicitly confirm physical actions and independently verify charging START/STOP and other remote controls.

## Known limitations

The native user interface does not implement unproven OEM timer writes or new manufacturer metadata sources. The official manual link opens the Audi site; additional factory data and identity recovery depend on actual OEM availability. Vehicle status may be last-known or unavailable; accepted requests are not proof of physical execution. Live Home Assistant, portal and physical acceptance remain pending.
