# Audi Connect 3.0.0b79 — EU Data Act compatibility TEST candidate

Experimental HACS TEST update for V3; V2 remains the default fallback. Existing native Audi functionality, entities and history are preserved.

- Support both the traditional two-step portal login and the newer combined form, with strict identity and callback validation and optional marketing skip handling.
- Correct the configuration flow quota reference. Recognize existing active continuous subscriptions across supported descriptor shapes and recover when a subscription identifier changes.
- Identify portal requests, distinguish authentication, metadata, listing and delivery failures, and retain previously confirmed observations during temporary portal outages.
- EU Data Act remains independently authenticated, read-only and opt-in. No automatic legal consent, subscription creation, credential export or native command authority. Protocol behavior informed by VAG Connect; implementation remains independent and MIT licensed.

## Live test

Back up Home Assistant, install the experimental prerelease in HACS, fully restart and reload the browser. Confirm B79 is loaded. Open the integration's Additional data sources / EU Data Act configuration and connect once using your own portal credentials. Confirm an active continuous data request in the official portal. Verify successful dataset delivery, mapped observations, selected readings, native health and preservation during temporary failure. Share only sanitized diagnostics, not credentials, VINs or private locations.

Automated qualification is against Home Assistant Core 2026.12.2. Live Q8 authentication and actual dataset delivery are not yet established. Prior B78 field qualification objectives (including physical STOP, timers, charging profiles, climate and representative vehicle coverage) remain open. This is TEST, not stable or upstream merge acceptance.
