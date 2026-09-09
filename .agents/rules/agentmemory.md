---
trigger: always_on
description: Recall context from past sessions using agentmemory MCP tools at the start of a session, and save new insights/decisions to persistent memory.
---

## agentmemory

This project integrates the `agentmemory` MCP server to maintain session continuity and recall design patterns, decisions, and workflows across sessions.

Rules:
- At the start of a new session or when beginning a new task, always query the persistent memory (using `memory_recall` or `memory_smart_search`) to retrieve relevant past decisions, patterns, and insights.
- During or at the end of a session, explicitly save new insights, patterns, or architecture decisions to long-term memory using `memory_save`.
