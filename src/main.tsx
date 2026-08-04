import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from './context/themeContext.tsx'
import { store } from './redux/store.ts'
import { fetchCurrentUser } from './redux/slices/authSlice.ts'

// Dispatch fetchCurrentUser on startup to check session
store.dispatch(fetchCurrentUser())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </Provider>
  </StrictMode>,
)
