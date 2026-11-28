# Audi Connect 3.0.0b64 — trip polling and Data Act delivery

Experimental HACS TEST. V2 remains the default and fallback; V3 and optional sources remain opt-in.

- Keep OEM current short-term, long-term and last-trip snapshots separate; reject explicitly mismatched trip scopes without overwriting valid history.
- Derive trip completion from the same applicable routes used for polling; retain three-hour complete-cycle and fifteen-minute incomplete-cycle scheduling.
- Report partial Data Act account connectivity when one vehicle receives data and another has an unavailable or denied subscription; preserve individual vehicle status.
- Keep an acknowledged empty Data Act ZIP classified as empty when listed again, including after a temporary failure. Repeated delivery does not imply fresh vehicle data.
- Preserve existing entity identities, archive and source ownership, native control authorization and standalone operation. No additional API calls or Mobility/Energy dependency.

## Live test

Back up Home Assistant, install through HACS and restart. Check short/long/last trip semantics, history, normal refresh cadence and restart continuity. If using EU Data Act, compare portal delivery status, timestamps and empty notices with the integration; check multiple vehicles if available. Verify native telemetry remains independent when optional delivery fails. Do not interpret an empty delivery or unchanged file as fresh vehicle data. The myAudi initial-login HTTP 403, full manufacturer dossier, OEM charging/refuelling history, source semantics and physical command acceptance remain open. Do not repeat the rejected myAudi login route. This is not a stable release or upstream merge acceptance.
