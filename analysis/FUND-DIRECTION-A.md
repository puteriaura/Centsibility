# Fund direction A

The user confirmed the committed up/down Fund on 8 October 2026.

## Preserved quarterly work

Branch `wip/quarterly-fund`, commit `11035b1b4839f9e74a4ea02004f340c151e07041`, preserves all seven uncommitted quarterly files. Git's content comparison against the working tree passed before restoration. Only those seven files were restored to HEAD; unrelated work remains in place. This branch is a saved alternative, not the selected implementation.

## Migration policy

Already committed migrations are immutable. Future Fund changes must use a new forward migration. Restoring the quarterly working copy removed its edits to `20261006100000_fund_ups_and_downs.sql`; no committed migration was rewritten. The proposed replacement engine remains unimplemented pending approval.
