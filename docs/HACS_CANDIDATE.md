# Audi Connect 3.0.0b74 — TEST candidate

Experimental HACS TEST. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Keep native vehicle and trip entities registered through temporarily missing data. Expose existing charge mode and departure climate timer evidence on native entities without adding command routes.
- Simplify the Trips journey into the latest trip, one period overview and archive with filters, paging and export. Keep the existing short-term and long-term native metrics accessible. Choose fuel efficiency in L/100 km, km/L, US mpg or UK mpg and electric efficiency in kWh/100 km, km/kWh or mi/kWh. The display choice is per user; totals, individual trip rates, and zero versus missing values retain their meaning. Native measurements, stored trip history and CSV/JSON exports keep their canonical units.
- Use native aggregate access entities and their existing component attributes for inspection. Improve native parking map fallback, state translations, and the distinction between last reported charging state and pending commands.
- Preserve capture ordering, source conflicts and command consent. No new OEM request, automatic action, or additional state machine.

## Live test

Back up Home Assistant, install the prerelease through HACS and fully restart Home Assistant. Confirm installed and loaded versions, existing native entities, settings, trip history and permissions. Verify the trip units and totals against existing data, the native access details and parking map on the actual HA frontend, and the B73 STOP recovery evidence across restart without replay. Retain the V2 fallback; do not delete the integration or repeat uncertain physical commands.

This is an experimental TEST, not stable or upstream merge acceptance. Actual HA lifecycle, upgrade and rollback, physical STOP, timer/source freshness, SoC history, battery health, vehicle image availability and OEM dossier acceptance remain open. No new OEM functionality or physical command success is claimed.
