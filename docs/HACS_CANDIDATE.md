# Audi Connect 3.0.0b83 — Home Assistant compatibility and Q5 field findings TEST candidate

Experimental HACS TEST update for V3. V2 remains the default fallback.

- Load immutable contract and catalog JSON files off Home Assistant's event loop before polling and platform setup; V2 only loads the shared product contract.
- Use the config-entry-scoped device registry lookup on newer Home Assistant versions, retaining compatibility with older supported versions. Avoid deprecated DeviceInfo model access.
- Recover field-level diagnostic evidence for previously persisted native timer conflicts when subsequent reviewed samples differ at the same capture time. Conflicted values remain invalid for control; no schedules are persisted as diagnostic evidence.
- Include the B82 native parking map cold-start initialization correction and B81 EU Data Act authentication correction. No new vehicle commands, guessed authentication scopes or automatic retries.

## Live test

Back up Home Assistant, install the experimental prerelease in HACS, restart and reload the browser. Confirm B83 is installed. Check for the previously reported blocking JSON and deprecated device registry warnings during startup / vehicle updates. Open the vehicle panel directly in a fresh browser session without first opening a Lovelace dashboard and verify that the native map visibly renders for a valid last-known tracker. Test the authorized EU Data Act reconnect and actual dataset delivery where configured; distinguish stale data from current vehicle data. New timer conflict field evidence requires subsequent differing responses at the same OEM capture time. Share sanitized feedback only.

The Q8 B81 initial dataset delivery was confirmed; Q5 login/delivery, real map rendering, HA startup compatibility and recurring delivery remain field-test objectives. OEM 4112 responses, empty departure timer responses and physical charging STOP failure remain unverified/unresolved; no extra retries or physical commands are requested. This is TEST, not stable or upstream merge acceptance.
