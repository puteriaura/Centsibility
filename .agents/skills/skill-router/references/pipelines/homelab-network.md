# Pipeline: Homelab / Network Infrastructure

## Signals

- "home network", "homelab", "router setup", "network segmentation"
- "VLAN", "pfSense", "OPNsense", "UniFi", "MikroTik"
- "Pi-hole", "DNS filtering", "WireGuard", "remote access to my network"
- "BGP", "switch config", "IP ranges", "DHCP"

**Nearest-neighbor pipelines this could be confused with:** none of this
library's other pipelines cover physical/home network infrastructure, so
false-positive collision risk is low. The main internal disambiguation is
scale: a home/prosumer setup should lead with the `homelab-*` skills; an
enterprise or ISP-scale network question should lead with the
scale-agnostic `network-*`/`cisco-ios-patterns`/`netmiko-ssh-automation`
skills instead, using the homelab skills only if the gear is genuinely
consumer-grade.

## Stages

### Stage 0 — Readiness Check

**Purpose:** confirm the plan is sound before touching a router, firewall,
DHCP, or VPN config that real devices currently depend on.

**Done when:** `homelab-network-readiness`'s checklist passes clean, or
every flagged risk is explicitly accepted before proceeding.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `homelab-network-readiness` | parallel | pre-flight checklist specifically for this domain — run before any of the stages below touch live config |

### Stage 1 — Base Network Design

**Purpose:** the foundational topology everything else builds on.

**Done when:** gateway, switch layout, IP ranges, DHCP, DNS, and cabling
are each decided and documented, not implied.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `homelab-network-setup` | parallel | gateway, switches, IP ranges, DHCP reservations, DNS, cabling, common beginner mistakes |

### Stage 2 — Segmentation

**Purpose:** isolate traffic classes (IoT, guest, trusted, servers) so a
compromise in one doesn't reach the others.

**Done when:** VLANs exist and firewall rules between them are verified,
not just configured.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `homelab-vlan-segmentation` | depends: Stage 1 | switch trunk config, firewall rules, wireless SSID mapping — needs the base topology from Stage 1 to segment |

### Stage 3 — DNS Filtering (conditional)

**Purpose:** network-wide ad/tracker blocking and local DNS records.

**Done when:** Pi-hole resolves for every intended client and DHCP/local
records are wired up, or this stage is explicitly skipped as not wanted.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `homelab-pihole-dns` | parallel — conditional | only if DNS-level filtering/local records are wanted; independent of whether segmentation (Stage 2) was done |

### Stage 4 — Remote Access (conditional)

**Purpose:** reach the home network securely from outside it.

**Done when:** a peer can connect and reach only what it's meant to
(split vs. full tunnel decided deliberately).

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `homelab-wireguard-vpn` | parallel — conditional | only if remote access is actually wanted; peer config and split-vs-full-tunnel routing |

### Stage 5 — Diagnostics / Hardening (ongoing)

**Purpose:** verify the network works as designed and catch drift over
time — not a one-time gate.

**Done when:** N/A as a single checkbox — re-enter whenever something
seems wrong or before/after any further config change.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `network-config-validation` | parallel | pre-deployment review — dangerous commands, duplicate addresses, subnet overlaps, stale references |
| `network-interface-health` | parallel | interface errors, drops, CRCs, duplex mismatches, flapping |
| `network-bgp-diagnostics` | parallel — conditional | only relevant if running BGP, which most homelabs don't — flag as not-applicable rather than silently including it |
| `cisco-ios-patterns` / `netmiko-ssh-automation` | alternatives — conditional | only if the actual gear is Cisco IOS-based rather than UniFi/pfSense/OPNsense/MikroTik, which the `homelab-*` skills already cover natively |

## Cross-cutting (not stage-bound)

None specific to this domain.

## Notes

- Stage 0's readiness skill and Stage 5's diagnostics skills bookend every
  other stage — read Stage 0 before starting, return to Stage 5 after any
  later change, not just once at the very end.
- Stages 3 and 4 are independent of each other (DNS filtering and VPN
  access don't depend on one another) but both depend on Stage 2's
  segmentation existing first if the goal is "the VPN only reaches the
  trusted VLAN" or "Pi-hole only serves specific VLANs" — note the
  dependency explicitly when the request implies that level of control,
  and treat them as plain `parallel — conditional` when it doesn't.
- This is the first pipeline where the domain's own skill-naming already
  encodes the platform choice inside `homelab-vlan-segmentation` itself
  (it covers UniFi, pfSense/OPNsense, and MikroTik in one file) rather than
  needing an `alternatives` split at the router's level — worth checking
  whether a skill already internally handles a sub-signal before assuming
  the router needs to split it into separate rows.
