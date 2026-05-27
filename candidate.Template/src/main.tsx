import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/globals.css'
import App from './App.tsx'
import { seedTemplateData } from '@/lib/seed'

// Template mode — no backend. Seed demo data into localStorage on first load.
seedTemplateData()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

