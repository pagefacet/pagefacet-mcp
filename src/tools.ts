export interface McpToolDefinition {
  name: string
  title: string
  description: string
  annotations: {
    readOnlyHint: boolean
    destructiveHint: boolean
    idempotentHint: boolean
    openWorldHint: boolean
  }
  inputSchema: Record<string, unknown>
}

export const PAGEFACET_TOOLS: McpToolDefinition[] = [
  {
    name: 'pagefacet_markdown',
    title: 'Extract Clean Markdown',
    description:
      'Capture a public web page and return clean Markdown, plain text, metadata (title, description, Open Graph), grouped links, content SHA-256 hash, verdict, and v1.2 USD execution receipt. Reader costs $0.50/1K (5 cr), Browser $1.50/1K (15 cr), optional Stealth +$6.00/1K (+60 cr). All business failures and eligible 24h public cache hits cost $0.',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        url: {
          type: 'string',
          format: 'uri',
          description: 'Public HTTP or HTTPS URL to capture.',
        },
        mode: {
          type: 'string',
          enum: ['reader', 'auto', 'browser'],
          default: 'auto',
          description:
            'Extraction mode: "reader" (5 cr, stealth prohibited), "auto" (5 cr reader -> 15 cr browser if needed), or "browser" (15 cr).',
        },
        fresh: {
          type: 'boolean',
          default: false,
          description: 'When true, skips the $0 24-hour public hot cache and captures the page directly.',
        },
        privacy: {
          type: 'string',
          enum: ['standard', 'private'],
          default: 'standard',
          description: 'Use "private" for isolated capture excluded from shared caching with 24-hour artifact expiry.',
        },
        stealth: {
          oneOf: [
            { type: 'boolean', const: false },
            { type: 'string', enum: ['auto'] },
            { type: 'boolean', const: true },
          ],
          default: false,
          description:
            'Optional managed residential stealth escalation (+$6.00/1K / +60 cr only when triggered; prohibited on mode="reader"). Free Trial includes 2 stealth: "auto" evals (3 MiB/req, 6 MiB lifetime).',
        },
        cost_budget: {
          oneOf: [{ type: 'number', minimum: 0 }, { type: 'string' }],
          description:
            'Primary hard per-request USD budget (floored via floor(USD * 10000) credits). Returns HTTP 422 budget_exceeded at $0 if minimum executable cost exceeds budget.',
        },
        max_credits: {
          type: 'integer',
          minimum: 0,
          description:
            'Optional integer compatibility alias for cost_budget. When both cost_budget and max_credits are supplied, the lower cap wins.',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'pagefacet_screenshot',
    title: 'Capture Website Screenshot & Design Tokens',
    description:
      'Render a public web page and capture desktop (1440x900) and/or mobile (390x844) screenshots ($3.00/1K single / $5.00/1K dual; +$1.00/1K/vp full_page up to 16,000px; optional Stealth +$6.00/1K). Includes clean Markdown, metadata, ComputedDesign tokens, and v1.2 USD execution receipt. All business failures and eligible 24h cache hits cost $0.',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        url: {
          type: 'string',
          format: 'uri',
          description: 'Public HTTP or HTTPS URL to render and screenshot.',
        },
        viewports: {
          type: 'array',
          description: 'Viewports to capture: "desktop" (1440x900) and/or "mobile" (390x844).',
          items: { type: 'string', enum: ['desktop', 'mobile'] },
          minItems: 1,
          maxItems: 2,
          uniqueItems: true,
          default: ['desktop'],
        },
        full_page: {
          type: 'boolean',
          default: false,
          description: 'Capture full-page height (up to 16,000px) at +$1.00/1K (+10 cr) per delivered viewport.',
        },
        fresh: {
          type: 'boolean',
          default: false,
          description: 'When true, skips the $0 24-hour public hot cache and renders the page directly.',
        },
        privacy: {
          type: 'string',
          enum: ['standard', 'private'],
          default: 'standard',
          description: 'Use "private" for isolated rendering excluded from shared caching with 24-hour artifact expiry.',
        },
        stealth: {
          oneOf: [
            { type: 'boolean', const: false },
            { type: 'string', enum: ['auto'] },
            { type: 'boolean', const: true },
          ],
          default: false,
          description:
            'Optional managed residential stealth escalation (+$6.00/1K / +60 cr only when triggered). Free Trial includes 2 stealth: "auto" evals (3 MiB/req, 6 MiB lifetime).',
        },
        cost_budget: {
          oneOf: [{ type: 'number', minimum: 0 }, { type: 'string' }],
          description:
            'Primary hard per-request USD budget (floored via floor(USD * 10000) credits). Returns HTTP 422 budget_exceeded at $0 if minimum executable cost exceeds budget.',
        },
        max_credits: {
          type: 'integer',
          minimum: 0,
          description:
            'Optional integer compatibility alias for cost_budget. When both cost_budget and max_credits are supplied, the lower cap wins.',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'pagefacet_site_check',
    title: 'Check Site Reachability & Status',
    description:
      'Diagnose a public domain without launching a browser ($0.50/1K / 5 cr; $0 on eligible 24h cache HIT). Returns DNS records, TLS certificate health, redirect chain, HTTP status, honest verdict (live, moved, parked, blocked, error_page, or unreachable), and v1.2 USD execution receipt.',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        url: {
          type: 'string',
          format: 'uri',
          description: 'Public HTTP or HTTPS URL or domain to check.',
        },
        fresh: {
          type: 'boolean',
          default: false,
          description: 'When true, skips the $0 24-hour cache and probes the host directly.',
        },
        cost_budget: {
          oneOf: [{ type: 'number', minimum: 0 }, { type: 'string' }],
          description:
            'Primary hard per-request USD budget (floored via floor(USD * 10000) credits). Returns HTTP 422 budget_exceeded at $0 if minimum executable cost exceeds budget.',
        },
        max_credits: {
          type: 'integer',
          minimum: 0,
          description:
            'Optional integer compatibility alias for cost_budget. When both cost_budget and max_credits are supplied, the lower cap wins.',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'pagefacet_site_dossier',
    title: 'Build Multi-Page Site Dossier',
    description:
      'Document key pages of a public website with cleaned Markdown, desktop/mobile full-page screenshots, ComputedDesign, rule-verified public facts, and v1.2 USD execution receipt. Basic depth (4 qualified direct pages, stealth prohibited) costs $16.00/1K (160 cr; 1 included on $0.30 Trial); Deep depth (up to 10 pages, paid packs only) costs $5.00/1K per qualified page (50 cr/p) plus +$6.00/1K per stealth-delivered qualified page (+60 cr/p).',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        url: {
          type: 'string',
          format: 'uri',
          description: 'Public HTTP or HTTPS root URL of the website to document.',
        },
        depth: {
          type: 'string',
          enum: ['basic', 'deep'],
          default: 'basic',
          description:
            'Use "basic" (160 cr / 4 qualified direct pages, stealth prohibited) or "deep" (50 cr/qualified page up to 10 pages, paid accounts only; +60 cr per stealth-delivered qualified page).',
        },
        fresh: {
          type: 'boolean',
          default: false,
          description: 'When true, skips the $0 24-hour public hot cache and captures key pages directly.',
        },
        privacy: {
          type: 'string',
          enum: ['standard', 'private'],
          default: 'standard',
          description: 'Use "private" for isolated capture excluded from shared caching with 24-hour artifact expiry.',
        },
        stealth: {
          oneOf: [
            { type: 'boolean', const: false },
            { type: 'string', enum: ['auto'] },
            { type: 'boolean', const: true },
          ],
          default: false,
          description:
            'Optional managed residential stealth escalation (+$6.00/1K / +60 cr per stealth-delivered qualified page) on depth="deep" for paid accounts. Prohibited on depth="basic".',
        },
        cost_budget: {
          oneOf: [{ type: 'number', minimum: 0 }, { type: 'string' }],
          description:
            'Primary hard per-request USD budget (floored via floor(USD * 10000) credits). Returns HTTP 422 budget_exceeded at $0 if minimum executable cost exceeds budget.',
        },
        max_credits: {
          type: 'integer',
          minimum: 0,
          description:
            'Optional integer compatibility alias for cost_budget. When both cost_budget and max_credits are supplied, the lower cap wins.',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'pagefacet_account',
    title: 'Inspect Account Balance & Limits',
    description:
      'Return the authenticated PageFacet account tier, non-expiring spendable and reserved credit balances, lane concurrency limits, RPM allowance, Free Trial Stealth/Basic remaining attempts, and daily usage.',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
  },
]
