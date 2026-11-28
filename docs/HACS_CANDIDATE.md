# Audi Connect 3.0.0b60 — experimental myAudi connection

HACS TEST prerelease for the first live Belgian Dutch myAudi owner-website connection. V2 remains the default/fallback; V3 and this additional source are opt-in. Not a stable release.

## What's new

- In V3 Configure → Additional data sources → myAudi (Belgium, experimental), connect or reconnect with your Audi ID and password. The integration starts a normal website login, follows provider-generated HTTPS redirects/forms, and validates the session against an existing native account vehicle before saving.
- Independently scoped cookie jar and session lifecycle; no imported browser tokens, no native token replacement, no automatic consent, and no additional command rights. Credentials are stored locally in the HA config entry, as with the existing optional source. Disconnect removes the local myAudi credentials and closes the isolated session; it does not claim server-side revocation.
- In the existing Audi Connect application, administrators can explicitly refresh the selected vehicle's read-only myAudi dossier in Vehicle & Documents and Service & Health. Model/year/coding, colors, drivetrain and trusted images; service-record overview, follow-up warranty, oil norms and connected service capability codes are projected when returned. Missing data is unavailable, not proof of no service history.
- Native CARIAD and EU Data Act, entity IDs, profiles, history and native controls are retained. No new automatic myAudi poller. The session is reestablished on an explicit read when expired.

## Live test

Back up Home Assistant, install the prerelease through HACS and restart. Enable V3 and the Audi Connect dashboard if needed. Open Configure → Additional data sources → myAudi → Connect, enter credentials **locally in HA only**, and verify the matching vehicle. Select the vehicle, refresh the dossier and check the actual returned data. Test restart, expired session, failed reconnect and disconnect; verify native sources and existing controls remain unaffected. If sign-in fails, report the displayed error without passwords, cookies, tokens, authorization codes or VINs.

## Known limitations

Automated tests use synthetic HTTP fixtures; real provider login and session renewal are not yet demonstrated from HA. Belgium Dutch is the only initial market configuration. Interactive challenges or consent requirements are not bypassed. Complete technical specifications, factory equipment, service-work details, manuals/documents, recalls, navigation, global support and native identity integration remain open. No production or upstream merge acceptance is asserted.
