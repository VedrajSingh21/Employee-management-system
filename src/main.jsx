import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const root = createRoot(document.getElementById('root'))
if (import.meta.env.MODE === 'production-workspace') {
  import('./production/index.jsx').then(({ Workspace }) => {
    root.render(<StrictMode><Workspace /></StrictMode>)
  }).catch(() => root.render(<p role="alert">Workspace could not start. Contact your administrator.</p>))
} else {
  import('./demo.jsx').then(({ Demo }) => root.render(<StrictMode><Demo /></StrictMode>))
}
