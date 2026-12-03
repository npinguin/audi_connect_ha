# Audi Connect 3.0.0b67 — consolidated vehicle information and simplification

Experimental HACS TEST. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Display the vehicle VIN to authorized administrators and open the official VIN-specific owner manual in the user's supported language.
- Show reviewed manufacturer model references and localized official rescue sheets only for a matching manufacturer model and model year (initial reference: 2025 Q8 TFSI e). These nominal specifications are not live vehicle readings or charging control limits.
- Retire the separate experimental myAudi website data source because a reliable general authentication contract is unavailable. Upgrade removes only its three obsolete local options. Native Audi authentication, EU Data Act, local service details and the external myAudi link remain supported as before. No synchronized individual service history, warranty or factory equipment is claimed.
- Preserve existing devices, entities, services, trips, settings and command behavior. No additional polling, dependency or charging recovery route.

## Live test

Back up Home Assistant, upgrade via HACS and restart. Check existing login, V2/V3 rollback, entity IDs, recorder history, trips, optional Data Act, local service settings, VIN/manual language and model-reference matching. Check actual charging mode, timers, capture timestamps and command results against the vehicle. Physical STOP on the reported Q5 remains unresolved; do not repeatedly send failed commands or treat HTTP acceptance as physical success. Intermittent manufacturer metadata and battery-health availability require actual provider evidence.

Download diagnostics via Settings → Devices & services → Audi Connect → three-dot menu → Download diagnostics. Review the export, share only the sanitized Audi Connect data, and provide integration/HA version, model/year/powertrain, market, timestamp with time zone, expected versus actual result and independent vehicle or charger evidence where relevant. Do not share raw credentials, OAuth callback URLs or private payloads. Diagnostics do not request new cloud data.

This is not stable promotion or upstream merge acceptance.
