# Audi Connect 3.0.0b58 — coherent vehicle experience

Experimental HACS TEST prerelease. V2 remains the default and fallback; V3 is opt-in. This is not a stable release.

## What's changed

- Vehicle Management groups status, settings and native controls around charging, cabin climate, security, parking, journeys, maintenance and vehicle identity rather than individual sensor cards.
- Access summarizes available door and window observations with individual details on demand. Charging combines native targets, profile and current information. Maintenance distinguishes inspection, oil changes and locally configured service information.
- Trip charts use readable measurement precision without changing stored history or export values. Parking uses the native HA map and reported position, not live GPS. Technical connected-service identifiers remain available on demand.
- The optional administrator-only Engineering Workbench uses matching presentation conventions, task navigation, compact filters and better keyboard focus and disclosure retention. Existing discovery, mapping and evidence functions remain available.
- Request feedback identifies the last recorded outcome without treating old gateway acceptance as current physical execution.

## Upgrade and test

Back up Home Assistant, update the existing integration and restart. Select V3 to test the new experience. Test both the normal Audi Connect sidebar and optional Engineering Workbench on mobile, tablet and desktop, in light and dark themes. Check vehicle selection, permissions, status and settings, supported controls, map, history/export, persistence, restart/reload and V2 rollback. No new Audi request is needed simply to navigate these views. Independently verify physical execution of supported commands; gateway acceptance is not execution proof.

## Known limitations

Live UX and authenticated Home Assistant acceptance of this candidate remain to be performed. Q5 charging STOP reliability, location AC current physical evidence, manufacturer identity recovery, additional VIN-specific OEM records, timer writes and actual EU Data Act portal delivery remain open. Unsupported and unknown data are not fabricated. Use original vehicle capture timestamps for freshness; a cloud poll or HA entity update is not a new vehicle measurement.
