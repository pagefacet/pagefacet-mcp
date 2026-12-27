import { PAGEFACET_TOOLS, type McpToolDefinition } from './tools.js'

export const VERSION = '0.1.0'
export const DEFAULT_API_BASE = 'https://api.pagefacet.dev'
export const HOSTED_MCP_URL = 'https://mcp.pagefacet.dev/mcp'

export interface PageFacetClientOptions {
  apiKey?: string
  baseUrl?: string
  timeoutMs?: number
  pollIntervalMs?: number
  maxPollAttempts?: number
}

export interface McpToolResult {
  content: Array<{ type: 'text'; text: string }>
  structuredContent?: unknown
  isError?: boolean
}

export class PageFacetApiError extends Error {
  readonly status: number
  readonly code: string | undefined
  readonly body: unknown

  constructor(message: string, status: number, code?: string, body?: unknown) {
    super(message)
    this.name = 'PageFacetApiError'
    this.status = status
    this.code = code
    this.body = body
  }
}

export class PageFacetClient {
  private readonly apiKey: string
  private readonly baseUrl: string
  private readonly timeoutMs: number
  private readonly pollIntervalMs: number
  private readonly maxPollAttempts: number

  constructor(options: PageFacetClientOptions = {}) {
    this.apiKey = (options.apiKey ?? '').trim()
    this.baseUrl = (options.baseUrl ?? DEFAULT_API_BASE).replace(/\/+$/, '')
    this.timeoutMs = options.timeoutMs ?? 60_000
    this.pollIntervalMs = options.pollIntervalMs ?? 1_500
    this.maxPollAttempts = options.maxPollAttempts ?? 60
  }

  static fromEnv(): PageFacetClient {
    return new PageFacetClient({
      apiKey: process.env.PAGEFACET_API_KEY,
      baseUrl: process.env.PAGEFACET_API_BASE || DEFAULT_API_BASE,
    })
  }

  get hasApiKey(): boolean {
    return this.apiKey.length > 0
  }

  listTools(): McpToolDefinition[] {
    return PAGEFACET_TOOLS
  }

  async request<T = unknown>(method: 'GET' | 'POST', path: string, body?: Record<string, unknown>): Promise<T> {
    if (!this.hasApiKey) {
      throw new PageFacetApiError(
        'PAGEFACET_API_KEY is not set. Create a pgf_ API key at https://pagefacet.dev/docs or use Hosted MCP at https://mcp.pagefacet.dev/mcp.',
        401,
        'missing_api_key',
      )
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), this.timeoutMs)
    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          Accept: 'application/json',
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          'User-Agent': `pagefacet-mcp/${VERSION}`,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      })

      const text = await response.text()
      let payload: unknown = null
      try {
        payload = text ? JSON.parse(text) : null
      } catch {
        payload = { raw: text }
      }

      if (response.status === 202 && payload && typeof payload === 'object' && 'job_id' in payload) {
        const jobId = String((payload as Record<string, unknown>).job_id)
        return await this.pollJob<T>(jobId)
      }

      if (!response.ok) {
        const record = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {}
        const msg = typeof record.error === 'string' ? record.error : `PageFacet API returned HTTP ${response.status}`
        const code = typeof record.code === 'string' ? record.code : undefined
        throw new PageFacetApiError(msg, response.status, code, payload)
      }

      return payload as T
    } finally {
      clearTimeout(timer)
    }
  }

  private async pollJob<T>(jobId: string): Promise<T> {
    for (let attempt = 0; attempt < this.maxPollAttempts; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, this.pollIntervalMs))
      const job = await this.request<Record<string, unknown>>('GET', `/v1/jobs/${encodeURIComponent(jobId)}`)
      const status = job.status
      if (status === 'succeeded') {
        return (job.result ?? job) as T
      }
      if (status === 'failed' || status === 'cancelled' || status === 'expired') {
        throw new PageFacetApiError(
          typeof job.error === 'string' ? job.error : `Async job ${jobId} ended with status ${String(status)}`,
          500,
          'job_failed',
          job,
        )
      }
    }
    throw new PageFacetApiError(`Timed out polling async job ${jobId}`, 504, 'job_poll_timeout')
  }

  async invokeTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    switch (name) {
      case 'pagefacet_markdown':
        return await this.request('POST', '/v1/markdown', args)
      case 'pagefacet_screenshot':
        return await this.request('POST', '/v1/screenshot', args)
      case 'pagefacet_site_check':
        return await this.request('POST', '/v1/site/check', args)
      case 'pagefacet_site_dossier':
        return await this.request('POST', '/v1/site/dossier', args)
      case 'pagefacet_account':
        return await this.request('GET', '/v1/account')
      default:
        throw new PageFacetApiError(`Unknown tool: ${name}`, 400, 'unknown_tool')
    }
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<McpToolResult> {
    try {
      const data = await this.invokeTool(name, args)
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
      }
    } catch (error) {
      const payload =
        error instanceof PageFacetApiError
          ? { error: error.message, status: error.status, code: error.code, details: error.body }
          : { error: error instanceof Error ? error.message : String(error) }
      return {
        isError: true,
        content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
      }
    }
  }
}
