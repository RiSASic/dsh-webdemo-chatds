/**
 * 0.13.1 回归:DSH 0.3.0-rc.2 的 connection.admit() 在调用方 fiber 内访问
 * connection.authentication 子服务。只 inject "connection" 时,Cordis 会抛
 * `cannot get property "connection.authentication" without inject`,WebServer
 * 把路由异常折叠为 400;客户端健康检查因此失败并显示「WebChat 组件当前已停用」,
 * 侧边栏图标也随静态资源路由一起裂图。
 *
 * 这里直接加载构建产物,并用真实 Cordis + rc.2 connection 插件复现该栅栏,
 * 防止后续删除子服务 inject 或误判为普通 connection 依赖。
 */
import { Context } from '@deepseek-ai/cordis'
import * as connectionPlugin from '@deepseek-ai/dsh-client-connection'
import { describe, expect, it } from 'vitest'

const expectedInject = [
  'webServer',
  'connection',
  'connection.authentication',
  'sessions',
  'sessionData',
  'deepseekAuth',
  'sessionPersistence',
  'llm',
  'credentials',
  'storageDomain',
  'sessionProjections',
]

async function loadBuilt(relative: string): Promise<{ inject: readonly string[] }> {
  return await import(new URL(relative, import.meta.url).href) as { inject: readonly string[] }
}

async function waitFor<T>(probe: () => T | undefined, label: string): Promise<T> {
  for (let index = 0; index < 2000; index += 1) {
    const value = probe()
    if (value !== undefined) return value
    await new Promise((resolve) => setTimeout(resolve, 5))
  }
  throw new Error(`timed out waiting for ${label}`)
}

describe('DSH 0.3.0-rc.2 Cordis inject 对齐', () => {
  it('构建产物声明 connection.authentication 子服务(主组件、sidecar 与 sharing)', async () => {
    const main = await loadBuilt('../lib/index.js')
    expect(main.inject).toEqual(expectedInject)

    const sidecar = await loadBuilt('../lib/sidecar.js')
    expect(sidecar.inject).toEqual(expectedInject)

    const sharing = await loadBuilt('../lib/sharing.js')
    expect(sharing.inject).toContain('connection')
    expect(sharing.inject).toContain('connection.authentication')
  }, 30_000)

  it('Cordis 仅注入 connection 时拒绝 admit,补齐子服务后放行', async () => {
    const ctx = new Context()
    try {
      ctx.plugin(connectionPlugin, {})
      await waitFor(() => ctx.get('connection'), 'connection service')

      const admit = (inject: readonly string[]) => new Promise<unknown>((resolve, reject) => {
        ctx.plugin({
          name: `chatds-admission-probe-${inject.join('-')}`,
          inject,
          apply(scope: Context) {
            try {
              resolve(scope.connection.admit({ headers: { host: '127.0.0.1:3080' } }))
            } catch (error) {
              reject(error)
            }
          },
        })
      })

      await expect(admit(['connection'])).rejects.toThrow('without inject')
      await expect(admit(['connection', 'connection.authentication'])).resolves.toMatchObject({ rejection: 401 })
    } finally {
      await ctx.fiber.dispose()
    }
  }, 30_000)
})
