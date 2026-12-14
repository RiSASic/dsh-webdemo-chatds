type Bundle = {
  name: string
  enabled: boolean
  availability: string
  error?: unknown
  rows: { entryId?: string; rowId: string }[]
}

type PluginEntry = {
  entryId: string
  moduleName: string
  patchId?: string
  enabled: boolean
  fiberPhase: string | null
}

const integrations = {
  reasoningTranslation: {
    bundle: '@deepseek-ai/dsh-experimental-cot-translation-bundle',
    rows: [
      ['translator', '@deepseek-ai/dsh-experimental-translator'],
      ['cot-translation', '@deepseek-ai/dsh-experimental-client-ui-cot-translation'],
    ],
  },
  historySearch: {
    bundle: '@deepseek-ai/dsh-experimental-session-search',
    rows: [
      ['optional-session-query-sqlite', '@deepseek-ai/dsh-session-query-sqlite'],
      ['optional-tool-session-query', '@deepseek-ai/dsh-tool-session-query'],
    ],
  },
  updatingTitle: {
    bundle: '@deepseek-ai/dsh-experimental-session-titles-bundle',
    rows: [['optional-session-title-all-prompts', '@deepseek-ai/dsh-session-title-all-prompts-llm']],
  },
} as const

export function describeNativeCapabilities(bundles: readonly Bundle[], entries: readonly PluginEntry[]) {
  const byId = new Map(entries.map((entry) => [entry.entryId, entry]))
  return Object.fromEntries(Object.entries(integrations).map(([name, definition]) => {
    const bundle = bundles.find((entry) => entry.name === definition.bundle)
    const rows = definition.rows.map(([rowId, moduleName]) => {
      const declared = bundle?.rows.find((row) => row.rowId === rowId)
      const exact = declared?.entryId ? byId.get(declared.entryId) : undefined
      if (exact?.moduleName === moduleName) return exact
      const matching = entries.filter((entry) => entry.moduleName === moduleName &&
        (entry.patchId === rowId || entry.entryId === rowId || entry.entryId.endsWith('/' + rowId)))
      if (matching.length === 1) return matching[0]
      // Some profile loaders omit the nested entry IDs from the bundle response.
      if (!bundle?.enabled || bundle.error) return
      const candidates = entries.filter((entry) => entry.moduleName === moduleName)
      return candidates.length === 1 ? candidates[0] : undefined
    })
    const installed = (bundle !== undefined && bundle.availability !== 'missing') || rows.some(Boolean)
    const enabled = installed && (bundle?.enabled === true || rows.some((row) => row?.enabled === true))
    const active = enabled && rows.every((row) => row?.enabled === true && row.fiberPhase === 'active')
    return [name, { installed, enabled, active }]
  }))
}
