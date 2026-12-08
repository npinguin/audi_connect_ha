# Audi Connect 3.0.0b75 — RC2 TEST candidate

Experimental HACS TEST for the RC2 quality closure. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Consistent native action presentation using the Home Assistant theme. Confirmed and requested states remain distinct; ordinary charging, climate and window-heating controls use the existing permitted actions directly. Security-sensitive and engineering actions retain confirmation.
- Keep STOP available during a pending START through the existing native dispatch path. Simplify normal command feedback without claiming physical execution; technical evidence remains in native Details and Engineering.
- Present one ordered latest-trip summary, period totals and a paginated archive without scrolling inside cards. Preserve existing trip unit choices, native entity identity, canonical measurements and CSV/JSON exports. Distinguish zero consumption from missing data; retain registered legacy reset trip entities when data is missing.
- Preserve reviewed timer-conflict field names, not schedule contents, across restart; distinguish historical charging selection at receipt from current projection. No new OEM requests, command authority or state machine.

## Live test

Back up Home Assistant, install the prerelease in HACS and fully restart. Confirm installed and loaded versions, existing native entities, settings, trip history and permissions. Review all daily vehicle tabs in light and dark themes on desktop, tablet and phone, including native parking map, localized trip units and absence of internal scrollbars. Verify climate and charging controls only under safe conditions with independent readback; retain V2 fallback and avoid replaying uncertain commands.

This is an experimental TEST input to live acceptance, not stable or upstream merge acceptance. Actual HA lifecycle, upgrade and rollback, physical STOP, timer/source freshness, startup performance, battery health, vehicle image availability and OEM dossier acceptance remain open. No new OEM functionality or physical command success is claimed.
