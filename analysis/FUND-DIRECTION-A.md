# Fund direction A

The user confirmed the committed up/down Fund on 8 October 2026.

## Preserved quarterly work

Branch `wip/quarterly-fund`, commit `11035b1b4839f9e74a4ea02004f340c151e07041`, preserves all seven uncommitted quarterly files. Git's content comparison against the working tree passed before restoration. Only those seven files were restored to HEAD; unrelated work remains in place. This branch is a saved alternative, not the selected implementation.

A subsequent type check identified an eighth quarterly-only edit: the parent investment report's frequency label. A second commit on the same WIP branch preserves it before restoration. The branch contains both snapshots; unrelated branding and landing-page work was not restored.

## Migration policy

Already committed migrations are immutable. Future Fund changes must use a new forward migration. Restoring the quarterly working copy removed its edits to `20261006100000_fund_ups_and_downs.sql`; no committed migration was rewritten. The proposed replacement engine remains unimplemented pending approval.

## Commit 57de52d

Its quarterly settlement branch is unreachable for positions opened under direction A: the committed frequency constraint and opening function accept only minute, day and week, and the committed options expose only those frequencies. It does not enable quarterly investing.

Keep the commit and migration. The extra settlement case is harmless defensive compatibility for any legacy quarterly rows and preserves applied migration history. Remote legacy positions have not been inspected because no staging database runtime is available. Do not claim there are no such positions.

The earlier isolated fresh-database check applied all 38 committed migrations at 57de52d without working-copy changes and passed weekly settlement. It used PGlite, not real Postgres; it does not satisfy the separate two-connection PIN concurrency requirement.
