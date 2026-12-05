# Audi Connect 3.0.0b71 — TEST candidate

Experimental HACS TEST. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Add a top-left chevron to the Audi Connect dashboard to open native Home Assistant navigation, including when there are no available vehicles and when the Engineering Workbench is selected.
- Preserve the existing Audi Connect identity, vehicle functions, settings, recorder history, entity identifiers and V2 rollback. No new vehicle requests or changes to remote control behavior.

## Live test

Back up Home Assistant, select this prerelease in HACS and restart. On mobile and desktop, verify that the chevron opens the native sidebar and that vehicle tabs, Settings and Engineering remain accessible. B70's functional test objectives remain applicable: verify native login, existing entities, optional Data Act, V2/V3 switching and rollback, capability discovery, maintenance signs, native image adoption, battery health/capacity, timer evidence and independently measured charging STOP. Do not retry uncertain actions. Protected Owner's Manual access remains an individual public-entry test only.

This is not stable promotion or upstream merge acceptance. Actual HA sidebar behavior and the remaining physical vehicle, provider and lifecycle acceptance require live evidence.
