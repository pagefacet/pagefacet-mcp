# Security Policy

## Reporting a Vulnerability

Report security vulnerabilities privately to `security@pagefacet.dev`. Include reproduction steps, affected versions, and potential impact. Do not open public GitHub issues for unpatched security vulnerabilities.

## Supported Versions

Security fixes apply to the latest release on the `main` branch (`0.1.x`).

## Scope

`pagefacet-mcp` is a zero-dependency Node.js stdio MCP server and CLI forwarding requests strictly to `https://api.pagefacet.dev` (public HTTP/HTTPS target URLs only). API keys (`pgf_` prefix) are read from `PAGEFACET_API_KEY` and sent in `Authorization: Bearer` headers over TLS without local persistence or logging.
