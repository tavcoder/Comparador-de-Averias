import { useEffect, useRef } from 'react'
import './LoadingOverlay.css'

export function LoadingOverlay() {
    const overlayRef = useRef(null)

    useEffect(() => {
        const previouslyFocused = document.activeElement
        overlayRef.current?.focus()

        return () => {
            if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
                previouslyFocused.focus()
            }
        }
    }, [])

    const keepFocusInOverlay = (event) => {
        if (event.key === 'Tab') {
            event.preventDefault()
            overlayRef.current?.focus()
        }
    }

    return (
        <div
            ref={overlayRef}
            className="loading-overlay"
            role="dialog"
            aria-modal="true"
            aria-busy="true"
            aria-labelledby="loading-overlay-text"
            tabIndex={-1}
            onKeyDown={keepFocusInOverlay}
        >
            <span className="loading-overlay__spinner" aria-hidden="true" />
            <p id="loading-overlay-text" className="loading-overlay__text">
                Leyendo archivo… La interfaz está bloqueada hasta que termine la carga.
            </p>
        </div>
    )
}
