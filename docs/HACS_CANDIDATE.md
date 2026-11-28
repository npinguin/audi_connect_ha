# Audi Connect 3.0.0b59 — unified vehicle UX and authentication diagnosis

Experimental HACS TEST prerelease. V2 remains the default and fallback; V3 is opt-in. This is not a stable release.

## What's changed

- One Audi Connect application combines vehicle management and the optional administrator-only Engineering workspace. Navigation follows the selected account and vehicle; native Home Assistant permissions remain authoritative.
- Service and local dealer details are grouped in one card. Existing settings and native controls remain available; locally entered information is not manufacturer service history.
- Identity recovery retains model/year provenance and last-known evidence; an explicit conflicting manufacturer VIN is rejected without removing the account vehicle. Existing trusted Audi render selection is retained.
- Engineering identity evidence exposes bounded issuer category, client match, token expiry and shared CARIAD-token context without displaying credentials. A GraphQL family scan stops on token-exchange denial instead of repeatedly querying a denied family.

## Upgrade and diagnose

Back up Home Assistant, update the existing integration through HACS with prereleases enabled, and restart. Enable V3 and the Audi Connect dashboard; enable Engineering in the advanced options if needed. Select the vehicle and open Engineering to inspect the native CARIAD and GraphQL identity evidence. Run the reviewed read-only identity operation once and record the outcome, model/year/image provenance and sanitized auth context. Do not export tokens or account identifiers. Verify the single application, multi-account vehicle selection, permissions, local Service settings, restart/reload and V2 rollback. Independently verify any supported physical control against actual vehicle behavior.

## Known limitations

This checkpoint is for UX and native authentication diagnosis. Independent myAudi authorization, full OEM vehicle dossier (technical specifications, equipment, actual service history, warranty and document metadata), global live coverage and physical acceptance are not complete. A native GraphQL token-exchange denial remains possible; this release does not bypass Audi authorization or add a browser-token login. No new cloud requests are needed simply to navigate the application.
