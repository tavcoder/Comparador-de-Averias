import './LoadingFallback.css'

export function LoadingFallback() {
  return (
    <div className="loading-fallback" role="status" aria-live="polite">
      <span className="loading-fallback__spinner" aria-hidden="true" />
      <p className="loading-fallback__text">Cargando…</p>
    </div>
  )
}