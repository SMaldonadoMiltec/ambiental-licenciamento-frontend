import { Buffer } from 'buffer'
;(window as Window & { Buffer?: unknown }).Buffer = Buffer

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

document.body.style.setProperty('--body-bg-image', `url(${import.meta.env.BASE_URL}background.png)`)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
