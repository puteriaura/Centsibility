# Google Cloud's MCP servers and skills for Claude Code

Phases 3 and 5 of the main workflow lean on a handful of distinct Google Cloud tools that are easy to conflate. Here's what each one actually is and when to reach for it.

## Developer Knowledge API + MCP server (phase 3: architecture)

A Google-run service that exposes Google's official documentation (Cloud, Firebase, Android, and more) as a live, queryable source, instead of Claude relying on training data that may be stale about current APIs, pricing, or best practice. Reach for this when Claude Code needs to *design* something on Google Cloud, not just implement it.

```bash
# Enable the API
gcloud services enable developerknowledge.googleapis.com

# Create a restricted API key in the Cloud Console
# (Credentials -> Create Credentials -> API key, restricted to "Developer Knowledge API"), then:
claude mcp add google-dev-knowledge --transport http \
  https://developerknowledge.googleapis.com/mcp \
  --header "X-Goog-Api-Key: YOUR_API_KEY"
```

Once connected, ask architecture questions directly — e.g. "Help me choose between Cloud Run and Cloud Functions for this service" or "What's the current recommended way to connect Cloud Run to Firestore?"

## Google Cloud skills (phase 3: implementation)

Where the MCP server helps pick an architecture, skills execute one piece of it — e.g. "deploy this service to Cloud Run." Google publishes these as installable Claude Code plugins via GitHub-hosted marketplaces, for example:

```bash
# Google's general product skills (Cloud Storage, ADK, Firestore, and more)
claude plugin marketplace add google/skills
claude plugin install <plugin-name>@google-plugins

# Data Cloud-specific skills (BigQuery and related)
claude plugin marketplace add GoogleCloudPlatform/data-agent-kit
claude plugin install <plugin-name>@data-agent-kit
```

Check the marketplace listing for the current set before assuming a specific skill exists — new ones get added often. `/plugin list` inside Claude Code shows what's currently installed and active.

## Agent Registry and the BigQuery MCP server (phase 5: querying)

Agent Platform includes an **Agent Registry** — a catalog of the MCP servers Google Cloud natively supports, including one for BigQuery. Each registry entry documents its own setup and the tools/observability it exposes, so check there for current connection details rather than assuming a fixed setup. Once connected, Claude Code can query collected data directly (e.g. "what's the median response time from the feedback table this week?") without the user writing SQL.

## MCP Toolbox for Databases (phase 5: dashboards)

An open-source MCP server (originally released as "Gen AI Toolbox for Databases," now at [googleapis/mcp-toolbox](https://github.com/googleapis/mcp-toolbox)) that connects agents to databases, including a Looker source for building and consuming dashboards over the same data. Auth differs by source: the BigQuery source uses Application Default Credentials by default, while the Looker source authenticates with a Looker Client ID/Secret pair issued by a Looker admin. Google also offers a separate Looker-managed MCP server (OAuth-based, no self-hosting) as an alternative to running the Toolbox — worth checking if the user's Looker instance already supports it.

## A general note on all of the above

These are among the newest pieces of the Google Cloud AI-tooling ecosystem and change faster than most of the rest of this skill. Treat exact command syntax here as a strong starting point, not gospel — if a command fails, that's a signal to check current docs (the Developer Knowledge MCP server itself is a good way to do that, once connected) rather than to assume something else went wrong.
