#!/usr/bin/env bash
# Keep the same entry point for Claude Code and Codex. Leave stdout for MCP.
set -euo pipefail
exec node "$(dirname "${BASH_SOURCE[0]}")/elevenlabs.mjs"
