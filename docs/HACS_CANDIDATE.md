# Audi Connect 3.0.0b69 — Owner's Manual discovery

Experimental HACS TEST. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Add an Owner's Manual API family to the existing optional administrator Engineering Workbench.
- Test the official VIN-selected public entry with a single explicit GET using an isolated session. Report actual HTTP status and a bounded result without following redirects, retaining cookies or inspecting response bodies. No native Audi credentials or request allowance are used.
- Keep this experiment outside normal vehicle polling, command handling, identity mapping and runtime health. Entry success does not prove access to protected vehicle metadata or images.
- Preserve the existing native vehicle picture, official manual link, public model references, entities, settings, trips and recorder history.

## Live test

Back up Home Assistant, upgrade via HACS and restart. In the administrator Engineering Workbench select the vehicle, choose Owner's Manual and open read-only discovery. Use Test public entry once and inspect the resulting HTTP status in API Log. A redirect or accepted response is not proof of an authorized manual API session. If access is denied or rate limited, stop; use the existing browser handoff. Do not share browser credentials, cookies, raw responses or private identifiers.

Check ordinary vehicle dashboard, native login, existing entities, optional EU Data Act and rollback. Previously known live gaps remain, including protected manual metadata/image access, battery health, source semantics and independent physical STOP verification for the reported Q5.

This is not stable promotion or upstream merge acceptance.
