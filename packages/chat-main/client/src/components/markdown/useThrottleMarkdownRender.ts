import { useEffect, useRef, useState } from 'react'

const FRAME_INTERVAL = 50

/** Reveal a received burst over a few frames while ordinary deltas stay immediate. */
export function nextMarkdownFrame(shown: string, target: string): string {
  if (!target.startsWith(shown)) return target
  const remaining = target.length - shown.length
  if (remaining <= 96) return target
  let end = shown.length + Math.max(96, Math.ceil(remaining / 2))
  if (/[\uD800-\uDBFF]/.test(target[end - 1]!)) end++
  return target.slice(0, end)
}

export function useThrottleMarkdownRender(content: string, streaming: boolean) {
  const [output, setOutput] = useState(() => streaming ? nextMarkdownFrame('', content) : content)
  const history = useRef({ output, target: content, animate: streaming, timer: undefined as ReturnType<typeof setTimeout> | undefined })
  useEffect(() => {
    const state = history.current
    state.target = content
    state.animate = streaming || (state.animate && content.startsWith(state.output) && content !== state.output)
    if (!state.animate || !content.startsWith(state.output)) {
      clearTimeout(state.timer)
      state.timer = undefined
      state.output = content
      setOutput(content)
    } else if (state.timer === undefined && state.output !== content) {
      const update = () => {
        state.output = nextMarkdownFrame(state.output, state.target)
        setOutput(state.output)
        state.timer = state.output === state.target ? undefined : setTimeout(update, FRAME_INTERVAL)
      }
      if (state.output === '') update()
      else state.timer = setTimeout(update, FRAME_INTERVAL)
    }
  }, [content, streaming])
  useEffect(() => () => {
    clearTimeout(history.current.timer)
    history.current.timer = undefined
  }, [])
  return !content.startsWith(output) || (!streaming && !history.current.animate) ? content : output
}
