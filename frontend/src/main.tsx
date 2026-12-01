import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Makes the address bar part of the app: <Routes> below can react to the URL */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
