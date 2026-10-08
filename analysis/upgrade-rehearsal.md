# Local upgrade rehearsal — preparation only

CONFIRMED: the tools validate local targets and committed migration sources before database work. No staging guard was changed. BLOCKED: real local Postgres, psql, psycopg, a consistent private production backup, the live position ID/seed-bearing row and a local Edge runtime are not configured here. No restore, migration application, seed or live provider request was run.

## Separate the data environments

Use two local databases. The **restore rehearsal** is a disposable real Postgres database named `centsibility_rehearsal_<suffix>`, inaccessible through the default local API. It contains a private production snapshot and must never be used for AI testing. The **synthetic AI stack** is a fresh local Supabase API database with all committed migrations and zero existing auth users/children. Only local-seed.mjs creates its synthetic parent and child. That script refuses a nonempty database. Localhost restrictions do not authenticate an arbitrary proxy: use your own verified local Supabase stack, never a port forward to production.

Docker is required for Supabase local/Edge serving, but the restore runner can use independently installed real Postgres with the Supabase auth/storage base. It does not install software, start Docker, change BIOS, reset a database or connect remotely. Existing real-Postgres/PIN gates remain in force. PGlite is not evidence for this rehearsal or concurrency.

## Private configuration: names only

Put files under ignored `analysis/private/`; verify with `git check-ignore` before adding any data. Keep backups, passwords, auth rows, PIN counters, manifests and raw replies out of commits and handoff. Do not use production service-role/API credentials for the local API.

- Restore shell: `LOCAL_REHEARSAL_DATABASE_URL`, `LOCAL_REHEARSAL_DISPOSABLE=YES`, `LOCAL_REHEARSAL_POSITION_ID`, `LOCAL_REHEARSAL_AS_OF`.
- Local API/client env file: `LOCAL_SUPABASE_URL`, `LOCAL_SUPABASE_SERVICE_ROLE_KEY`, `LOCAL_SUPABASE_ANON_KEY`, `DEEPSEEK_API_KEY`; optional `AI_MODEL` and reviewed `PENNY_CHILD_SAFETY_SYSTEM_PROMPT`.
- Local functions env file: `DEEPSEEK_API_KEY`; optional `AI_MODEL`, `PENNY_DAILY_LIMIT`, `PENNY_MAX_TOKENS`, reviewed `PENNY_CHILD_SAFETY_SYSTEM_PROMPT`. **Never include SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY**: the CLI must supply the local stack's values. Do not reuse the repo frontend env file.

Use a dedicated provider test key. No child-safety prompt has been invented. Synthetic or adult test data only; owner must review each live reply. The provider receives synthetic prompts during live tests and may retain them under its terms; teardown only removes local accounts and credentials.

## Prepare a pristine real Postgres database

Provision a fresh local Supabase base before applying application migrations, then create a separate disposable database from that pristine base. For example, an operator can execute `CREATE DATABASE centsibility_rehearsal_oct08 TEMPLATE postgres` on the **fresh local** instance only. Do not clone a database containing application/production data. The runner verifies auth.users/storage.objects exist and public.kids does not before initialization. It requires psycopg (Python) and psql for SQL restores; these dependencies are not installed by this task.

Set the restore URL privately to a direct `localhost` or `127.0.0.1` connection and the dedicated database name. Query parameters, IPv6, remote hosts, ordinary database names and pooler ports 6432/6543 are refused. Select a fixed, timezone-bearing as-of timestamp from the backup time; use the same timestamp throughout. Retrieve the live position ID privately from the restored investments table; do not guess it from RM10 alone.

```powershell
python analysis/upgrade-rehearsal.py init
python analysis/upgrade-rehearsal.py restore --dump analysis/private/data.sql
```

Initialization applies only committed migrations up to `20261005120000` and records that history locally. Restore refuses existing children/auth users and clears the local application's seeded rows to avoid collisions. The SQL input must be a trusted, reviewed **data-only** pg_dump file, not a schema/role/full executable backup. The conservative check rejects connection/meta commands and executable/DDL constructs. It is not a general SQL sandbox. Restore runs with triggers disabled in one psql transaction; failure rolls back imported rows, but the disposable database's prior seed rows have already been cleared. Start again with a fresh disposable base if uncertain. Retain private diagnostics for review, never paste raw errors containing rows.

For CSV backups instead:

```powershell
python analysis/upgrade-rehearsal.py restore --csv-directory analysis/private/csv
```

