# Connecting Claude Code to Claude on Google Cloud (Agent Platform / Vertex AI)

Google Cloud's model-serving platform for third-party models was called Vertex AI and has since been rebranded **Agent Platform** — Claude Code's own login flow still labels the option "Google Vertex AI," so expect both names in the wild. This is distinct from the Agent Registry (see `gcp-mcp-and-skills.md`); Agent Platform is the umbrella that includes both model serving and the registry.

## Why a team would choose this over the direct Anthropic API

- **Per-token billing, no message caps** — usage is billed like any other GCP API.
- **Provisioned throughput** is available for production workloads that need reserved capacity.
- **No API keys to rotate** — auth flows through standard GCP credentials (Application Default Credentials, service accounts, workload identity).
- **Data stays in the team's own GCP project** while interacting with Claude Code.
- **Global, multi-region, and regional endpoints**, so a team can match latency and data-residency needs.
- Backed by Google Cloud's infrastructure availability SLAs.

## Fastest path: the setup wizard

Requires Claude Code v2.1.98 or later (`claude --version` to check).

1. Enable the Agent Platform API for the GCP project and request access to the desired Claude models in the [Model Garden](https://console.cloud.google.com/vertex-ai/model-garden).
2. Run `claude`. At the login prompt, choose **3rd-party platform → Google Vertex AI**.
3. Follow the wizard: pick an auth method (Application Default Credentials via `gcloud`, a service account key file, or credentials already in the environment). It auto-detects the project and region, checks which Claude models the project can invoke, and lets you pin them — all written to the `env` block of the user settings file, no manual exporting needed.

Reopen the wizard anytime with `/setup-vertex` to change credentials, project, region, or model pins.

## Manual setup (CI, scripted rollouts)

```bash
# 1. Enable the API
gcloud config set project YOUR-PROJECT-ID
gcloud services enable aiplatform.googleapis.com

# 2. Authenticate (simplest: Application Default Credentials)
gcloud auth application-default login

# 3. Configure Claude Code
export CLAUDE_CODE_USE_VERTEX=1
export CLOUD_ML_REGION=global   # or a multi-region ('eu'/'us') or a specific region
export ANTHROPIC_VERTEX_PROJECT_ID=YOUR-PROJECT-ID

# 4. Pin model versions — skip this only for solo experimentation
export ANTHROPIC_DEFAULT_OPUS_MODEL='claude-opus-4-8'
export ANTHROPIC_DEFAULT_SONNET_MODEL='claude-sonnet-5'
export ANTHROPIC_DEFAULT_HAIKU_MODEL='claude-haiku-4-5@20251001'
```

Unpinned model aliases resolve to Claude Code's built-in default for the platform, which can lag the latest release or not yet be enabled in the project — fine solo, risky for anything multi-user.

For X.509-based Workload Identity Federation (Claude Code v2.1.121+), point `GOOGLE_APPLICATION_CREDENTIALS` at the credential configuration file instead of using ADC directly.

## IAM

The `roles/aiplatform.user` role covers what's needed (specifically `aiplatform.endpoints.predict`). For tighter scoping, build a custom role with just that permission. Use a dedicated GCP project for Claude Code usage to keep cost tracking and access control simple.

## Troubleshooting quick hits

- **"Could not load the default credentials"** → run `gcloud auth application-default login`, or set `GOOGLE_APPLICATION_CREDENTIALS`.
- **404 "model not found"** → confirm the model is enabled in Model Garden and available in the chosen region; some models are global/multi-region only.
- **429 errors on a regional endpoint** → confirm both the primary and small/fast model are supported in that region, or switch to `CLOUD_ML_REGION=global`.

Full reference, including the complete environment variable list: https://code.claude.com/docs/en/google-vertex-ai.md — check it before quoting exact commands to someone, since this is one of the faster-moving corners of the docs.
