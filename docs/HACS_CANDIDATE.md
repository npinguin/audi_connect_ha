# Audi Connect 3.0.0b73 — TEST candidate

Experimental HACS TEST. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Preserve correlated charging STOP timeout and recovery evidence across restart and upgrade. Historical evidence never authorizes an automatic retry. Previously lost evidence is not reconstructed.
- Improve responsive native trip statistics cards, keeping labels above values and measurement units together.
- Add missing Dutch, French and German dashboard state labels while preserving native entity states and Home Assistant translations.
- Improve native parking map fallback and explain when the embedded map is unavailable; the Details action opens native Home Assistant More Info.

## Live test

Back up Home Assistant, install the prerelease through HACS and fully restart Home Assistant. Confirm installed and loaded versions, existing native entities, settings, trip history and permissions. Verify the parking map and compact trip cards on the actual HA frontend, and verify that new STOP recovery evidence survives restart without any replay. Retain the V2 fallback; do not delete the integration or repeat uncertain physical commands.

This is an experimental TEST, not stable or upstream merge acceptance. Actual HA lifecycle, upgrade and rollback, physical STOP, timer/source freshness, battery health, vehicle image availability and OEM dossier acceptance remain open. No new OEM functionality or physical command success is claimed.
