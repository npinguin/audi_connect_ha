# Audi Connect 3.0.0b66 — native HA details and evidence reliability

Experimental HACS TEST. V2 remains the default and independent fallback; V3 and optional sources remain opt-in.

- Click native entity values, manufacturer model and year, overview status, battery, range and charging details to open Home Assistant's standard more-info popup. No custom inspector or clipboard UI.
- Preserve independent model/year provenance and actual native response observation times. Duplicate VIN records cannot replace previously accepted identity. Reviewed year-only evidence does not refresh the retained model.
- Normalize complete uniquely identified timer lists and preferred charging windows independently of response order. Genuine same-capture conflicts and old or undated vehicle evidence remain uncertain.
- Localize final charging STOP notifications using Home Assistant's standard translation service (English, German, Dutch and French, with native English fallback). Preserve existing command context, eligibility, verification and retry limits.
- Reuse existing owners and native HA components. No new runtime state, dependency, polling request, control path or backend.

## Live test

Back up Home Assistant and upgrade via HACS. Confirm native more-info dialogs, existing entity IDs, settings, recorder history and V2/V3 rollback. Verify model/year source and observation timestamps, charging modes, actual timer schedules and physical charging START/STOP using independent charger power. Confirm notification language and that no automatic retry occurs outside the existing explicit opt-in and safety gates. Actual Q5 STOP behavior, genuine timer conflicts, intermittent GraphQL availability, battery-health values and authorized manufacturer dossier access still require real provider or vehicle evidence. Do not repeatedly send failed commands. This is not stable promotion or upstream merge acceptance.
