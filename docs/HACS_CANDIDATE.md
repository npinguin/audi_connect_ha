# Audi Connect 3.0.0b72 — TEST candidate

Experimental HACS TEST. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- General cleanup of command eligibility, explicit consent, parameter validation, readback, API evidence and ownership.
- Native Discovery coverage exposes 103 canonical attributes, 21 command functions and 46 read/identity references; the vehicle dashboard exposes the same evidence and other permitted native entities.
- Container-responsive layout, accessible feedback, preserved disclosure state and more stable behavior-based regression tests.
- Preserve existing native entity IDs, configuration, recorder history, permissions and command safeguards. No new cloud request is needed to inspect feature coverage.

## Live test

Back up Home Assistant, install this prerelease through HACS and fully restart Home Assistant. Check the installed and loaded version, existing native devices and entities, Discovery coverage attributes, Vehicle & Documents (Feature coverage and Other vehicle entities), normal vehicle tabs, permitted controls, settings, and trip history. Verify V2 fallback and rollback without deleting the integration. Test explicit commands only in safe conditions and verify physical readback independently; do not retry uncertain actions.

This is an experimental TEST, not stable or upstream merge acceptance. Actual installed lifecycle, upgrade and rollback, OEM battery health, images, timer/source freshness, vehicle dossier and physical command acceptance remain open. No missing vehicle value or unverified control is claimed as supported.
