import { expect, it, vi } from 'vitest'
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver'
import { registerRoutes } from '../src/host/routes.js'

async function request(path: string, result: unknown) {
  const routes = new Map<string, WebRoute>()
  const admit = vi.fn(() => result)
  const ctx = {
    connection: { admit },
    webServer: { register(route: WebRoute) { routes.set(route.path, route); return () => routes.delete(route.path) } },
  }
  const dispose = registerRoutes(ctx as never, { config: { pagePath: '/chat' }, bridge: {} } as never)
  const res = { writeHead: vi.fn(), end: vi.fn() }
  try {
    await routes.get(path)!.handler({ url: path, method: 'GET' } as never, res as never)
    expect(admit).toHaveBeenCalledOnce()
    const [status, headers] = res.writeHead.mock.calls[0]!
    return { status, headers, body: res.end.mock.calls[0]![0] }
  } finally { dispose() }
}

it('offers a manual login link without redirecting an unauthenticated page', async () => {
  const { status, headers, body } = await request('/chat', { rejection: 401 })
  expect(status).toBe(401)
  expect(headers.location).toBeUndefined()
  expect(headers['content-type']).toContain('text/html')
  expect(body).toContain('href="/"')
})

it.each([401, 403, 503])('preserves admission status %i in API JSON', async (rejection) => {
  for (const path of ['/chat/api/health', '/chat/api/bridge/history']) {
    const { status, headers, body } = await request(path, { rejection })
    expect(status).toBe(rejection)
    expect(headers['content-type']).toContain('application/json')
    expect(JSON.parse(body).error.status).toBe(rejection)
  }
})

it('still restricts bridge requests to the owner', async () => {
  const response = await request('/chat/api/bridge/history', { peer: { principal: { kind: 'guest' } } })
  expect(response.status).toBe(403)
})
