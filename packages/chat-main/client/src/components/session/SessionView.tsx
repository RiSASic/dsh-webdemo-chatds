import { IconEllipsisOutline16 } from '../base/icons.js'
import { IconButton } from '../base/IconButton.js'
import { Menu } from '../base/Menu.js'
import { copyText } from '../../utils/clipboard.js'
import { openSession, refreshSessions } from '../../store/workspace.js'
import clsx from 'clsx'
import { useRef, useState } from 'react'
import { useIsMobile } from '../../app/viewport.js'
import { useTranslate } from '../../i18n/index.js'
import type { Message, Session, SharingStatus } from '@dsh-chat/shared'
import { ChatInput } from '../chatInput/ChatInput.js'
import { MessageList } from '../messages/MessageList.js'
import { StatusBar } from './StatusBar.js'
import { SharedSource } from '../sharing/SharedSource.js'
import { ShareMessagesDialog } from '../sharing/SharingDialogs.js'
import { Button } from '../base/Button.js'
import { showToast } from '../base/toastState.js'
import { api, saveDownload } from '../../services/api.js'
import { MobileHeader } from './MobileHeader.js'
import styles from './SessionView.module.css'

function selectedTranscript(messages: readonly Message[], user: string, assistant: string): string {
  return messages.map((message) => {
    const text = message.role === 'user' ? message.content
      : message.stopReason === 'refusal' ? '' : message.blocks.flatMap((block) => block.type === 'text' && !block.isTemplate ? [block.text] : []).join('\n\n')
    const files = message.role === 'user' ? message.files.map(({ name }) => `- ${name}`).join('\n') : ''
    return `## ${message.role === 'user' ? user : assistant}\n\n${[text, files].filter(Boolean).join('\n\n')}`
  }).join('\n\n')
}

/** 会话页：标题栏（移动端为顶栏）+ 消息列表，输入框吸底 */
export const SessionView = ({
  session,
  streaming,
  siderCollapsed,
  embedded = false,
  sharing,
}: {
  session: Session
  streaming: boolean
  siderCollapsed: boolean
  embedded?: boolean
  sharing?: SharingStatus
}) => {
  const t = useTranslate()
  const isMobile = useIsMobile()
  const title = session.title || t('untitledChat')
  // R8.6(11.2):「定位消息」入口移入 Composer 图标;弹层在 MessageList 内渲染,开合状态在此提升。
  const [selection, setSelection] = useState<string[] | null>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const sharingEnabled = !embedded && sharing?.enabled === true
  const [navigationOpen, setNavigationOpen] = useState(false)
  const openNavigationRef = useRef<() => void>(() => {})
  const selected = session.messages.filter((message) => selection?.includes(message.id))
  const ids = selected.map(({ id }) => id)
  const localOnly = selected.every(({ provenance }) => !provenance)
  const batch = (action: () => Promise<unknown>) => {
    setBusy(true)
    void action().catch((error: Error) => showToast(error.message)).finally(() => setBusy(false))
  }
  const more = !embedded && session.messages.length > 0 && <Menu options={[
    { key: 'select', label: t('selectShareMessages'), icon: null, disabled: streaming, onSelect: () => setSelection([]) },
  ]}>{({ open, toggle }) => <IconButton icon={<IconEllipsisOutline16 />} aria-label={t('more')}
      aria-haspopup="menu" aria-expanded={open} onClick={toggle} />}</Menu>
  const transcript = () => selectedTranscript(selected, t('batchUser'), t('batchAssistant'))
  return (
    <div className={clsx(styles.view, embedded && styles.embedded)} data-webchat-session={embedded ? "embedded" : "full"}>
      {embedded ? null : isMobile ? (
        <MobileHeader title={title} actions={more} />
      ) : (
        <div className={styles.header} data-webchat-header="">
          <div className={clsx(styles.title, siderCollapsed && styles.withCollapsedSider)}>
            {title}
            {session.provenance && <SharedSource source={session.provenance} />}
          </div>
          {more}
        </div>
      )}
      {isMobile && session.provenance && <SharedSource source={session.provenance} />}
      {selection !== null && <div className={styles.batch} role="group" aria-label={t('selectShareMessages')}
        onKeyDown={(event) => { if (event.key === 'Escape' && !shareOpen) setSelection(null) }}>
        <span role="status">{t('exportMessageCount', { count: ids.length })}</span>
        <Button variant="outlined" size="s" onClick={() => setSelection(session.messages.map(({ id }) => id))}>{t('exportSelectAll')}</Button>
        <Button variant="outlined" size="s" onClick={() => setSelection([])}>{t('exportDeselectAll')}</Button>
        <Button variant="outlined" size="s" disabled={!ids.length || busy} onClick={() => batch(async () => {
          if (!await copyText(transcript())) throw new Error(t('mathClipboardUnavailableToast'))
        })}>{t('copy')}</Button>
        <Button variant="outlined" size="s" disabled={!ids.length || busy} onClick={() => batch(() =>
          saveDownload(new Blob([transcript()], { type: 'text/markdown;charset=utf-8' }), 'chatds-selected-messages.md'))}>{t('batchExport')}</Button>
        <Button variant="outlined" size="s" disabled={!ids.length || !localOnly || busy || streaming}
          onClick={() => {
            if (window.confirm(t('batchDeleteConfirm', { count: ids.length }))) batch(async () => {
              await api.deleteMessages(session.id, ids)
              await openSession(session.id, true)
              void refreshSessions()
              setSelection(null)
            })
          }}>{t('delete')}</Button>
        {sharingEnabled && <>
          <Button variant="outlined" size="s" disabled={!ids.length || !localOnly || busy || streaming}
            onClick={() => setShareOpen(true)}>{t('shareToDevices')}</Button>
          <Button variant="outlined" size="s" disabled={!ids.length || !localOnly || busy}
            onClick={() => {
              if (window.confirm(t('confirmExcludeSharingMessages'))) batch(async () => {
                await api.sharingCommand({ action: 'exclude-add', ids })
                setSelection(null)
              })
            }}>{t('excludeSharingMessages')}</Button>
        </>}
        <Button variant="outlined" size="s" onClick={() => setSelection(null)}>{t('cancel')}</Button>
      </div>}
      {sharingEnabled && ids.length && shareOpen ? <ShareMessagesDialog sessionId={session.id} ids={ids} peers={sharing?.peers ?? []}
        onClose={() => setShareOpen(false)} /> : null}
      <MessageList
        session={session}
        streaming={streaming}
        selection={selection}
        toggleSelection={(id) => setSelection((current) => current && (current.includes(id)
          ? current.filter((selected) => selected !== id) : [...current, id]))}
        navigationOpen={navigationOpen}
        onNavigationOpenChange={setNavigationOpen}
        registerOpenNavigation={(open) => { openNavigationRef.current = open }}
        footer={
          <div className={styles.inputContainer}>
            <ChatInput
              sessionId={session.id}
              status={<StatusBar key={session.id} sessionId={session.id} />}
              navigationAvailable={session.messages.length > 0}
              onOpenNavigation={() => {
                openNavigationRef.current()
                setNavigationOpen(true)
              }}
            />
            <div className={styles.caveat}>{t('contentCaveat')}</div>
          </div>
        }
      />
    </div>
  )
}
