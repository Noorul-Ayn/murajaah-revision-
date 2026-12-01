import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/amiri-quran/400.css'
import '@fontsource-variable/readex-pro/index.css'
import './styles/global.css'
import App from './App'
import { applyPalette, savedPalette } from './lib/palettes'

// The colour theme saved on this device, before anything is drawn.
applyPalette(savedPalette())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
