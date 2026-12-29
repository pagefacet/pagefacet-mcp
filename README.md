# PageFacet MCP Server, CLI & Agent Skills

[![PageFacet MCP Server](https://glama.ai/mcp/servers/pagefacet/pagefacet-mcp/badges/score.svg)](https://glama.ai/mcp/servers/pagefacet/pagefacet-mcp)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-pagefacet-pagefacet-mcp-6a08d2f6/badge.svg)](https://www.tensorblock.co/mcp/servers/github-pagefacet-pagefacet-mcp-6a08d2f6)


Official zero-dependency TypeScript/Node **stdio MCP server**, **CLI (`pagefacet`)**, and **Agent Skills** for [PageFacet](https://pagefacet.dev) — Website Screenshot, Clean Markdown, ComputedDesign Tokens & Site Diagnostics API.

- Hosted Streamable HTTP MCP: `https://mcp.pagefacet.dev/mcp`
- Official MCP Registry ID: `io.github.pagefacet/pagefacet-mcp`
- REST API Base URL: `https://api.pagefacet.dev`
- Documentation: <https://pagefacet.dev/docs>
- Pricing (`$1 = 10,000` non-expiring PAYG credits): <https://pagefacet.dev/pricing>
- OpenAPI 3.1 Spec: <https://pagefacet.dev/openapi.json>
- Support: `support@pagefacet.dev`

## Production Tools (5 Read-Only Tools)

| Tool | Endpoint | Base Rate (v1.2 PAYG) | Description |
| --- | --- | ---: | --- |
| `pagefacet_markdown` | `POST /v1/markdown` | `$0.50/1K` Reader · `$1.50/1K` Browser | Clean Markdown, plain text, Open Graph metadata, grouped links, SHA-256 hash, verdict, and receipt |
| `pagefacet_screenshot` | `POST /v1/screenshot` | `$3.00/1K` single · `$5.00/1K` dual | Desktop (`1440x900`) / mobile (`390x844`) screenshots, clean Markdown, metadata, and ComputedDesign tokens |
| `pagefacet_site_check` | `POST /v1/site/check` | `$0.50/1K` (`5 cr`) | Browser-free DNS, TLS health, redirect chain, HTTP status, and honest site verdict |
| `pagefacet_site_dossier` | `POST /v1/site/dossier` | `$16.00/1K` Basic · `$5.00/1K/page` Deep | Multi-page dossier with cleaned Markdown, full-page screenshots, ComputedDesign, and verified public facts |
| `pagefacet_account` | `GET /v1/account` | `$0` | Authenticated tier, non-expiring credit balances, lane concurrency limits, RPM, trial quotas, and daily usage |

All business failures (including target `404`/`500`, timeouts, empty shells, and blocks) and eligible 24-hour public cache hits bill **`$0`**. Every tool accepts hard per-request `cost_budget` (USD) and `max_credits` caps.

## Quick Setup — Hosted Streamable HTTP MCP (Zero Local Install)

### Claude Desktop / Cursor / Windsurf

```json
{
  "mcpServers": {
    "pagefacet": {
      "url": "https://mcp.pagefacet.dev/mcp",
      "headers": {
        "Authorization": "Bearer ${PAGEFACET_API_KEY}"
      }
    }
  }
}
```

### OpenAI Codex (`~/.codex/config.toml`)

```toml
[mcp_servers.pagefacet]
url = "https://mcp.pagefacet.dev/mcp"
bearer_token_env_var = "PAGEFACET_API_KEY"
```

## Quick Setup — Local Stdio MCP Server

Use the local stdio transport for clients that spawn command-based MCP servers:

### Claude Desktop / Cursor / Windsurf (Stdio)

```json
{
  "mcpServers": {
    "pagefacet": {
      "command": "npx",
      "args": ["-y", "github:pagefacet/pagefacet-mcp"],
      "env": {
        "PAGEFACET_API_KEY": "pgf_your_api_key"
      }
    }
  }
}
```

## CLI Usage (`pagefacet`)

```bash
export PAGEFACET_API_KEY="pgf_your_api_key"

# Extract clean Markdown with hard USD budget cap
npx -y --package=github:pagefacet/pagefacet-mcp pagefacet markdown https://example.com --mode reader --budget 0.0010

# Capture desktop + mobile screenshots + Markdown + ComputedDesign tokens
npx -y --package=github:pagefacet/pagefacet-mcp pagefacet screenshot https://example.com --desktop --mobile --budget 0.0050

# Browser-free site reachability and parked-domain check
npx -y --package=github:pagefacet/pagefacet-mcp pagefacet check https://example.com

# Build a 4-page Basic Site Dossier
npx -y --package=github:pagefacet/pagefacet-mcp pagefacet dossier https://example.com --depth basic

# Check credit balance and lane limits
npx -y --package=github:pagefacet/pagefacet-mcp pagefacet account

# Print Hosted MCP config snippet
npx -y --package=github:pagefacet/pagefacet-mcp pagefacet mcp-config
```

## Agent Skills

Install the bundled PageFacet Agent Skills directly into your agent workspace:

```bash
npx skills add pagefacet/pagefacet-mcp
```

Included skills:
- [`skills/url-to-markdown-and-screenshot/SKILL.md`](skills/url-to-markdown-and-screenshot/SKILL.md)
- [`skills/website-design-tokens-audit/SKILL.md`](skills/website-design-tokens-audit/SKILL.md)

## Glama Listing

View the indexed server on [Glama](https://glama.ai/mcp/servers/pagefacet/pagefacet-mcp) to browse the five read-only tool schemas, review the current quality score, and test the server online with [MCP Inspector](https://glama.ai/mcp/inspector).

[![PageFacet MCP Server card](https://glama.ai/mcp/servers/pagefacet/pagefacet-mcp/badges/card.svg)](https://glama.ai/mcp/servers/pagefacet/pagefacet-mcp)

## Development & Testing

```bash
npm install
npm run typecheck
npm test
```

## License

MIT — see [LICENSE](LICENSE).
