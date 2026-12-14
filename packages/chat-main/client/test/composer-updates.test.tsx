// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { reserveAttachmentName } from '../src/services/attachmentNames.js'
import { useThrottleMarkdownRender } from '../src/components/markdown/useThrottleMarkdownRender.js'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('reserves names across existing files and pending copies while retaining case and extensions', () => {
  const used = new Set(['image1.png'])
  expect(['image.png', 'IMAGE.png', 'image.png', 'notes', 'notes'].map((name) => reserveAttachmentName(used, name)))
    .toEqual(['image.png', 'IMAGE2.png', 'image3.png', 'notes', 'notes1'])
})

it('displays bursts in intermediate frames, completes after settlement, and resets on branch change', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  function Preview({ content, streaming }: { content: string; streaming: boolean }) {
    return <>{useThrottleMarkdownRender(content, streaming)}</>
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    const content = '头' + '🧪'.repeat(1000) + '尾'
    await act(() => root.render(<Preview content="" streaming />))
    await act(() => root.render(<Preview content={content} streaming />))
    const first = container.textContent ?? ''
    expect(first.length).toBeGreaterThan(0)
    expect(first).not.toBe(content)
    expect(first.isWellFormed()).toBe(true)
    await act(() => root.render(<Preview content={content} streaming={false} />))
    expect(container.textContent).toBe(first)
    await act(() => vi.advanceTimersByTimeAsync(50))
    expect(container.textContent!.length).toBeGreaterThan(first.length)
    await act(() => vi.advanceTimersByTimeAsync(500))
    expect(container.textContent).toBe(content)
    await act(() => root.render(<Preview content="Another branch" streaming />))
    expect(container.textContent).toBe('Another branch')
  } finally {
    await act(() => root.unmount())
  }
})
