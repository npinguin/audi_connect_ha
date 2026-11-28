# Audi Connect 3.0.0b57 — vehicle management and reliability

Experimental HACS TEST prerelease. V2 remains the default and fallback; V3 is opt-in. This is not a stable release.

## What's changed

- A separate daily vehicle management panel provides Overview, Charging, Climate, Access, Location, Trips, Service, Vehicle and Settings. The optional administrator-only Engineering Workbench remains independent.
- Use existing native vehicle controls, configuration, charging targets and profiles, climate settings, parking maps, recorded trip history and official documentation according to Home Assistant permissions. Native integration operation does not depend on panel registration.
- Local service and dealer preferences save without reloading the account or polling the vehicle. The panel retains authorized edits and focus across updates, distinguishes retained identity and capture times, and presents available read-only timer details.
- Trip history supports date filtering, observed period totals, coverage counts, and JSON/CSV export. English, Dutch, French and German labels and responsive layouts are provided.
- Includes intervening reliability improvements: single-attempt mutation transport, bounded quota recovery, capture-aware observations, location AC current selection where supported, trip normalization and independent optional Data Act handling.

## Upgrade and test

Back up Home Assistant before upgrading the existing integration and restarting. Select V3 only to test the experimental experience. Verify the Audi Connect sidebar and native device settings, account and vehicle permissions, local settings persistence, actual vehicle readback, map, trip archive, restart/reload and V2 rollback. Opening tabs does not issue vehicle commands. Independently observe charging START/STOP and charge power; an accepted request is not proof of physical execution.

## Known limitations

Q5 charging STOP physical reliability is not yet proven resolved. Location AC current requires applicable vehicle and physical readback evidence. Manufacturer metadata recovery, OEM timer writes and actual EU Data Act portal delivery remain unproven; unsupported or unavailable values are not fabricated. The panel shows reported schedules without inventing write support. Actual authenticated HA frontend, vehicle and provider acceptance remain pending. Automations must use original vehicle capture timestamps rather than HA entity update times when determining data freshness.
