import assert from 'node:assert/strict'
import http from 'node:http'
import test from 'node:test'

import { createHandler, PageFacetClient, PAGEFACET_TOOLS } from '../dist/index.js'

function startMockServer() {
  const requests = []
  const server = http.createServer((req, res) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
    })
    req.on('end', () => {
      requests.push({ method: req.method, url: req.url, auth: req.headers.authorization, body: raw ? JSON.parse(raw) : null })
      res.setHeader('Content-Type', 'application/json')
      if (req.url === '/v1/markdown') {
        res.end(
          JSON.stringify({
            url: 'https://example.com',
            finalUrl: 'https://example.com/',
            markdown: '# Example Domain',
            verdict: 'live',
            creditsUsed: 5,
            receipt: { pricing_version: 'v1.2', charged_usd: '0.0005', charged_credits: 5 },
          }),
        )
        return
      }
      if (req.url === '/v1/account') {
        res.end(
          JSON.stringify({
            authenticated: true,
            access: 'ready',
            creditsRemaining: 100000,
            balanceUsd: '10.0000',
            tier: 'starter',
          }),
        )
        return
      }
      res.statusCode = 404
      res.end(JSON.stringify({ error: 'Not found', code: 'not_found' }))
    })
  })
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      resolve({ server, requests, baseUrl: `http://127.0.0.1:${addr.port}` })
    })
  })
}

test('MCP initialize, tools/list, and tools/call work end-to-end', async () => {
  const { server, requests, baseUrl } = await startMockServer()
  try {
    const client = new PageFacetClient({ apiKey: 'pgf_test_key', baseUrl })
    const handle = createHandler(client)

    const init = await handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } })
    assert.equal(init.result.protocolVersion, '2025-03-26')
    assert.equal(init.result.serverInfo.name, 'dev.pagefacet')

    const listed = await handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' })
    assert.equal(listed.result.tools.length, 5)
    assert.deepEqual(
      listed.result.tools.map((t) => t.name),
      PAGEFACET_TOOLS.map((t) => t.name),
    )

    const md = await handle({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'pagefacet_markdown', arguments: { url: 'https://example.com', mode: 'reader' } },
    })
    assert.equal(md.result.isError, undefined)
    assert.equal(md.result.structuredContent.markdown, '# Example Domain')
    assert.equal(requests[0].auth, 'Bearer pgf_test_key')

    const acct = await handle({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'pagefacet_account', arguments: {} },
    })
    assert.equal(acct.result.structuredContent.tier, 'starter')

    const bad = await handle({
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'nonexistent_tool', arguments: {} },
    })
    assert.equal(bad.error.code, -32602)
  } finally {
    server.close()
  }
})
