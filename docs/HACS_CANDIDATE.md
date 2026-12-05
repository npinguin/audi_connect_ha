# Audi Connect 3.0.0b70 — RC1 TEST candidate

Experimental HACS TEST. V2 remains the default and independent fallback; V3 and EU Data Act remain opt-in.

- Engineering Workbench now uses four task areas: Overview, Discovery, API Log and Qualification. Existing mapping, identity and control editors remain available.
- Test one reviewed read, all applicable reads for a capability, or remaining reviewed reads across the vehicle. Scans are bounded, read-only and resumable; continuation stays within its original scope. No automatic mapping activation or vehicle commands.
- Correct the signed remaining distance and time for the four reviewed EU Data Act oil-change and inspection fields. Preserve zero, overdue maintenance and genuine source disagreement.
- Allow explicit adoption of a validated native Audi vehicle render for the selected vehicle without replacing independent model or year provenance. Shared evidence does not expose the image URL or private vehicle identifiers.
- Reduce repeated evidence lookups and avoid rendering hidden Workbench views. Preserve existing entities, configuration, recorder history, trips and V2 rollback.

## Live test

Back up Home Assistant, select this prerelease in HACS and restart. Check the ordinary dashboard, native login, existing entities, optional Data Act, V2/V3 switching and rollback. In the administrator Engineering Workbench, test applicable reads for a capability, inspect API Log and verify maintenance signs against myAudi. Read Battery Health once and report only sanitized evidence; usable capacity is not assigned an inferred unit. Confirm native image adoption only if actual Audi evidence is available.

Compare actual timer captures and measure Workbench responsiveness with representative vehicle data. Confirm physical charging STOP on the affected Q5 using independent charger-power evidence and explicit intent; an HTTP success is not proof of execution. Do not retry uncertain actions. Protected Owner's Manual access remains an individual public-entry test only; independent myAudi authorization and complete OEM dossier remain unproven.

This is not stable promotion or upstream merge acceptance. Actual battery health/capacity, native image, timer semantics, physical commands and installed HA lifecycle remain live qualification objectives.
