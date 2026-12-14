/**
 * Rich 通路网关 — 凭证解析与对 DeepSeek Messages API 的直连。
 *
 * 设计依据(P0 审计):
 * - 官方适配器(dsh-llm-deepseek)对 server_tool_use / citations_delta 是"熔断"
 *   (translate.ts:60 UNSUPPORTED_CONTENT、:87 MALFORMED_RESPONSE),因此 Rich 请求
 *   绝不进入 ctx.llm 通用通路,由本网关直连,但凭证仍走正式凭证接口
 *   (deepseekAuth.authorize),
 *   每次请求实时解析、不缓存,浏览器永不接触 key。
 * - 官方适配器默认 baseURL 'https://api.deepseek.com/anthropic'(config.ts:116 默认值),
 *   与官方 demo 的 ANTHROPIC_BASE_URL(`${API_ORIGIN}/anthropic/v1`)指向同一端点。
 */

import type { Context } from '@deepseek-ai/cordis'
import type { CredentialRef } from '@deepseek-ai/dsh-credentials'
import { credentialRef } from '@deepseek-ai/dsh-credentials'
import type { DeepSeekAuthorization } from '@deepseek-ai/dsh-deepseek-auth'
import { launchEnvironmentOf } from '@deepseek-ai/dsh-launch-environment'
import { streamMessage, ApiError } from '@dsh-chat/shared'
import type { CreateMessageRequest, MessageStreamEvent } from '@dsh-chat/shared'
import type { MainConfig, RichEndpoint } from './config.js'
import { resolveEndpoint } from './config.js'

/** 官方公共 API origin(demo 构建期默认 __API_ORIGIN__ = https://api.deepseek.com)。 */
export const DEFAULT_RICH_BASE_URL = 'https://api.deepseek.com'

/** Rich 通路失败:与页面 wire 协议对齐的可序列化错误。 */
export interface RichFailure {
  kind: 'credential' | 'http' | 'stream' | 'network' | 'interrupted' | 'protocol'
  message: string
  status?: number
}

/**
 * Rich 通路网关。每次请求实时解析凭证与端点;不保存任何 key 值。
 */
export class RichGateway {
  constructor(
    private readonly ctx: Context,
    private readonly config: MainConfig,
  ) {}

  /** 当前端点(供目录与诊断)。 */
  endpoint(): RichEndpoint {
    return resolveEndpoint(this.config, launchEnvironmentOf(this.ctx) as unknown as Record<string, string>)
  }

  fileScope(): { origin: string; credentialRef: string } {
    return { origin: this.endpoint().origin, credentialRef: this.config.apiKeyEnv }
  }

  private async resolveAuth(url: string): Promise<DeepSeekAuthorization | undefined> {
    const origin = new URL(url).origin
    const ref = credentialRef(this.config.apiKeyEnv) as CredentialRef
    return this.ctx.get('deepseekAuth')?.authorize({
      consumer: 'dsh-webdemo-chatds', accepts: ['api-key', 'account'], billing: 'auto',
      destination: { url }, connections: { 'api-key': { baseURL: origin, reference: ref } },
      apiKeyHeaders: ['x-api-key'],
    })
  }

  /** Rich 通路就绪状态(凭证已配置且端点可解析)。 */
  async readiness(): Promise<{ ready: boolean; reason?: string }> {
    const auth = await this.resolveAuth(`${this.endpoint().origin}/anthropic/v1/messages`)
    if (auth === undefined) {
      return { ready: false, reason: `credential ${this.config.apiKeyEnv} is not configured and no signed-in DeepSeek account is available; set an API key on the DSH Models page, in $DSH_HOME/.credentials.yaml, or sign in to your DeepSeek account` }
    }
    return { ready: true }
  }

  /**
   * 发起一次 Rich 流式对话。signal 取消 → AbortError 由调用方按用户停止处理。
   */
  async *stream(
    body: CreateMessageRequest,
    signal: AbortSignal,
  ): AsyncGenerator<MessageStreamEvent, void, unknown> {
    const url = `${this.endpoint().origin}/anthropic/v1/messages`
    const auth = await this.resolveAuth(url)
    if (auth === undefined) {
      throw new ApiError('http', `credential ${this.config.apiKeyEnv} is not configured and no signed-in DeepSeek account is available`, 401)
    }
    yield* streamMessage('', new URL(url).origin, body, signal, auth.headers)
  }

  async transcribe(wav: Uint8Array<ArrayBuffer>, signal: AbortSignal): Promise<string> {
    const url = `${this.endpoint().origin}/v1/tools/asr`
    const auth = await this.resolveAuth(url)
    if (!auth) throw new Error('请先在 DSH 中配置 DeepSeek 凭证或登录 DeepSeek 账号。')
    const data = new FormData()
    data.append('file', new Blob([wav], { type: 'audio/wav' }), 'recording.wav')
    const result = await fetch(url, {
      method: 'POST', headers: auth.headers, body: data, signal, redirect: 'error',
    })
    if (!result.ok) throw new Error(`DeepSeek 语音转写失败（${result.status}）。`)
    const response = await result.json() as { text?: unknown }
    if (typeof response.text !== 'string' || response.text.length > 200_000) throw new Error('转写接口返回的文本无效。')
    return response.text.trim()
  }

  /**
   * 上传一个附件到 DeepSeek Files API(demo 同款;云端处理,页面已明示)。
   * PDF 用 rich_layout_recognition;图片省略 purpose(demo 语义)。
   * 必须携带 anthropic-beta: files-api-2025-04-14(demo client.ts:17)。
   */
  async uploadToFilesApi(
    record: { name: string; bytes: () => Uint8Array },
    signal: AbortSignal,
  ): Promise<{ id: string }> {
    const url = `${this.endpoint().origin}/anthropic/v1/files`
    const auth = await this.resolveAuth(url)
    if (auth === undefined) {
      throw new ApiError('http', `credential ${this.config.apiKeyEnv} is not configured and no signed-in DeepSeek account is available`, 401)
    }
    const isImage = /\.(png|jpe?g|webp|gif)$/i.test(record.name)
    const form = new FormData()
    if (!isImage) form.append('purpose', 'rich_layout_recognition')
    form.append('file', new Blob([record.bytes()] as unknown as ConstructorParameters<typeof Blob>[0], { type: 'application/octet-stream' }), record.name)
    let response: Response
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          ...auth.headers,
          'anthropic-beta': 'files-api-2025-04-14',
        },
        body: form,
        signal,
      })
    } catch (error) {
      if (signal.aborted) throw error
      throw new ApiError('network', error instanceof Error ? error.message : String(error))
    }
    if (!response.ok) {
      const text = await response.text().catch(() => '')
      throw new ApiError('http', text.length > 0 ? text : `Files API upload failed (${String(response.status)})`, response.status)
    }
    const body = (await response.json()) as { id?: unknown }
    if (typeof body.id !== 'string' || body.id.length === 0) {
      throw new ApiError('protocol', 'Files API response missing file id')
    }
    return { id: body.id }
  }
}

/** 把任意错误归一为页面可展示的 RichFailure(与 ApiError.kind 词表一致)。 */
export function toRichFailure(error: unknown): RichFailure {
  if (error instanceof ApiError) {
    return { kind: error.kind, message: error.message, ...(error.status !== undefined ? { status: error.status } : {}) }
  }
  if (error instanceof Error && error.name === 'AbortError') {
    // 由调用方(取消路径)单独处理,这里兜底为 network 以防漏网。
    return { kind: 'network', message: 'aborted' }
  }
  return { kind: 'network', message: error instanceof Error ? error.message : String(error) }
}
