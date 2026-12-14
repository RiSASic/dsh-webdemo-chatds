import { describe, expect, it } from 'vitest'
import { describeNativeCapabilities } from '../src/host/native-capabilities.js'

describe('DSH native capability inventory', () => {
  const translation = {
    name: '@deepseek-ai/dsh-experimental-cot-translation-bundle',
    availability: 'installation',
    enabled: true,
    rows: [
      { entryId: 'translator-1', rowId: 'translator' },
      { entryId: 'translation-1', rowId: 'cot-translation' },
    ],
  }
  const entries = translation.rows.map(({ entryId }, index) => ({ entryId, enabled: true, fiberPhase: 'active',
    moduleName: index === 0 ? '@deepseek-ai/dsh-experimental-translator' : '@deepseek-ai/dsh-experimental-client-ui-cot-translation' }))

  it('distinguishes missing, disabled, incomplete and active native translation', () => {
    const state = (bundle = translation, enabledRows = entries) => describeNativeCapabilities([bundle], enabledRows).reasoningTranslation
    expect(state({ ...translation, availability: 'missing', enabled: false }, [])).toEqual({ installed: false, enabled: false, active: false })
    expect(state({ ...translation, enabled: false }, [])).toEqual({ installed: true, enabled: false, active: false })
    expect(state(translation, entries.slice(0, 1))).toEqual({ installed: true, enabled: true, active: false })
    expect(state()).toEqual({ installed: true, enabled: true, active: true })
  })

  it('detects configured isolated search rows even if the bundle manifest is not selected', () => {
    const bundle = { name: '@deepseek-ai/dsh-experimental-session-search', availability: 'installation', enabled: false, rows: [] }
    const sqlite = { entryId: 'default/optional-session-search/optional-session-query-sqlite',
      moduleName: '@deepseek-ai/dsh-session-query-sqlite', enabled: true, fiberPhase: 'active' }
    const tools = { entryId: 'default/optional-session-search/optional-tool-session-query',
      moduleName: '@deepseek-ai/dsh-tool-session-query', enabled: true, fiberPhase: 'active' }
    expect(describeNativeCapabilities([bundle], [sqlite, tools]).historySearch).toEqual({ installed: true, enabled: true, active: true })
    expect(describeNativeCapabilities([bundle], [sqlite, { ...tools, fiberPhase: 'failed' }]).historySearch)
      .toEqual({ installed: true, enabled: true, active: false })
    expect(describeNativeCapabilities([bundle], [{ ...sqlite, entryId: 'base-sqlite' }]).historySearch)
      .toEqual({ installed: true, enabled: false, active: false })
  })
})
