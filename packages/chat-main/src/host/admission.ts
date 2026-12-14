import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-connection'
import type { IncomingMessage } from 'node:http'

export function admitRequest(ctx: Context, req: IncomingMessage) {
  const result = ctx.connection.admit(req)
  if ('peer' in result) return { peer: result.peer }
  const status = result.rejection
  return { error: { status, message: status === 401 ? 'unauthorized' : status === 503 ? 'service unavailable' : 'forbidden' } }
}
