import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { LEVA_ENABLED } from './config/leva'

if (LEVA_ENABLED) {
  document.body.dataset.leva = 'true'
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
