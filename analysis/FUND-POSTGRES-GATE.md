# Fund implementation gate

The 85%/115% payout bounds and 15% reserve remain a specification. Escrow, reserve debits/releases and settlement redesign are not implemented. No Fund migrations, schema, or engine code were changed for these additions.

Needed from the user before implementation:

1. Confirm that a real local Postgres instance is running, preferably Supabase local with its auth schema and committed migrations. Docker must be running if Supabase local uses Docker. PGlite is not an acceptable substitute.
2. Configure `LOCAL_POSTGRES_TEST_URL` in the environment for a dedicated disposable local test database. Do not paste its value into chat. Use a direct database connection, not a production database or a transaction pooler.
3. Confirm permission to create synthetic test rows and remove them in that disposable database, with enough connection capacity for two independent simultaneous connections and permissions required by the existing RPCs.

Before any implementation, verify `version()` identifies real Postgres and the two connections have different backend process IDs. Existing committed migrations must build cleanly in that isolated database. Concurrency checks must cover simultaneous opening/approval against limits, duplicate settlement and early-close requests, and maturity racing early closure. Check wallet and reserve conservation, exactly-once ledger entries, and rollback on failure. New implementation tests must not claim success from an in-process or single-connection simulation.

User confirmation of availability is the first gate, not evidence that these tests passed. Until that confirmation and actual runtime verification, the Fund implementation remains paused by instruction; no automatic migration of legacy positions is allowed.
