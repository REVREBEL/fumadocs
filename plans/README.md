# Plans

This directory stores static acceptance and reference artifacts for the
blueprint work. `fumadocs-master-blueprint-expanded.html` and
`fumadocs-master-blueprint-implementation-plan.md` are immutable snapshots kept
verbatim for review, so they are excluded from Biome by exact path in
`biome.json`. The exclusion is intentionally narrow: other files added to
`plans/` remain linted, and all production source is fully linted with no rules
disabled.
