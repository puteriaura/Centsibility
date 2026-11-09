# Open-network maintenance, 10 November 2026

Production access was read-only. The TCP 5432 probe connected within eight seconds. The selected release G backend folder linked through the expected session pooler, and the local pooler configuration contained no password.

The linked migration history matched all 47 selected versions, ending at `20261107000000`, with no local-only or remote-only entries. The first local output parser did not recognize the CLI table format. Comparing the extracted version pairs against the selected migration filenames confirmed the match.

## Native backup

- Archive: `analysis/private/maintenance-20261110/backup/production.dump`
- Size: 695,966 bytes
- SHA-256: `45ba6368e788f276e51346f14e470335b759a8520866c8eb0c2b6b44b62199bb`
- Inventory: all nine required table-data entries present.
- Restore: passed on an isolated loopback PostgreSQL 17.11 cluster. The restored counts were 17 child records, 7 parent records, 2 active fund positions, 1 active market position and 27 catalogue symbols. The latest restored migration was `20261107000000`. The local cluster was shut down after verification.

The restore checked schema and data with local roles. Production owners, grants, Storage object contents and Edge Function deployments and secrets were outside its scope.
