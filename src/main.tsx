import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { captureMetaAttribution } from './lib/metaAttribution'
import { initMetaPixelIfConsented } from './lib/metaPixelBrowser'

captureMetaAttribution()
initMetaPixelIfConsented()

createRoot(document.getElementById("root")!).render(<App />);
