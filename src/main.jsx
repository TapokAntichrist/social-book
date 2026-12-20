import React from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import '@fontsource/montserrat/cyrillic-400.css'
import '@fontsource/montserrat/latin-400.css'
import { App } from './app/App.jsx'
import { createAppStore, loadSavedState } from './app/store.js'
import './styles.css'

let storage
try { storage = window.localStorage } catch { storage = undefined }

const store = createAppStore({ preloadedState: loadSavedState(storage), storage })

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}><App /></Provider>
  </React.StrictMode>
)
