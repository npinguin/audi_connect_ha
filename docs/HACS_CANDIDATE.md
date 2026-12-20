# Audi Connect 3.0.0b81 — EU Data Act portal identity migration TEST candidate

Experimental HACS TEST update for V3. V2 remains the default fallback. Existing native Audi functionality, entities and history are preserved.

- Start sign-in through the official Data Act portal login service so the portal issues its own authorization URL, nonce and session context.
- Support the new VW Group identity Universal Login and retain the classic identity form flow. Restrict credentials to the reviewed identity destinations and verify the callback/session; do not grant consent or create subscriptions automatically.
- Report controlled login failure reason and HTTP status in the integration debug log, without logging credentials or authorization URLs.
- Reconcile the upstream climate-start service error change and retain the V3 service resolution and error propagation.

## Live test

Back up Home Assistant, install the experimental prerelease in HACS, fully restart and reload the browser. Confirm B81 is loaded. In the integration's Additional data sources / EU Data Act configuration, choose Connect / reconnect with the existing authorized portal account. Verify a successful protected session, an existing active continuous data request, timestamped dataset delivery, mapped observations and native Audi health. If sign-in fails, enable integration debug logging and share the sanitized failure reason and HTTP status only.

The Q8 portal login and dataset delivery remain unverified in the field. This candidate is an input to live acceptance, not proof of it. Earlier physical STOP, timers, charging profiles, climate, parking map, representative vehicle and Home Assistant lifecycle acceptance objectives remain open. This is TEST, not stable or upstream merge acceptance.
