# Audi Connect 3.0.0b80 — EU Data Act portal session TEST candidate

Experimental HACS TEST update for V3. V2 remains the default fallback. Existing native Audi functionality, entities and history are preserved.

- When the Data Act callback does not set the expected access-token cookie on its response, verify the existing isolated portal session through its protected consent-vehicle read. A callback redirect alone is not proof of authorization.
- Preserve explicit login failure diagnostics, rate limiting, read-only consent scope and existing subscription handling. No automatic consent, subscription creation, credential export or native command authority.

## Live test

Back up Home Assistant, install the experimental prerelease in HACS, fully restart and reload the browser. Confirm B80 is loaded. Open the integration's Additional data sources / EU Data Act configuration if connection is needed. Verify the independently authorized session, existing continuous data request, dataset delivery, mapped observations, selected readings, native health and preservation during temporary failure. Share only sanitized diagnostics, not credentials, VINs or private locations.

The Q8 portal login and dataset delivery remain unverified in the field. This candidate is an input to live acceptance, not proof of it. Earlier physical STOP, timers, charging profiles, climate, representative vehicle and Home Assistant lifecycle acceptance objectives remain open. This is TEST, not stable or upstream merge acceptance.
