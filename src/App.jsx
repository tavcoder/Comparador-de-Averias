/*app.jsx*/
import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'
import { LoadingFallback } from './components/ui/feedback/LoadingFallback.jsx'
import './App.css'

const ComparatorPage = lazy(() =>
  import('./pages/ComparatorPage.jsx').then((m) => ({ default: m.ComparatorPage })),
)

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<ComparatorPage />} />
          <Route path="*" element={<p>404 - Page Not Found</p>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
