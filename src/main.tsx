import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/anton/400.css'
import './index.css'
import './theme/theme.css'
import { ThemeProvider } from './theme/ThemeProvider.tsx'
import App from './App.tsx'
import { LegalNavigation } from './LegalNavigation.tsx'

const legalMount = document.getElementById('legal-navigation')
const mount = legalMount ?? document.getElementById('root')
if (mount) createRoot(mount).render(
  <StrictMode>
    <ThemeProvider>{legalMount ? <LegalNavigation /> : <App />}</ThemeProvider>
  </StrictMode>,
)
