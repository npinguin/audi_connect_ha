# Audi Connect 3.0.0b82 — native parking map cold-start TEST candidate

Experimental HACS TEST update for V3. V2 remains the default fallback.

- On older Home Assistant frontends where card helpers are not globally registered at app startup, load the existing native Lovelace module before mounting the parking map. No navigation, external map provider, new tracking permission or separate map implementation.
- Keep the existing native map and explicit unavailable fallback, selected-vehicle scoping, freshness labels, and bounded module load.
- Retain the B81 EU Data Act authentication correction and the existing V3 runtime. No additional feature scope.

## Live test

Back up Home Assistant, install the experimental prerelease in HACS, fully restart if required and reload the browser. Confirm B82 is installed. Open Audi Connect directly from a fresh browser session without first visiting a Lovelace dashboard. Select Location for a vehicle with valid last-known tracker coordinates and check that the map itself renders (not only the location fields). Compare with the native HA map, and repeat on a mobile browser. If unavailable, also check whether opening a Lovelace dashboard before returning changes the result. Share only sanitized feedback.

The real HA cold-start map on the Q5/Q8 remains unverified until this field check. Automated browser fixtures do not establish live acceptance. This is TEST, not stable or upstream merge acceptance.
