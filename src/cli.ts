import { HOSTED_MCP_URL, PageFacetApiError, PageFacetClient, VERSION } from './client.js'

function printHelp(): void {
  process.stdout.write(`pagefacet ${VERSION} — CLI for PageFacet REST API (https://api.pagefacet.dev)

Usage:
  pagefacet markdown <url> [--mode reader|auto|browser] [--fresh] [--private] [--budget <usd>] [--max-credits <n>]
  pagefacet screenshot <url> [--desktop] [--mobile] [--full-page] [--fresh] [--private] [--budget <usd>]
  pagefacet check <url> [--fresh] [--budget <usd>]
  pagefacet dossier <url> [--depth basic|deep] [--fresh] [--private] [--budget <usd>]
  pagefacet account
  pagefacet mcp-config
  pagefacet --help

Environment:
  PAGEFACET_API_KEY   API key (pgf_...) from https://pagefacet.dev/docs
  PAGEFACET_API_BASE  Optional API base URL (default: https://api.pagefacet.dev)

Hosted Streamable HTTP MCP:
  ${HOSTED_MCP_URL}
`)
}

function parseFlags(args: string[]): { positional: string[]; flags: Record<string, string | boolean> } {
  const positional: string[] = []
  const flags: Record<string, string | boolean> = {}
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (!arg.startsWith('--')) {
      positional.push(arg)
      continue
    }
    const key = arg.slice(2)
    const next = args[i + 1]
    if (next !== undefined && !next.startsWith('--')) {
      flags[key] = next
      i++
    } else {
      flags[key] = true
    }
  }
  return { positional, flags }
}

export async function runCli(argv: string[], client = PageFacetClient.fromEnv()): Promise<number> {
  const [command, ...rest] = argv
  if (!command || command === '--help' || command === '-h' || command === 'help') {
    printHelp()
    return 0
  }
  if (command === '--version' || command === '-v') {
    process.stdout.write(`${VERSION}\n`)
    return 0
  }
  if (command === 'mcp-config') {
    process.stdout.write(
      `${JSON.stringify(
        {
          mcpServers: {
            pagefacet: {
              url: HOSTED_MCP_URL,
              headers: { Authorization: 'Bearer ${PAGEFACET_API_KEY}' },
            },
          },
        },
        null,
        2,
      )}\n`,
    )
    return 0
  }

  const { positional, flags } = parseFlags(rest)
  const commonPayload = (): Record<string, unknown> => {
    const body: Record<string, unknown> = {}
    if (flags.fresh === true) body.fresh = true
    if (flags.private === true) body.privacy = 'private'
    if (typeof flags.budget === 'string') body.cost_budget = flags.budget
    if (typeof flags['max-credits'] === 'string') body.max_credits = Number(flags['max-credits'])
    return body
  }

  try {
    let result: unknown
    switch (command) {
      case 'markdown': {
        const url = positional[0]
        if (!url) throw new Error('Usage: pagefacet markdown <url>')
        const body: Record<string, unknown> = { url, ...commonPayload() }
        if (typeof flags.mode === 'string') body.mode = flags.mode
        result = await client.invokeTool('pagefacet_markdown', body)
        break
      }
      case 'screenshot': {
        const url = positional[0]
        if (!url) throw new Error('Usage: pagefacet screenshot <url>')
        const viewports: string[] = []
        if (flags.desktop === true) viewports.push('desktop')
        if (flags.mobile === true) viewports.push('mobile')
        const body: Record<string, unknown> = {
          url,
          viewports: viewports.length > 0 ? viewports : ['desktop'],
          ...commonPayload(),
        }
        if (flags['full-page'] === true) body.full_page = true
        result = await client.invokeTool('pagefacet_screenshot', body)
        break
      }
      case 'check': {
        const url = positional[0]
        if (!url) throw new Error('Usage: pagefacet check <url>')
        result = await client.invokeTool('pagefacet_site_check', { url, ...commonPayload() })
        break
      }
      case 'dossier': {
        const url = positional[0]
        if (!url) throw new Error('Usage: pagefacet dossier <url>')
        const body: Record<string, unknown> = { url, ...commonPayload() }
        if (typeof flags.depth === 'string') body.depth = flags.depth
        result = await client.invokeTool('pagefacet_site_dossier', body)
        break
      }
      case 'account':
        result = await client.invokeTool('pagefacet_account', {})
        break
      default:
        throw new Error(`Unknown command: ${command}. Run "pagefacet --help" for usage.`)
    }
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)
    return 0
  } catch (error) {
    if (error instanceof PageFacetApiError) {
      process.stderr.write(`Error (${error.status}${error.code ? ` ${error.code}` : ''}): ${error.message}\n`)
    } else {
      process.stderr.write(`Error: ${error instanceof Error ? error.message : String(error)}\n`)
    }
    return 1
  }
}
