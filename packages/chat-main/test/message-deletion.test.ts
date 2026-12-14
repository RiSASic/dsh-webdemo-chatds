import { describe, expect, it } from 'vitest'
import type { SessionEvent } from '@deepseek-ai/dsh-session'
import { replayChatSession } from '../src/host/sessions.js'

describe('batch message deletion replay', () => {
  it('removes the recorded messages and reconnects surviving branches', () => {
    const user = (id: string, text: string) => ({
      type: 'user/message', time: 10, data: { id, content: [{ type: 'text', text }] },
    })
    const events = [user('a', 'first'), user('b', 'deleted'), user('c', 'later'),
      { type: 'plugin:chat-workspace/deleted-messages', data: { ids: ['b'] } },
    ] as unknown as SessionEvent[]
    const replay = replayChatSession(events)
    expect(replay.messages.map(({ id }) => id)).toEqual(['a', 'c'])
    expect(replay.tree.map(({ message, parent }) => [message.id, parent])).toEqual([['a', null], ['c', 'a']])
    expect(events[1].type).toBe('user/message')
  })
})
