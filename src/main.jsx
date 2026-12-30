
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import App from './App.jsx'

import { startMocks } from './mocks/enableMocks.js'
import { AuthProvider } from './auth/AuthContext.jsx'

import './i18n'

async function bootstrap() {
  await startMocks()

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StrictMode>,
  )
}

bootstrap()
