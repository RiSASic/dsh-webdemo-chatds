import { createRoot } from 'react-dom/client'
import { App } from './App.js'
import { initStore } from './store/workspace.js'
import { ErrorBoundary } from './app/ErrorBoundary.js'
import { InlineDesign, isInlineSettingsSection } from './components/design/InlineDesign.js'
import './app/global.css'
import './app/theme.css'

const section = new URLSearchParams(location.search).get('settings')
const inlineDesign = isInlineSettingsSection(section)
if (inlineDesign) document.body.dataset.chatdsInlineDesign = ''
else void initStore()
const root = document.getElementById('root')
if (root !== null) {
  createRoot(root).render(
    <ErrorBoundary>
      {inlineDesign ? <InlineDesign section={section} /> : <App />}
    </ErrorBoundary>,
  )
}
