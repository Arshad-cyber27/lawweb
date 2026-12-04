# Curated Gazette import

`gazette-legislation.json` records the source-linked initial live import: three Central and six Tamil Nadu instruments (Acts, Rules and Notifications). It is an auditable manifest, not a complete India-wide corpus or a consolidated current-law service.

Texts are selected original English provisions with whitespace and PDF ligatures normalized. Gazette links and references identify the original publication. State PDF fingerprints are SHA-256; Central PDFs were read through the document gateway, so their PDF fingerprints are null. Commencement dates are separate from publication dates; unverified dates remain null. Seventh Schedule labels are editorial aids, not Gazette claims.

Old unsourced records remain stored but are excluded from the sourced index. No conflict findings are inferred merely by importing an instrument. Import data changes are performed through the managed database write tool, not on page load.