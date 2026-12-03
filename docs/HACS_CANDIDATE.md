# Audi Connect 3.0.0b68 — vehicle reference and timer diagnostics

Experimental HACS TEST. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Recognize the reviewed manufacturer model wording for the 2025 Q8 TFSI e with or without the explicit power suffix, including tiptronic. Display the existing nominal specifications and rescue sheets for the matching identity.
- Add an official model-series assembly location reference, explicitly not an individual vehicle production record.
- Report which normalized fields differ when native timer observations conflict, without exporting schedule values or identifiers. The conflict remains invalid; this is diagnostic evidence, not a change to timer operation.
- Retain the native Audi login, optional EU Data Act, VIN-specific manual handoff and existing entities, history, settings and command behavior. No new external provider, API polling, dependency or storage.

## Live test

Back up Home Assistant, upgrade via HACS and restart. Check login, entity IDs, recorder history, trips, optional Data Act, local service preferences and rollback. Verify the Q8 model reference and localized manual link. Compare charging and climate timer data with the vehicle; a newly observed conflict may provide changed field names in diagnostics. Restored conflicts may lack comparison evidence. Physical STOP on the reported Q5 remains unresolved; HTTP acceptance is not physical proof. Individual factory data, battery health and manufacturer image availability require verified provider evidence.

Download diagnostics via Settings → Devices & services → Audi Connect → three-dot menu → Download diagnostics. Review the export before sharing and include relevant expected versus actual results and independent vehicle or charger evidence. Do not share credentials, raw responses or private identifiers.

This is not stable promotion or upstream merge acceptance.
