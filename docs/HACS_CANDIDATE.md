# Audi Connect 3.0.0b62 — trip archive UX

Experimental HACS TEST. V2 remains the default and fallback; V3 and optional sources remain opt-in.

- One completed trip per row, with date/time, reported duration, distance, electricity and fuel.
- Compact observed period totals, quick UTC 7/30/90-day filters and custom range.
- 25/50/100 rows per page, first/previous/next/last controls above and below a bounded scrolling list, sticky column headings.
- Preserve original archive and JSON/CSV exports, permission boundaries and zero versus missing values. No additional cloud requests or archive storage.
- Keep native OEM short/long-term statistics in More details.
- B61 myAudi login diagnosis retained; live sign-in and full vehicle dossier still unproven.

## Live test

Back up HA, install through HACS and restart. Check Trips & Consumption on desktop and mobile, filters, page sizes and pagination, scroll retention, displayed units and raw exports. Test myAudi Connect once and capture the standard diagnostics before reloading if it fails. Native source and existing physical command acceptance remain separate. Not stable or upstream merge acceptance.
