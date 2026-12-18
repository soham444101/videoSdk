import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { WrapperContextProvider } from './context/Wrapper.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WrapperContextProvider>
      <App />
    </WrapperContextProvider>
  </StrictMode>,
)
