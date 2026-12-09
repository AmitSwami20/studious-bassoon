import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from './contexts/ThemeContext'
import { ToastProvider } from './contexts/ToastContext'
import { CommandPaletteProvider } from './contexts/CommandPaletteContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <CommandPaletteProvider>
          <App />
        </CommandPaletteProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
)
