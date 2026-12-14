import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DSH_GO_VIEW_META_KEY, buildChatDSOverviewView, buildChatDSViewMeta } from '../src/host/dsh-go.js'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  version: string
  license: string
  files: string[]
  dshGo?: {
    v: number
    minApp: string
    title: { zh: string; en: string }
    icon: string
    contributes: {
      panels?: Array<{ id: string; view?: string; placement?: string[] }>
      'composer.actions'?: Array<{ id: string; effect?: { type: string; page?: string } }>
    }
  }
}

describe('dsh-go native protocol v1 adaptation', () => {
  it('declares valid package.json.dshGo v1 manifest and packages dsh-go assets', () => {
    expect(pkg.license).toBe('MIT')
    expect(pkg.version).toMatch(/^\d+\.\d+\.\d+$/)
    expect(pkg.files).toContain('dsh-go')
    expect(pkg.dshGo?.v).toBe(1)
    expect(pkg.dshGo?.minApp).toMatch(/^\d+\.\d+\.\d+$/)

    const panels = pkg.dshGo?.contributes.panels ?? []
    const actions = pkg.dshGo?.contributes['composer.actions'] ?? []
    expect(panels.length).toBeGreaterThan(0)
    expect(actions.length).toBeGreaterThan(0)

    const ids = [...panels.map((p) => p.id), ...actions.map((a) => a.id)]
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('ships a valid static dsh-go overview view JSON within protocol size limits', () => {
    const viewPath = pkg.dshGo?.contributes.panels?.[0]?.view
    expect(viewPath).toBe('./dsh-go/overview.view.json')
    const raw = readFileSync(new URL('../dsh-go/overview.view.json', import.meta.url), 'utf8')
    expect(Buffer.byteLength(raw, 'utf8')).toBeLessThanOrEqual(32768)
    const parsed = JSON.parse(raw) as { type: string; title?: string; children?: unknown[] }
    expect(parsed.type).toBe('stack')
    expect(parsed.title).toBe('ChatDS Workspace')
    expect(Array.isArray(parsed.children)).toBe(true)
    expect((parsed.children ?? []).length).toBeGreaterThan(0)
  })

  it('builds dynamic dsh-go/view metadata for host overview snapshots', () => {
    const view = buildChatDSOverviewView({
      pagePath: '/chat-workspace',
      sidecar: false,
      sessionCount: 3,
      thinking: 'enabled',
      search: true,
      version: pkg.version,
    })
    expect(view.type).toBe('stack')
    expect(view.title).toBe('ChatDS Workspace')
    expect(view.children?.length).toBe(2)

    const meta = buildChatDSViewMeta({
      pagePath: '/chat-workspace',
      sidecar: false,
      sessionCount: 3,
      thinking: 'off',
      search: false,
      version: pkg.version,
    })
    expect(meta[DSH_GO_VIEW_META_KEY].type).toBe('stack')
  })
})
