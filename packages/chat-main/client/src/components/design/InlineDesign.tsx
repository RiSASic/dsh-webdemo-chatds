import { useEffect, useRef } from 'react'
import { setupTheme } from '../../app/theme.js'
import { browserLocale, setLocale } from '../../services/settings.js'
import { refreshSessions, reloadSettings, useChatStore } from '../../store/workspace.js'
import { Toast } from '../base/Toast.js'
import { SessionTools } from '../bridge/SessionTools.js'
import { ExportModal } from '../session/ExportModal.js'
import { ImportModal } from '../session/ImportModal.js'
import { ChatDesign } from './ChatDesign.js'

const sections = ['appearance', 'privacy', 'voice', 'history', 'memory', 'import', 'export'] as const
type Section = typeof sections[number]
export const isInlineSettingsSection = (section: string | null): section is Section =>
  sections.some((candidate) => candidate === section)

export function InlineDesign({ section }: { section: Section }) {
  const content = useRef<HTMLDivElement>(null)
  const language = useChatStore((state) => state.settings?.interfaceLanguage)
  useEffect(() => {
    const stopTheme = setupTheme(true)
    const reload = () => { void reloadSettings().catch(() => {}) }
    reload()
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('chatds:settings') : null
    if (channel) channel.onmessage = reload
    return () => { stopTheme(); channel?.close() }
  }, [])
  useEffect(() => {
    if (language) setLocale(language === 'browser' ? browserLocale() : language)
  }, [language])
  useEffect(() => {
    const element = content.current
    if (!element || window.parent === window) return
    const reportHeight = () => {
      window.parent.postMessage({
        type: 'chatds:design-height',
        height: Math.ceil(element.getBoundingClientRect().height),
      }, location.origin)
    }
    const observer = new ResizeObserver(reportHeight)
    observer.observe(element)
    reportHeight()
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (section === 'export') void refreshSessions()
  }, [section])
  return <div ref={content}>
    {(section === 'appearance' || section === 'privacy' || section === 'voice') &&
      <ChatDesign privacy={section === 'privacy'} voice={section === 'voice'} />}
    {(section === 'history' || section === 'memory') && <SessionTools feature={section} />}
    {section === 'import' && <ImportModal />}
    {section === 'export' && <ExportModal />}
    <Toast />
  </div>
}
