# Audi Connect 3.0.0b63 — source reconciliation and trip efficiency

Experimental HACS TEST. V2 remains the default and fallback; V3 and optional sources remain opt-in.

- Validate Data Act charging preferences against the reviewed values; preserve valid native observations.
- Report differing reviewed source values at the same vehicle capture without assuming a maintenance sign conversion.
- Avoid false same-capture timer conflicts caused only by movement of the vehicle clock with unchanged UTC offset and unchanged schedule.
- Keep the normal trip polling cadence for valid older last-trip responses; recover valid historical trips from partially invalid responses without promoting older data as current.
- Show distance-weighted electricity and fuel consumption per 100 km over the selected period, with matched trip count and distance. Missing values remain missing; measured zero is retained.
- Preserve existing trip storage, native entities, CSV exports and standalone Audi Connect operation. No Mobility or Energy dependency.

## Live test

Back up Home Assistant, install through HACS and restart. Check the Trips & Consumption period filters, pagination, matched consumption coverage and archive continuity. Compare actual timer schedules, capture timestamps and Data Act/native observations with the vehicle. The myAudi initial-login HTTP 403, full manufacturer dossier, maintenance semantics and physical command acceptance remain open. Do not repeat the rejected myAudi login route. This is not a stable release or upstream merge acceptance.
