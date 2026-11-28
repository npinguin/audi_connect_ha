# Audi Connect 3.0.0b61 — myAudi connection failure diagnosis

Experimental HACS TEST for the observed B60 myAudi sign-in failure. V2 remains the default and fallback; V3 and myAudi remain opt-in.

## Changes

- Normal HTML content negotiation and Belgian Dutch language headers on website requests.
- Distinguish website redirects, identity-provider form parsing and submissions, callback, CSRF/session validation, GraphQL inventory and native VIN matching failures.
- Report allowlisted failure phase, reason and available HTTP status in the myAudi Connect form, HA warning log and standard V3 diagnostic export, even when the optional source has not been configured.
- Failure evidence belongs to the loaded runtime, is cleared on successful connection and resets on reload/restart. No credential, raw URL, response body, account identifier or VIN is included in this evidence. Export does not make network requests.
- Preserve native CARIAD, EU Data Act, vehicle settings and history. No new browser impersonation or authentication challenge bypass.

## Live test

Back up HA, install this prerelease and restart. Open Audi Connect Configure → Additional data sources → myAudi → Connect. Enter credentials locally in HA only. If sign-in fails, record the displayed phase/reason/status and download standard diagnostics before restarting or reloading the integration. The report includes runtime.v3.myaudi.last_connect_failure. Do not share passwords, cookies, tokens, authorization codes or raw login responses. Do not repeatedly retry a provider rejection. If the connection succeeds, refresh the selected vehicle dossier and verify actual returned data.

## Known limitations

B60 failed live sign-in; B61 improves the diagnostic path and ordinary content negotiation, but the root cause and a successful HA myAudi session are not yet proven. Belgian Dutch is the initial website configuration. Full technical dossier and global support remain open. This release does not claim stable or upstream acceptance.
