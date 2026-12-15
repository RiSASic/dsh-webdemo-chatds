import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-connection'
import type { IncomingMessage } from 'node:http'

export function admitRequest(ctx: Context, req: IncomingMessage) {
  // DSH 0.3.0-rc.2 的 connection.admit() 在调用方 fiber 内读取
  // connection.authentication；调用插件的 inject 必须同时声明该子服务。
  const result = ctx.connection.admit(req)
  if ('peer' in result) return { peer: result.peer }
  const status = result.rejection
  return { error: { status, message: status === 401 ? 'unauthorized' : status === 503 ? 'service unavailable' : 'forbidden' } }
}
