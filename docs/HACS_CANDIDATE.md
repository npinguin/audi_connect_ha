# Audi Connect 3.0.0b84 — upstream compatibility and field feedback TEST candidate

Experimental HACS TEST update for V3. V2 remains the default fallback.

- Persist reauthentication and configuration changes before reloading the account. Clearing the S-PIN no longer restores its previous value.
- Use one reviewed charging-settings allowlist for V2 and V3. Preserve the observed DC plug-unlock setting during target-SOC updates; report unknown field names and refuse potentially destructive writes.
- Prefer newer eligible electric-range measurements while preserving existing range entities and hybrid combined-range semantics. No guessed miles-to-kilometres conversion.
- Keep the completed native cloud health result during independent EU Data Act delivery and preserve the connected native parking map during adjacent content updates.
- Cover the existing Canadian Auth0 access route with regression tests without speculative regional routing or additional physical retries.

## Live test

Back up Home Assistant, install the experimental prerelease in HACS, restart and reload the browser. Confirm B84 is loaded. Verify account reauthentication and S-PIN configuration, charge target settings preservation, range values and units against the vehicle, map continuity during native refresh, and authorized EU Data Act login and dataset delivery. Share sanitized feedback only. For remote actions, use an eligible authorized vehicle and verify actual results independently; an accepted request is not physical proof.

The B83 Q5 field report confirmed Data Act delivery and native map rendering. B84 still requires applicable live checks, including Q8 Data Act reconnect, Canadian SQ5 access, and any remaining Q6/S6 OEM range-unit discrepancy. Prior physical charging START/STOP and timer acceptance remain open. No new command authorization, automatic fallback, retry, subscription creation or consent behavior is introduced. This is TEST, not stable or upstream merge acceptance.
