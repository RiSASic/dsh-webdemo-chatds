/**
 * dsh-go 原生插件协议 v1 视图构建器。
 *
 * 为 dsh-go 桥接与工具卡片提供结构化的 `dsh-go/view` 视图（符合 view.schema.json v1），
 * 汇总当前 ChatDS 工作区的挂载路由、会话统计及默认推理/联网配置。
 */

import type { WorkspaceSettings } from '@dsh-chat/shared'
import { pluginVersion } from './version.js'

/** dsh-go 工具卡片 / 面板视图元数据键。 */
export const DSH_GO_VIEW_META_KEY = 'dsh-go/view' as const

export interface ChatDSOverviewSummary {
  pagePath: string
  sidecar: boolean
  sessionCount: number
  thinking: WorkspaceSettings['defaultThinking']
  search: boolean
  version?: string
}

export interface DshGoViewNode {
  type: string
  title?: string
  text?: string
  tone?: 'good' | 'warn' | 'bad' | 'info' | 'muted'
  items?: Array<Record<string, unknown>>
  children?: DshGoViewNode[]
}

/**
 * 生成符合 dsh-go view.schema.json v1 的 ChatDS 工作区状态视图。
 */
export function buildChatDSOverviewView(summary: ChatDSOverviewSummary): DshGoViewNode {
  const version = summary.version ?? pluginVersion()
  const modeLabel = summary.sidecar ? 'Agent Side Chat' : 'Main Chat Workspace'
  const thinkingLabel = summary.thinking === 'enabled' ? 'Enabled' : 'Off'
  const searchLabel = summary.search ? 'Enabled' : 'Off'

  return {
    type: 'stack',
    title: 'ChatDS Workspace',
    children: [
      {
        type: 'callout',
        tone: 'info',
        text: `${modeLabel} is mounted at ${summary.pagePath}.`,
      },
      {
        type: 'keyValue',
        items: [
          { label: 'Version', value: version },
          { label: 'Route', value: summary.pagePath },
          { label: 'Sessions', value: String(summary.sessionCount) },
          { label: 'Thinking', value: thinkingLabel, tone: summary.thinking === 'enabled' ? 'good' : 'muted' },
          { label: 'Web Search', value: searchLabel, tone: summary.search ? 'good' : 'muted' },
        ],
      },
    ],
  }
}

/**
 * 封装带 `dsh-go/view` 元数据键的结果对象，供 dsh-go 桥接与工具卡片直接消费。
 */
export function buildChatDSViewMeta(summary: ChatDSOverviewSummary): { [DSH_GO_VIEW_META_KEY]: DshGoViewNode } {
  return {
    [DSH_GO_VIEW_META_KEY]: buildChatDSOverviewView(summary),
  }
}