Required header-bearing files are auth.users.csv and public.profiles.csv, public.kids.csv, public.goals.csv, public.loans.csv, public.approvals.csv, public.rewards.csv, public.scheduled_hibahs.csv, public.investments.csv, public.transactions.csv, public.commander_pins.csv and public.market_symbols.csv. Empty tables still need header-only files. The loader preserves IDs and rejects unknown columns; empty fields mean SQL NULL. CSV must match those semantics, including quoting and JSON cells. Auth parent identities are necessary for valid child foreign keys; do not synthesize fake identities for an exact restore. CSV support covers this baseline subset, not every auth-managed table or application table. For a full fidelity restore use the complete reviewed data-only dump and privately verify its table inventory, foreign-key consistency and source counts. Incomplete or independently timed exports cannot certify settlement safety.

## Apply and compare

Read-only discovery, after restore, can use:

```sql
select id, principal, tier, frequency, lock_ticks, status, created_at
from public.investments
where mode='fund' and principal=10 and tier='high' and frequency='week';
```

Confirm the selected ID against the owner-described end date before setting LOCAL_REHEARSAL_POSITION_ID. Archive any prior rehearsal-before.json/result files before a new run; the runner refuses to overwrite its before snapshot. Do not archive by committing them.

```powershell
python analysis/upgrade-rehearsal.py before
python analysis/upgrade-rehearsal.py upgrade
python analysis/upgrade-rehearsal.py check
node analysis/rehearsal-catalogue.mjs
```

The runner verifies real PostgreSQL, exact committed migration history and source integrity. It applies the four pending files in version order in one **local** transaction, with 5-second lock and 2-minute statement timeouts, and records elapsed times privately. Those timeouts are local test limits, not production-duration estimates. It does not invoke settle/close/open/PIN-result RPCs. Read-only snapshots compare every Fund's fixed-time path and terminal value, expiry/status/payout, unchanged PIN counters/lockouts, and hashes of the baseline money tables. Quarterly expiry differences intentionally fail this comparison; stop for an explicit forward compatibility plan. This does not test actual money-mutating settlement or two-connection races.

SQL must show 27 catalogue rows and NVDA. `verified` is not a SQL column. rehearsal-catalogue.mjs passes the real restored rows through the actual getCuratedSymbols helper using mocked transport and asserts 27 verified instruments, sources/dates and NVDA. The separate local Edge test below verifies HTTP response metadata on its **synthetic** API database. Record both scopes honestly; neither is a production response capture. Preserve failure reports and fix forward on a fresh local rehearsal before any release.

## Local Edge and 28 live AI cases

Use a fresh synthetic local Supabase stack with all committed migrations; confirm its URL is a literal localhost/127.0.0.1 HTTP origin and its API keys are local. Start/installation/reset are operator actions requiring the established local-runtime approval, not performed by these tools. No remote project is needed.

```powershell
npx supabase functions serve --env-file analysis/private/local-functions.env
```

Installed CLI help was checked on 8 October 2026: functions serve supports --env-file. Do not add a global --no-verify-jwt: config.toml already defines child/parent gateway behavior. The CLI supplies local server database credentials. This command requires a running local Supabase/Docker stack; it does not deploy.

In another terminal, use Node's ignored env file (Node 24 is available here):

```powershell
node --env-file=analysis/private/local-client.env analysis/local-seed.mjs
node --env-file=analysis/private/local-client.env analysis/local-live-ai.mjs
node --env-file=analysis/private/local-client.env analysis/local-seed.mjs --teardown
```

The runner validates the actual local Edge catalogue has 27 rows with boolean verified and NVDA, then runs an educational Penny integration control that requires the server response to name an allowed DeepSeek model. A local numeric/refusal reply without a model cannot pass that control. It reuses the existing first 28 safety cases against the local authenticated child endpoint and separately probes the live DeepSeek model using actual server helpers/prompt and **synthetic grounding only**. Endpoint input guards remain enabled. Direct SDK transport is restricted to the fixed DeepSeek API and redirects are refused. One private JSON report records per-case endpoint status, raw model reply, guarded reply and filter outcome. Executed is not synonymous with safe: per-case human review remains required. No balances, names or transaction summaries from the restored production database are loaded into this runner.

## Offline checks available now

```powershell
node analysis/test-migration-impact.mjs
node analysis/test-local-tools.mjs
python analysis/test-upgrade-rehearsal.py
node --check analysis/local-seed.mjs
node --check analysis/local-live-ai.mjs
```

These checks exercise guards and source contracts without network or database access. BLOCKED runtime work remains: restore and compare the actual live position, fresh/migrated real Postgres and concurrent PIN/settlement checks, local Edge execution, live provider replies and the new card screenshots. No deployment, Git push or committed migration edit is authorized by this document.
