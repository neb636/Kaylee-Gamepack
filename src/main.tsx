import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/fredoka/400.css'
import '@fontsource/fredoka/600.css'
import '@fontsource/fredoka/700.css'
import './theme.css'
import { reactErrorHandlers } from './react-errors'
import './perf-log'
import './offline/register'
import './chunk-recovery'
import App from './App'

// A lab's tab in DimSum (`?lab=solo`) connects at once, wherever the page is: it must hear that the page left its lab
// (or reloaded outside it) to offer the way back. Only there: her game never loads the labs' code.
if (new URLSearchParams(location.search).get('lab') === 'solo') void import('./world/labs/bridge/host').then((m) => m.labHost())

createRoot(document.getElementById('root')!, reactErrorHandlers).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
