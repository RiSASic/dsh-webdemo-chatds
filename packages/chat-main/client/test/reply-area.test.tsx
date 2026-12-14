// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import type { AssistantMessage } from '@dsh-chat/shared'
import { ReplyArea } from '../src/components/messages/ReplyArea.js'
import { buildReplyView } from '../src/services/chat/view.js'
import { defaultDesign, useChatDesign } from '../src/services/chatDesign.js'

vi.hoisted(() => {
  Object.defineProperty(window, 'matchMedia', { value: () => ({
    matches: false, addEventListener() {}, removeEventListener() {},
  }) })
})

afterEach(() => {
  useChatDesign.setState({ design: defaultDesign() })
  vi.unstubAllGlobals()
})

it('keeps streamed text and tool progress visible while hiding reasoning', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useChatDesign.setState({ design: { ...defaultDesign(), reasoning: 'collapsed' } })
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const message: AssistantMessage = {
    id: 'fixture-reply', role: 'assistant', createdAt: 1, status: 'streaming',
    thinking: false, search: true, model: 'test', prefix: false,
    blocks: [
      { type: 'thinking', thinking: 'Hidden reasoning' },
      { type: 'text', text: 'Visible preamble' },
      { type: 'server_tool_use', id: 'tool-1', name: 'deepseek_web_search', kind: 'deep_search',
        caller: { type: 'direct' }, input: { action: 'search', queries: ['conference'] } },
      { type: 'text', text: 'Visible answer' },
    ],
  }
  try {
    const view = buildReplyView(message, true)
    await act(() => root.render(<ReplyArea sessionId="chatws-side-fixture" message={message} view={view} streaming hasResponse />))
    expect(host.textContent).toContain('Visible preamble')
    expect(host.textContent).toContain('conference')
    expect(host.textContent).not.toContain('Hidden reasoning')
    expect(view.answer?.text).toBe('Visible answer')
    const toggle = host.querySelector<HTMLButtonElement>('button[aria-expanded=false]')
    expect(toggle).not.toBeNull()
    await act(() => toggle?.click())
    expect(host.textContent).toContain('Hidden reasoning')
    expect(host.textContent).toContain('Visible preamble')
  } finally {
    await act(() => root.unmount())
    host.remove()
  }
})
