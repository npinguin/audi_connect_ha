# Audi Connect 3.0.0b65 — reliability and maintainability

Experimental HACS TEST. V2 remains the default and fallback; V3 and optional sources remain opt-in.

- Preserve half-degree climate settings and staged edits; compare charging-mode options independently of order and duplicate entries.
- Normalize remaining charging time to minutes and reject explicit invalid or out-of-range values. Keep genuine conflicting or undated vehicle evidence uncertain.
- Improve dashboard read-only details, temperature units, localized state labels, model presentation and compact trip statistics.
- Collect completed trips across known response wrappers without changing entity identity, archive ownership or native current/reset/last semantics.
- Extend optional read-only EU Data Act mappings for ambient temperature, battery-care threshold and climate preferences. Expose a battery-health job in explicit read-only engineering scans; no inferred battery-health value or new periodic requests.
- Reuse existing renderers, data contracts and source arbitration; retain native command authorization, independent V2 fallback and existing HA identities.

## Live test

Back up Home Assistant, install through HACS and restart. Verify setup, reauthentication, existing entity identities and history, V2/V3 rollback, capture times, climate settings and actual charging power. Check charging-mode options, timers and ETA with fresh native observations. A backend-accepted START or STOP is not physical execution proof; STOP remains unconfirmed on the reported Q5 and no new retry behavior is enabled. Avoid repeated identical failed commands. Verify archive continuity and optional Data Act freshness and disconnect; battery-health availability depends on actual OEM responses. Manufacturer dossier, myAudi authorization and physical command acceptance remain open. This is not a stable release or upstream merge acceptance.
