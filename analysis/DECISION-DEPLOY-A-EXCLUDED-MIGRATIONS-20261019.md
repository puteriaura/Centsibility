# DEPLOY-A excluded migrations: owner decision required

DEPLOY-A applied the six audit migrations but deliberately left the following two migrations unapplied. They remain committed beside applied migrations. Do not treat the repository migration directory as an approved production release set; a future root-directory database push could include both pending changes. This note authorizes no deployment or migration change.

## Fund behavior: 20261006100000_fund_ups_and_downs

This migration adds investment rate bounds and a protection flag, backfills existing Funds as protected, and replaces Fund options, valuation paths, opening, settlement and closure functions. New Funds can gain or lose value; protected existing Funds retain a principal floor. The closure replacement also contains Market sale logic, so review must cover that contract as well.

The recorded exclusion rationale is behavioral and data impact: analysis/DEPLOY-RUNBOOK.md (selected-release warning and migration inventory) says this migration backfills existing Funds and changes new-opening rules, requires separate impact and migration-order review, and must remain unchanged and excluded. analysis/private/audit-2026-10-18/REMEDIATION-PLAN.md, Section 5 DEPLOY-A step 2, repeats that restriction. analysis/RELEASE-A-20261019.md records that it remained unapplied.

Owner question: should this migration receive a separately approved future production release, or should its pending changes be reverted out of the branch?

- Apply later: rehearse the backfill, legacy valuations and money-function contracts, review ordering against already applied later migrations, and obtain a separate release approval. Production Fund behavior and stored investment metadata would change.
- Revert from the branch: production remains unchanged and the pending migration is removed through a separately reviewed repository change. Review dependent code and local replay assumptions first; historical Git evidence remains available. This is not a production database rollback.

## Catalogue additions: 20261009010000_market_selected_additions

This migration upserts eight active stock entries in market_symbols: SNDK, IBM, ORCL, LIN, QCOM, ADBE, TXN and ISRG, with dated SPUS holdings metadata. Conflicting existing symbols have their names, kind, screening metadata and active flag updated. It does not implement Fund or money changes.

The runbook's “Pending selected-catalogue UI revision — 9 October 2026” section records this as a separately authorized release requiring matching screening metadata/functions and verification of the intended 35-row catalogue; quote entitlement was not established by reference-list coverage. analysis/RELEASE-MARKET-20261009.md also identifies the eight rows as a separate pending migration. The DEPLOY-A plan allowed only the six audit migrations, and analysis/RELEASE-A-20261019.md explicitly records exclusion. No additional exclusion rationale is asserted here.

Owner question: should these additions receive a separately approved future production release, or should the pending catalogue migration be reverted out of the branch?

- Apply later: review current screening evidence and quote coverage, coordinate matching application metadata, and verify the intended catalogue after a separately approved release. This activates or updates those entries; historical holdings evidence is not a permanent screening guarantee.
- Revert from the branch: production catalogue remains unchanged and this pending database addition leaves the branch through a separately reviewed repository change. Review matching UI and screening metadata so they do not imply database rows exist when they do not.

Neither option has been selected or executed. Both migration files are unchanged.

## Decision, 25 October 2026

The owner decided to defer both migrations in place. `20261006100000_fund_ups_and_downs.sql` and `20261009010000_market_selected_additions.sql` remain unchanged in `supabase/migrations/` and remain unapplied in production. Parking them in `supabase/pending-migrations/` was tried and abandoned because eight local SQL replay cases in investments, quarter-settlement and market-catalogue deliberately cover these deferred migrations. The preceding questions and exclusion rationale remain as historical context.

The release safeguards are:

1. The Supabase CLI refuses to apply local migrations older than the latest applied migration unless `--include-all` is passed. Never pass `--include-all` from ROOT.
2. Releases ship from a selected backend folder that excludes these deferred migrations, rather than treating ROOT's migration directory as an approved production release set.
3. Live code tolerates their absence: `supabase/functions/_shared/investments.ts` defaults Funds without protection metadata to protected.

Releasing either feature later requires a separately approved database release, a fresh backup and local rehearsal, and renaming its migration file to a timestamp after `20261019050000`. This decision authorizes no production database change or deployment.
