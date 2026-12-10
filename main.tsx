import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { I18n } from './i18n'
import './index.css'
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // The app remains usable if service-worker registration is unavailable.
    })
  })
}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><I18n><App /></I18n></React.StrictMode>)
